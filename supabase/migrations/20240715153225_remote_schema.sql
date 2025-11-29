set check_function_bodies = off;

CREATE OR REPLACE FUNCTION private.send_order_template_mail(order_id bigint, template_name text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE
    template_content TEXT;
    template_subject TEXT;
    payload JSONB;
    order_data RECORD;
BEGIN
    -- Get the email, first name, last name, and due date associated with the order
    SELECT *
    INTO order_data
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE o.id = order_id;

    -- Get the content and subject of the template
    SELECT t.content, t.subject
    INTO template_content, template_subject
    FROM templates t
    WHERE t.name = template_name;

    
    -- Prepare the data
    payload := jsonb_build_object(
        'order_id', order_data.id,
        'invoice_no',order_data.invoice_no,
        'created_at', TO_CHAR(order_data.created_at,'Mon DD, YYYY'),
        'placed', TO_CHAR(order_data.placed,'Mon DD, YYYY'),
        'checked_in',TO_CHAR(order_data.checked_in,'Mon DD, YYYY'),
        'due', TO_CHAR(order_data.due,'Mon DD, YYYY'),
        'status', order_data.status, 
        'portfolio_url',order_data.portfolio_url,
        'n_shots',order_data.n_shots,
        'return_shipment',order_data.return_shipment, 
        'n_images', order_data.n_images,
        'c_first_name', order_data.first_name,
        'c_last_name', order_data.last_name,
        'c_email', order_data.email,
        'c_org',order_data.org, 
        'revision_start', TO_CHAR(order_data.revision_start,'Mon DD, YYYY'),
        'revision_due', TO_CHAR(order_data.revision_due,'Mon DD, YYYY')
    );

    -- Insert into the email_queue table
    INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
    VALUES (order_data.email, order_id, order_data.customer_id, template_subject, template_content, payload, 'pending', 0);
END;$function$
;

CREATE OR REPLACE FUNCTION private.send_retouching_mail(order_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE
    template_content TEXT;
    template_subject TEXT;
    payload JSONB;
    order_data RECORD;
    template_name text;
    retoucher RECORD;
BEGIN
    -- Get the email, first name, last name, and due date associated with the order
    SELECT *
    INTO order_data
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    WHERE o.id = order_id;

    -- Create the template_name using order_data.surface_type and order_data.file_type
    template_name := 'email_retouch';

    SELECT t.content, t.subject
    INTO template_content, template_subject
    FROM templates t
    WHERE t.name = template_name;

    -- Loop through each retouchers which are assigned to the order orders.retouchers (array of email text)
    FOR retoucher IN SELECT * FROM retouchers WHERE email = ANY(order_data.retouchers) LOOP
        payload := jsonb_build_object(
            'order_id', order_data.id,
            'invoice_no',order_data.invoice_no,
            'created_at', TO_CHAR(order_data.created_at,'Mon DD, YYYY'),
            'placed', TO_CHAR(order_data.placed,'Mon DD, YYYY'),
            'checked_in',TO_CHAR(order_data.checked_in,'Mon DD, YYYY'),
            'due', TO_CHAR(order_data.due,'Mon DD, YYYY'),
            'status', order_data.status, 
            'portfolio_url',order_data.portfolio_url,
            'n_shots',order_data.n_shots,
            'return_shipment',order_data.return_shipment, 
            'c_first_name', order_data.first_name,
            'c_last_name', order_data.last_name,
            'c_email', order_data.email,
            'c_org',order_data.org,
            'retoucher_name', retoucher.name,
            'retoucher_email', retoucher.email,
            'n_images', order_data.n_images,
            'surface_type', order_data.surface_type,
            'file_type', order_data.file_type,
            'retouching_notes', order_data.retouching_notes,
            'revision_start', TO_CHAR(order_data.revision_start,'Mon DD, YYYY'),
            'revision_due', TO_CHAR(order_data.revision_due,'Mon DD, YYYY')
        );
        INSERT INTO public.email_queue ("to", order_id, customer_id, subject, content, data, status, retry_count)
        VALUES (retoucher.email, order_id, order_data.customer_id, template_subject, template_content, payload, 'pending', 0);
    END LOOP;
END;$function$
;


