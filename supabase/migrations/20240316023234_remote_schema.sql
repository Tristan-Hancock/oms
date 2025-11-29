drop view if exists "public"."searchable_orders";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_my_orders()
 RETURNS TABLE(id bigint, status character varying, placed timestamp with time zone, checked_in timestamp with time zone, due timestamp with time zone)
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
    SELECT o.id, o.status, o.placed, o.checked_in, o.due
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE c.email = current_email
    ORDER BY o.placed DESC;
END; $function$
;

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
    i.invoice_no,
    (((((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) || ' '::text) || i.invoice_no) AS search_column
   FROM ((orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)))
     LEFT JOIN invoices i ON ((o.invoice_id = i.id)));



