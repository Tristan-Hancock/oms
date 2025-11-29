drop policy "Readonly Access to Photographers" on "public"."customers";

drop policy "Read Access to Photographers" on "public"."invoices";

drop view if exists "public"."searchable_orders";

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
    o.invoice_id,
    o.surface_type,
    o.file_type,
    o.n_images,
    o.return_reminder_date,
    o.invoice_no,
    o.assignees,
    o.project,
    o.n_images_fulfilled,
    o.fulfilled_at,
    o.notice_at,
    o.retouching_notes,
    o.retouchers,
    o.revision_start,
    o.revision_due,
    (((c.first_name)::text || COALESCE((' '::text || (c.last_name)::text), ''::text)) || COALESCE((' '::text || (c.org)::text), ''::text)) AS customer_name,
    (((((((((((((o.id)::text || ' '::text) || (c.first_name)::text) || ' '::text) || (c.last_name)::text) || ' '::text) || (c.email)::text) || ' '::text) || (COALESCE(c.org, ''::character varying))::text) || ' '::text) || COALESCE(i.invoice_no, ''::text)) || ' '::text) || COALESCE(i.project, ''::text)) AS search_column
   FROM ((orders o
     LEFT JOIN customers c ON ((o.customer_id = c.id)))
     LEFT JOIN invoices i ON ((o.invoice_id = i.id)));


create policy "Full Access To Photographers"
on "public"."customers"
as permissive
for all
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Full Access to photographers"
on "public"."invoices"
as permissive
for all
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));



