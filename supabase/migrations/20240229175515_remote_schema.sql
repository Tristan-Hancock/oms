alter table "public"."orders" alter column "placed" set default now();

alter table "public"."orders" alter column "status" set default 'Awaiting Shipment'::character varying;

create or replace view "public"."invoice_order_details" WITH (security_invoker = true)  as  SELECT i.id,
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



