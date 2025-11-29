drop trigger if exists "invoice_sync" on "public"."orders";


CREATE TRIGGER invoice_sync BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION private.sync_invoice_no();


