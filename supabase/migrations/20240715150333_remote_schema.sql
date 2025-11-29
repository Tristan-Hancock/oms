set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.order_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
  IF NEW.status = 'Awaiting Precheck' AND OLD.status = 'Awaiting Shipment' THEN
    PERFORM private.send_order_template_mail(NEW.id, 'email_shipment_arrived');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Retouching' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    -- PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Revision' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_revisions_update');
    -- PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSEIF NEW.status = 'In Revision' AND OLD.status = 'Awaiting Customer Approval' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_revisions_due');
  ELSIF NEW.status = 'Closed' AND OLD.status = 'Awaiting Customer Approval' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_status_change');
  ELSIF NEW.status = 'In Retouching' AND OLD.status = 'In Photography' THEN
    PERFORM private.send_retouching_mail(NEW.id);
  END IF;


  -- if status changes to Awaiting customer approval from any other status, schedule a cron to send reminder email  'email_return_shipment'
  -- if status moves from 'Awaiting Customer Approval' to any other status, cancel the cron job
  IF NEW.status = 'Awaiting Customer Approval' AND OLD.status != 'Awaiting Customer Approval' THEN
    UPDATE orders
    SET return_reminder_date = NOW() + INTERVAL '7 days'
    WHERE id = NEW.id;
  ELSIF NEW.status != 'Awaiting Customer Approval' AND OLD.status = 'Awaiting Customer Approval' THEN
    UPDATE orders
    SET return_reminder_date = NULL
    WHERE id = NEW.id;
  END IF;




  RETURN NEW;
END;$function$
;


