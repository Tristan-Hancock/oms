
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
        END AS order_ids,
    (((c.first_name)::text || COALESCE((' '::text || (c.last_name)::text), ''::text)) || COALESCE((' '::text || (c.org)::text), ''::text)) AS customer_name
   FROM ((invoices i
     LEFT JOIN orders o ON ((i.id = o.invoice_id)))
     LEFT JOIN customers c ON ((i.customer_id = c.id)))
  GROUP BY i.id, i.amount, i.date_paid, i.invoice_no, i.customer_id, i.url, c.first_name, c.last_name, c.org;
