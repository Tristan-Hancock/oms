set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.order_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
  IF NEW.status = 'Awaiting Precheck' AND OLD.status = 'Awaiting Shipment' THEN
    PERFORM private.send_order_template_mail(NEW.id, 'email_shipment_arrived');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Retouching' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    -- PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Revision' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_revisions_update');
    -- PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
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


drop function if exists "public"."get_my_orders"();

drop view if exists "public"."searchable_orders";

alter table "public"."customers" alter column "since" set default now();

set check_function_bodies = off;

create or replace view "public"."searchable_customers" WITH (security_invoker = true) as  SELECT customers.*,
    (((customers.first_name)::text || COALESCE((' '::text || (customers.last_name)::text), ''::text)) || COALESCE((' '::text || (customers.org)::text), ''::text)) AS customer_name
   FROM customers;


CREATE OR REPLACE FUNCTION public.get_my_orders()
 RETURNS TABLE(id bigint, status character varying, placed timestamp with time zone, checked_in timestamp with time zone, invoice_no text, n_images_fulfilled numeric, n_images bigint, portfolio_url character varying)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    current_email TEXT;
BEGIN
    -- Get the current customer's email from the JWT token
    current_email := auth.jwt()->>'email';
    
    -- Return the orders belonging to the current customer
    RETURN QUERY
    SELECT o.id, o.status, o.placed, o.checked_in, o.invoice_no, o.n_images_fulfilled, o.n_images, o.portfolio_url
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE c.email = current_email
    ORDER BY o.placed DESC;
END; $function$
;

create or replace view "public"."searchable_orders" WITH (security_invoker = true) as 
SELECT
    o.*,
    (((c.first_name)::text || COALESCE((' '::text || (c.last_name)::text), ''::text)) || COALESCE((' '::text || (c.org)::text), ''::text)) AS customer_name,
    (((((((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) || ' '::text) || COALESCE(i.invoice_no, ''::text)) || ' '::text) || COALESCE(i.project, ''::text)) AS search_column
   FROM ((orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)))
     LEFT JOIN invoices i ON ((o.invoice_id = i.id)));



