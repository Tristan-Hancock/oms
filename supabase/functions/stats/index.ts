import { verify } from "https://deno.land/x/djwt@v3.0.1/mod.ts";

import * as postgres from "https://deno.land/x/postgres@v0.17.0/mod.ts";

// Get the connection string from the environment variable "SUPABASE_DB_URL"
const databaseUrl = Deno.env.get("SUPABASE_DB_URL")!;

// Create a database pool with three connections that are lazily established
const pool = new postgres.Pool(databaseUrl, 3, true);

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, skip-overwrite-orders, skip-overwrite-customers",
};

Deno.serve(async (req) => {
  // respond to options request
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Validate Token to have service Role if not return 401
  const token = getBearerToken(req);
  if (!token) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      },
    );
  }

  const isValid = await validateBearerToken(token);

  if (!isValid) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      },
    );
  }
  // Connect to postgres and run queries

  try {
    const connection = await pool.connect();
    try {
      // Get the order stats (count of orders in different status)
      const statusCounts = await connection.queryArray(
        "SELECT status, COUNT(*) FROM orders GROUP BY status",
      );
      const orderCounts = await connection.queryArray(
        "SELECT COUNT(*) as orders, SUM(n_images) as shots FROM orders",
      );

      return new Response(
        JSON.stringify(
          {
            statusCounts: statusCounts.rows,
            orderCounts: orderCounts.rows[0],
          },
          (
            key,
            value,
          ) => (typeof value === "bigint" ? value.toString() : value),
          2,
        ),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    } finally {
      connection.release();
    }
  } catch (error) {
    console.log("Error connecting to database", error);
    return new Response(
      JSON.stringify({
        error: "Error connecting to database",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});

function getBearerToken(req: Request) {
  const auth = req.headers.get("Authorization");
  if (!auth) {
    return null;
  }
  const token = auth.replace("Bearer ", "");
  return token;
}

type AppMetadata = {
  claims_admin: boolean;
  userrole: string;
};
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
    console.log("payload " + JSON.stringify(payload));
    // Payload should have role as 'service_role'
    if (
      payload && payload.role === "authenticated" && payload.app_metadata &&
      (payload.app_metadata as AppMetadata).userrole === "admin"
    ) {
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
