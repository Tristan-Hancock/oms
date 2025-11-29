

alter table "public"."orders" add column "revision_due" timestamp with time zone;

alter table "public"."orders" add column "revision_start" timestamp with time zone;
