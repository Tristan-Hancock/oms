create or replace view "public"."customer_spending" WITH (security_invoker = true) as  SELECT c.id,
    c.first_name,
    c.last_name,
    c.org,
    sum((i.amount)::numeric) AS total_spent
   FROM (invoices i
     LEFT JOIN customers c ON ((i.customer_id = c.id)))
  GROUP BY c.id;



