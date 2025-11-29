import { verify } from "https://deno.land/x/djwt@v3.0.1/mod.ts";
// @deno-types="https://cdn.sheetjs.com/xlsx-0.20.1/package/types/index.d.ts"
import * as XLSX from "https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs";
import {
  createClient,
  SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2.39.3";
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
  // Connect to supabase with service role token
  const supabase: SupabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    {
      global: { headers: { Authorization: req.headers.get("Authorization")! } },
    },
  );

  // read xlsx file from request
  //   const file = await req.arrayBuffer();
  const buffer = await req.arrayBuffer();

  const workbook = await XLSX.read(buffer);
  // read file name, skip-overwrite-orders, skip-overwrite-customers from request
  const skipOverwriteOrders = !!req.headers.get("skip-overwrite-orders");
  const skipOverwriteCustomers = !!req.headers.get("skip-overwrite-customers");
  // use the first sheet and parse the header column
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet);
  const validationError = validateColumns(data);
  if (validationError) {
    return new Response(
      JSON.stringify({ error: validationError, data: data }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
  // map the data to the expected format
  //   const importData: ImportData = data.map((row: any) => {
  //     return {
  //       name: row.Name,
  //       invoice_number: row["Invoice #"],
  //       project: row.Project,
  //       photographer: row.Photographer,
  //       status: row.Status,
  //       check_in: new Date(row["Check In"]),
  //       due_date: new Date(row["Due Date"]),
  //       shots: row["# Shots"],
  //       client_email: row["Client Email"],
  //       invoice_url: row["Invoice Url"],
  //       file_type: row["File Type"],
  //     };
  //   });

  return new Response(
    JSON.stringify({
      message: "Success",
      sheetNames: workbook.SheetNames,
      skipOverwriteCustomers,
      skipOverwriteOrders,
      length: data,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});

interface ImportData {
  name: string;
  invoice_number: string;
  project: string;
  photographer: string;
  status: string;
  check_in: Date;
  due_date: Date;
  shots: number;
  client_email: string;
  invoice_url: string;
  file_type: string;
}

function validateColumns(data: any) {
  const columns = [
    "Name",
    "Invoice #",
    "Status",
    "Client Email",
  ];
  // ensure all columns are present in data
  for (const col of columns) {
    if (!data[0][col]) {
      return "Missing column " + col;
    }
  }
  return null;
}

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
