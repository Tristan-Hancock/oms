drop view if exists "public"."invoice_order_details";

drop view if exists "public"."searchable_orders";

alter table "public"."invoices" add column "project" text;

create or replace view "public"."invoice_order_details" WITH (security_invoker = true) as  SELECT i.id,
    i.amount,
    i.date_paid,
    i.invoice_no,
    i.customer_id,
    i.project,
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
    i.project,
    (((((((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) || ' '::text) || COALESCE(i.invoice_no, ''::text)) || ' '::text) || COALESCE(i.project, ''::text)) AS search_column
   FROM ((orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)))
     LEFT JOIN invoices i ON ((o.invoice_id = i.id)));



