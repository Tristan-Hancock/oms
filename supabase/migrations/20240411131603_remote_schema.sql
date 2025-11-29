set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.send_return_reminder()
 RETURNS void
 LANGUAGE plpgsql
AS $function$DECLARE
    order_id INT;
    order_row RECORD;
BEGIN
    -- Select orders with status 'Awaiting Customer Approval' and return_reminder_date today
    FOR order_row IN
        SELECT id, status, return_reminder_date
        FROM orders
        WHERE status = 'Awaiting Customer Approval' AND DATE(return_reminder_date) = CURRENT_DATE
    LOOP
        order_id := order_row.id;

        -- Invoke private.send_order_template_mail for each order
        PERFORM private.send_order_template_mail(order_id, 'email_return_shipment_reminder');
        
        UPDATE orders SET notice_at=now() where id=order_id;
    END LOOP;
END;$function$
;




alter table "public"."orders" add column "notice_at" timestamp with time zone;

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.send_return_notice(order_id integer)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  current_user_id uuid;
  user_role text;
BEGIN
  -- Get the current user id
  SELECT auth.uid() INTO current_user_id;
  
  -- Check if the user is authenticated
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'The user is not authenticated';
  END IF;


  select userrole into user_role from public.users where id=current_user_id;
  -- check if userrole is other than customer, then allow
  IF user_role = 'customer' THEN
    RAISE EXCEPTION 'You are not authorized to perform this action';
  END IF;

  -- send email_return_shipment template 
  PERFORM private.send_order_template_mail(order_id, 'email_return_shipment_reminder');

  UPDATE orders SET notice_at=now() where id=order_id;
  RETURN
  json_build_object(
    'status', 'success',
    'message', 'Return notice sent successfully'
  );
END;
$function$
;

CREATE OR REPLACE FUNCTION public.unschedule_return_reminder()
 RETURNS void
 LANGUAGE plpgsql
AS $function$DECLARE
    job_id INT;
BEGIN
    -- Check if the job already exists
    SELECT jobid
    INTO job_id
    FROM cron.job
    WHERE jobname = 'invoke-send-return-reminder-every-day';

    -- If the job exists, unschedule it
    IF job_id IS NOT NULL THEN
        PERFORM cron.unschedule(job_id);
    END IF;
END;$function$
;

SELECT * from public.unschedule_return_reminder();



