create extension if not exists "pg_cron" with schema "extensions";


drop function if exists "private"."send_shipment_arrived_mail"(order_id integer);

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.order_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NEW.status = 'Awaiting Precheck' AND OLD.status = 'Awaiting Shipment' THEN
    PERFORM private.send_order_template_mail(NEW.id, 'email_shipment_arrived');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Retouching' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Closed' AND OLD.status = 'Awaiting Customer Approval' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_status_change');
  END IF;
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION private.send_order_template_mail(order_id bigint, template_name text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    template_content TEXT;
    template_subject TEXT;
    payload JSONB;
    order_data RECORD;
BEGIN
    -- Get the email, first name, last name, and due date associated with the order
    SELECT *
    INTO order_data
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE o.id = order_id;

    -- Get the content and subject of the template
    SELECT t.content, t.subject
    INTO template_content, template_subject
    FROM templates t
    WHERE t.name = template_name;

    
    -- Prepare the data
    payload := jsonb_build_object(
        'order_id', order_data.id,
        'created_at', TO_CHAR(order_data.created_at,'MM/DD/YYYY'),
        'placed', TO_CHAR(order_data.placed,'MM/DD/YYYY'),
        'checked_in',TO_CHAR(order_data.checked_in,'MM/DD/YYYY'),
        'due', TO_CHAR(order_data.due,'MM/DD/YYYY'),
        'status', order_data.status, 
        'portfolio_url',order_data.portfolio_url,
        'n_shots',order_data.n_shots,
        'return_shipment',order_data.return_shipment, 
        
        'c_first_name', order_data.first_name,
        'c_last_name', order_data.last_name,
        'c_email', order_data.email,
        'c_org',order_data.org
    );

    -- Insert into the email_queue table
    INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
    VALUES (order_data.email, order_id, order_data.customer_id, template_subject, template_content, payload, 'pending', 0);
END;
$function$
;

CREATE OR REPLACE FUNCTION private.send_shipment_arrived_mail(order_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    customer_email VARCHAR;
    customer_id bigint;
    template_content TEXT;
    template_subject TEXT;
    customer_first_name VARCHAR;
    customer_last_name VARCHAR;
    order_due TIMESTAMP WITH TIME ZONE;
    payload JSONB;
    headers JSONB;
BEGIN
    -- Get the email, first name, last name, and due date associated with the order
    SELECT c.id,c.email, c.first_name, c.last_name, o.due
    INTO customer_id, customer_email, customer_first_name, customer_last_name, order_due
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE o.id = order_id;

    -- Get the content and subject of the template
    SELECT t.content, t.subject
    INTO template_content, template_subject
    FROM templates t
    WHERE t.name = 'email_shipment_arrived';

    
    -- Prepare the data
    payload := jsonb_build_object(
        'order_id', order_id,
        'c_first_name', customer_first_name,
        'c_last_name', customer_last_name,
        'due', TO_CHAR(order_due,'MM/DD/YYYY')
    );

    -- Insert into the email_queue table
    INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
    VALUES (customer_email, order_id, customer_id, template_subject, template_content, payload, 'pending', 0);
END;
$function$
;

CREATE OR REPLACE FUNCTION private.invoke_mailer()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    service_key TEXT;
    project_host TEXT;
    template_content TEXT;
    template_subject TEXT;
    recepient text;
    payload JSONB;
    email_record RECORD;
BEGIN
    -- Fetch the service key and project host from the Supabase vault
    SELECT decrypted_secret INTO service_key
    FROM vault.decrypted_secrets WHERE name='service_key';

    SELECT decrypted_secret INTO project_host
    FROM vault.decrypted_secrets WHERE name='project_host';

    -- Loop through the pending emails
    FOR email_record IN (
        SELECT id,content, subject, "to", data 
        FROM email_queue 
        WHERE status='pending' OR (status='failed' AND retry_count<=5) 
        LIMIT 5
    ) LOOP
        template_content := email_record.content;
        template_subject := email_record.subject;
        recepient := email_record."to";
        payload := email_record.data;

        -- Send the POST request
        PERFORM net.http_post(
            url := project_host || '/functions/v1/mailer',
            headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || service_key),
            body := jsonb_build_object(
                'job_id', email_record.id,
                'html', template_content,
                'to', recepient,
                'subject', template_subject,
                'data', payload
            ),
            timeout_milliseconds:= 10000
        );

        -- Wait for 100ms before the next email
        PERFORM pg_sleep(0.1);
    END LOOP;
END;
$function$
;


alter table "public"."email_queue" add column "failure_reason" text;

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.schedule_mailer_job()
 RETURNS void
 LANGUAGE plpgsql
AS $function$
DECLARE
    job_id INT;
BEGIN
    -- Check if the job already exists
    SELECT jobid
    INTO job_id
    FROM cron.job
    WHERE jobname = 'invoke-mailer-every-minute';

    -- If the job exists, unschedule it
    IF job_id IS NOT NULL THEN
        PERFORM cron.unschedule(job_id);
    END IF;

    -- Schedule the job
    PERFORM cron.schedule(
        'invoke-mailer-every-minute', 
        '* * * * *', 
        'SELECT * from private.invoke_mailer()'
    );
END;
$function$
;

SELECT * from public.schedule_mailer_job();

CREATE TRIGGER order_status_trigger AFTER UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION private.order_status_change();


