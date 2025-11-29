drop function if exists "private"."send_shipment_arrived_mail"(order_id bigint);

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.sync_invoice_no()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    IF NEW.invoice_id IS NOT NULL THEN
        SELECT invoice_no,project INTO NEW.invoice_no, NEW.project
        FROM invoices 
        WHERE id = NEW.invoice_id;
        
        IF NOT FOUND THEN
            NEW.invoice_no := 'N/A';
            NEW.project = NULL;
        END IF;
    ELSE 
        NEW.invoice_no := 'N/A';
        NEW.project := NULL;
    END IF;
    
    RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION private.send_order_template_mail(order_id bigint, template_name text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE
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
        'invoice_no',order_data.invoice_no,
        'created_at', TO_CHAR(order_data.created_at,'Mon DD, YYYY'),
        'placed', TO_CHAR(order_data.placed,'Mon DD, YYYY'),
        'checked_in',TO_CHAR(order_data.checked_in,'Mon DD, YYYY'),
        'due', TO_CHAR(order_data.due,'Mon DD, YYYY'),
        'status', order_data.status, 
        'portfolio_url',order_data.portfolio_url,
        'n_shots',order_data.n_shots,
        'return_shipment',order_data.return_shipment, 
        'n_images', order_data.n_images,
        'c_first_name', order_data.first_name,
        'c_last_name', order_data.last_name,
        'c_email', order_data.email,
        'c_org',order_data.org
    );

    -- Insert into the email_queue table
    INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
    VALUES (order_data.email, order_id, order_data.customer_id, template_subject, template_content, payload, 'pending', 0);
END;$function$
;

CREATE OR REPLACE FUNCTION private.send_retouching_mail(order_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE
    template_content TEXT;
    template_subject TEXT;
    payload JSONB;
    order_data RECORD;
    template_name text;
    retoucher RECORD;
BEGIN
    -- Get the email, first name, last name, and due date associated with the order
    SELECT *
    INTO order_data
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE o.id = order_id;

    -- Create the template_name using order_data.surface_type and order_data.file_type
    template_name := 'email_retouch_' || order_data.surface_type || '_' || order_data.file_type;

    SELECT t.content, t.subject
    INTO template_content, template_subject
    FROM templates t
    WHERE t.name = template_name;

    -- Loop through each retoucher
    FOR retoucher IN SELECT * FROM retouchers LOOP
        payload := jsonb_build_object(
            'order_id', order_data.id,
            'invoice_no',order_data.invoice_no,
            'created_at', TO_CHAR(order_data.created_at,'Mon DD, YYYY'),
            'placed', TO_CHAR(order_data.placed,'Mon DD, YYYY'),
            'checked_in',TO_CHAR(order_data.checked_in,'Mon DD, YYYY'),
            'due', TO_CHAR(order_data.due,'Mon DD, YYYY'),
            'status', order_data.status, 
            'portfolio_url',order_data.portfolio_url,
            'n_shots',order_data.n_shots,
            'return_shipment',order_data.return_shipment, 
            'c_first_name', order_data.first_name,
            'c_last_name', order_data.last_name,
            'c_email', order_data.email,
            'c_org',order_data.org,
            'retoucher_name', retoucher.name,
            'retoucher_email', retoucher.email,
            'n_images', order_data.n_images
        );
        INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
        VALUES (retoucher.email, order_id, order_data.customer_id, template_subject, template_content, payload, 'pending', 0);
    END LOOP;
END;$function$
;


alter table "public"."orders" add column "assignees" text[];

alter table "public"."orders" add column "invoice_no" text default 'N/A'::text;

alter table "public"."orders" add column "project" text;


create policy "Read Access to Photographers"
on "public"."invoices"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


CREATE TRIGGER invoice_sync BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION private.sync_invoice_no();


