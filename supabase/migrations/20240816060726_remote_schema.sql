create or replace view "public"."shotdirections_count" with (security_invoker=on) as  SELECT shotdirections.order_id AS id,
    count(shotdirections.order_id) AS count
   FROM shotdirections
  GROUP BY shotdirections.order_id;



