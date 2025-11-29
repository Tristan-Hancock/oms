alter table "public"."orders" add column "return_shipment" text;

alter table "public"."shotdirections" add column "files" jsonb[];

alter table "public"."templates" add column "subject" text;


