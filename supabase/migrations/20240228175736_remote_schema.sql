alter table "public"."invoice" add column "amount" text;

alter table "public"."invoice" add column "email" text;

alter table "public"."invoice" add column "first_name" text;

alter table "public"."invoice" add column "last_name" text;

alter table "public"."invoice" add column "paid" text;

alter table "public"."invoice" add column "url" text;

alter table "public"."invoice" alter column "invoice_date" set default now();

alter table "public"."invoice" alter column "invoice_no" set data type text using "invoice_no"::text;

create policy "Readonly Access to Photographers"
on "public"."customers"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Read only access to Photographer"
on "public"."invoice"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Read access to photographer"
on "public"."orders"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Update access to Photographer"
on "public"."orders"
as permissive
for update
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb))
with check ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Full access to photographer"
on "public"."shotdirections"
as permissive
for all
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb))
with check ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Read Access to Photogrpher"
on "public"."tags"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Read access to photographer"
on "public"."templates"
as permissive
for select
to public
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));


create policy "Read access to photographer"
on "public"."users"
as permissive
for select
to authenticated
using ((get_my_claim('userrole'::text) = '"photographer"'::jsonb));



