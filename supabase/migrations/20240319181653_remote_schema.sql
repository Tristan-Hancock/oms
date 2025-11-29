alter table "public"."users" add column "name" text;

create policy "Update access for admins"
on "public"."users"
as permissive
for update
to authenticated
using ((get_my_claim('userrole'::text) = '"admin"'::jsonb))
with check ((get_my_claim('userrole'::text) = '"admin"'::jsonb));



