set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.send_return_reminder()
 RETURNS void
 LANGUAGE plpgsql
AS $function$DECLARE
    order_id INT;
    order_row RECORD;
BEGIN
    -- Select orders with status 'Awaiting Customer Approval' and return_reminder_date today
    FOR order_row IN
        SELECT id, status, return_reminder_date
        FROM orders
        WHERE status = 'Awaiting Customer Approval' AND DATE(return_reminder_date) = CURRENT_DATE
    LOOP
        order_id := order_row.id;

        -- Invoke private.send_order_template_mail for each order
        PERFORM private.send_order_template_mail(order_id, 'email_return_shipment_reminder');
    END LOOP;
END;$function$
;

CREATE OR REPLACE FUNCTION private.order_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
  IF NEW.status = 'Awaiting Precheck' AND OLD.status = 'Awaiting Shipment' THEN
    PERFORM private.send_order_template_mail(NEW.id, 'email_shipment_arrived');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Retouching' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Revision' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Closed' AND OLD.status = 'Awaiting Customer Approval' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_status_change');
  ELSIF NEW.status = 'In Retouching' AND OLD.status = 'In Photography' THEN
    PERFORM private.send_retouching_mail(NEW.id);
  END IF;


  -- if status changes to Awaiting customer approval from any other status, schedule a cron to send reminder email  'email_return_shipment'
  -- if status moves from 'Awaiting Customer Approval' to any other status, cancel the cron job
  IF NEW.status = 'Awaiting Customer Approval' AND OLD.status != 'Awaiting Customer Approval' THEN
    UPDATE orders
    SET return_reminder_date = NOW() + INTERVAL '7 days'
    WHERE id = NEW.id;
  ELSIF NEW.status != 'Awaiting Customer Approval' AND OLD.status = 'Awaiting Customer Approval' THEN
    UPDATE orders
    SET return_reminder_date = NULL
    WHERE id = NEW.id;
  END IF;




  RETURN NEW;
END;$function$
;


drop view if exists "public"."invoice_order_details";

drop view if exists "public"."searchable_orders";

alter table "public"."orders" add column "return_reminder_date" timestamp with time zone;

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.schedule_return_reminder_job()
 RETURNS void
 LANGUAGE plpgsql
AS $function$DECLARE
    job_id INT;
BEGIN
    -- Check if the job already exists
    SELECT jobid
    INTO job_id
    FROM cron.job
    WHERE jobname = 'invoke-send-return-reminder-every-day';

    -- If the job exists, unschedule it
    IF job_id IS NOT NULL THEN
        PERFORM cron.unschedule(job_id);
    END IF;

    -- Schedule the job
    PERFORM cron.schedule(
        'invoke-send-return-reminder-every-day', 
        '0 0 * * *', 
        'SELECT * from private.send_return_reminder()'
    );
END;$function$
;


select * from schedule_return_reminder_job();

create or replace view "public"."invoice_order_details" WITH (security_invoker = true) as  SELECT i.id,
    i.amount,
    i.date_paid,
    i.invoice_no,
    i.customer_id,
    i.url,
        CASE
            WHEN (count(o.id) > 0) THEN array_agg(o.id)
            ELSE NULL::bigint[]
        END AS order_ids
   FROM (invoices i
     LEFT JOIN orders o ON ((i.id = o.invoice_id)))
  GROUP BY i.id, i.amount, i.date_paid, i.invoice_no, i.customer_id, i.url;


create or replace view "public"."searchable_orders" WITH (security_invoker = true) as  SELECT o.id,
    o.created_at,
    o.placed,
    o.checked_in,
    o.status,
    o.due,
    o.portfolio_url,
    o.customer_id,
    o.user_id,
    o.tags,
    o.n_shots,
    o.return_shipment,
    COALESCE(i.invoice_no, 'N/A'::text) AS invoice_no,
    (((((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) || ' '::text) || COALESCE(i.invoice_no, ''::text)) AS search_column
   FROM ((orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)))
     LEFT JOIN invoices i ON ((o.invoice_id = i.id)));



