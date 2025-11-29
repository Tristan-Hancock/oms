create or replace view "public"."searchable_orders" as  SELECT o.id,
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
    (((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) AS search_column
   FROM (orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)));



