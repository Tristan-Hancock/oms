import { verify } from "https://deno.land/x/djwt@v3.0.1/mod.ts";
import {
  createClient,
  SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2.39.3";
Deno.serve(async (req) => {
  // Validate Token to have service Role if not return 401
  const token = getBearerToken(req);
  if (!token) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { headers: { "Content-Type": "application/json" }, status: 401 },
    );
  }

  const isValid = await validateBearerToken(token);

  if (!isValid) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { headers: { "Content-Type": "application/json" }, status: 401 },
    );
  }
  // Connect to supabase with service role token
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    {
      global: { headers: { Authorization: req.headers.get("Authorization")! } },
    },
  );

  /**
   * {
  amount: "Payment amount",
  email: "Client email address",
  first_name: "Client's first name",
  invoice_no: "Invoice number",
  last_name: "Client's last name",
  paid: "Contains true if this payment was marked as paid, otherwise false",
  url: "Link to file"
} */

  const obj = await req.json();
  let {
    amount,
    email,
    first_name,
    invoice_no,
    last_name,
    date_paid,
    url,
    project_name,
    org
  } = obj;
  // workaround for a mistake in hook  - temporary
  if (!first_name) {
    first_name = obj["first_name:"];
  }
  console.log("Invoice webhook received", obj);
  // Check if a customer exists with the email else create a new customer
  var customer_id = null;
  try {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("email", email);

    if (error) {
      console.log("Error fetching customer", error);
      return new Response(
        JSON.stringify({ error: "Error fetching customer", message: error }),
        { headers: { "Content-Type": "application/json" }, status: 500 },
      );
    } else {
      if (data && data.length === 0) {
        console.log(`Customer ${email} not found. Creating new customer.`);
        const res = await supabase.from("customers").insert({
          email,
          first_name,
          last_name,
          org: org || null,
        });
        if (res.error) {
          console.log("Error inserting customer into db", res.error);
          return new Response(
            JSON.stringify({
              error: "Error inserting customer into db",
              message: res.error,
            }),
            { headers: { "Content-Type": "application/json" }, status: 500 },
          );
        }
      } else {
        console.log(`Customer ${email} found.`);
      }
    }
  } catch (err) {
    console.log("Error fetching customer", err);
    return new Response(
      JSON.stringify({ error: "Error fetching customer", message: err }),
      { headers: { "Content-Type": "application/json" }, status: 500 },
    );
  }

  // Get the customer id

  try {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("email", email);
    if (error) {
      console.log("Error fetching customer", error);
      return new Response(
        JSON.stringify({ error: "Error fetching customer" }),
        { headers: { "Content-Type": "application/json" }, status: 500 },
      );
    } else {
      if (data && data.length > 0) {
        customer_id = data[0].id;
      }
    }
  } catch (err) {
    console.log("Error fetching customer", err);
    return new Response(
      JSON.stringify({ error: "Error fetching customer", message: err }),
      { headers: { "Content-Type": "application/json" }, status: 500 },
    );
  }

  try {
    console.log("Inserting invoice into db");
    const res = await supabase.from("invoices").insert({
      amount,
      email,
      first_name,
      invoice_no,
      last_name,
      date_paid,
      project: project_name,
      url,
      customer_id: customer_id,
    });
    if (res.error) {
      console.log("Error inserting invoice into db", res.error);
      return new Response(
        JSON.stringify({
          error: "Error inserting invoice into db ",
          message: res.error,
        }),
        { headers: { "Content-Type": "application/json" }, status: 500 },
      );
    }

    // get invoice id
    const res1 = await supabase.from("invoices").select("id").eq(
      "invoice_no",
      invoice_no,
    );
    if (res1.error) {
      console.log("Error fetching invoice", res1.error);
      return new Response(
        JSON.stringify({ error: "Error fetching invoice" }),
        { headers: { "Content-Type": "application/json" }, status: 500 },
      );
    }
    const invoice_id = res1.data[0].id;

    // create a new order

    const res2 = await supabase.from("orders").insert({
      invoice_id: invoice_id,
      invoice_no: invoice_no,
      project: project_name,
      customer_id,
    });

    if (res2.error) {
      console.log("Error inserting order into db", res2.error);
      return new Response(
        JSON.stringify({
          error: "Error inserting order into db ",
          message: res2.error,
        }),
        { headers: { "Content-Type": "application/json" }, status: 500 },
      );
    }
  } catch (err) {
    console.log("Error inserting invoice into db", err);
    return new Response(
      JSON.stringify({
        error: "Error inserting invoice into db",
        message: err,
      }),
      { headers: { "Content-Type": "application/json" }, status: 500 },
    );
  }

  return new Response(
    JSON.stringify({}),
    { headers: { "Content-Type": "application/json" } },
  );
});

function getBearerToken(req: Request) {
  const auth = req.headers.get("Authorization");
  if (!auth) {
    return null;
  }
  const token = auth.replace("Bearer ", "");
  return token;
}

async function validateBearerToken(token: string) {
  const keyStr = Deno.env.get("JWT_SECRET");
  if (!keyStr) {
    return false;
  }
  const keyBuf = new TextEncoder().encode(keyStr);

  const key = await crypto.subtle.importKey(
    "raw",
    keyBuf,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  try {
    const payload = await verify(token, key);
    // Payload should have role as 'service_role'
    if (payload && payload.role === "service_role") {
      return true;
    } else {
      console.log("Invalid role " + payload.role);
      return false;
    }
  } catch (e) {
    console.error(e);
    return false;
  }
}
