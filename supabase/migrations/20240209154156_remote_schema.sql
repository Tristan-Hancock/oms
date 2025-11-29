set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.order_status_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NEW.status = 'Awaiting Precheck' AND OLD.status = 'Awaiting Shipment' THEN
    PERFORM private.send_order_template_mail(NEW.id, 'email_shipment_arrived');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Retouching' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Awaiting Customer Approval' AND OLD.status = 'In Revision' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_order_ready');
    PERFORM private.send_order_template_mail(NEW.id,'email_return_shipment');
  ELSIF NEW.status = 'Closed' AND OLD.status = 'Awaiting Customer Approval' THEN
    PERFORM private.send_order_template_mail(NEW.id,'email_status_change');
  END IF;
  RETURN NEW;
END;
$function$
;


