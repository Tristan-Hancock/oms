import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { verify } from "https://deno.land/x/djwt@v3.0.1/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
const SMTP_HOST = Deno.env.get("SMTP_HOST") || "smtp.example.com";
const SMTP_PORT = parseInt(Deno.env.get("SMTP_PORT") || "465");
const SMTP_USERNAME = Deno.env.get("SMTP_USERNAME") || "example";
const SMTP_PASSWORD = Deno.env.get("SMTP_PASSWORD") || "password";
const SMTP_FROM = Deno.env.get("SMTP_FROM") || "example@example.com";
const DRY_RUN = Deno.env.get("DRY_RUN") === "true";
Deno.serve(async (req)=>{
  // Validate Token to have service Role if not return 401
  const token = getBearerToken(req);
  if (!token) {
    return new Response(JSON.stringify({
      error: "Unauthorized"
    }), {
      headers: {
        "Content-Type": "application/json"
      },
      status: 401
    });
  }
  const isValid = await validateBearerToken(token);
  if (!isValid) {
    return new Response(JSON.stringify({
      error: "Unauthorized"
    }), {
      headers: {
        "Content-Type": "application/json"
      },
      status: 401
    });
  }
  // Connect to supabase with service role token
  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
    global: {
      headers: {
        Authorization: req.headers.get("Authorization")
      }
    }
  });
  const { to, subject, html, job_id, data } = await req.json();
  if (DRY_RUN) {
    console.log("Dry Run: Email not sent, but updated in DB");
    updateJobSuccess(supabase, job_id);
    return new Response(JSON.stringify({
      message: "Dry Run: Email not sent but updated"
    }), {
      headers: {
        "Content-Type": "application/json"
      },
      status: 200
    });
  }
  const client = new SMTPClient({
    connection: {
      hostname: SMTP_HOST,
      port: SMTP_PORT,
      tls: true,
      auth: {
        username: SMTP_USERNAME,
        password: SMTP_PASSWORD
      }
    }
  });
  try {
    await client.send({
      from: SMTP_FROM,
      to: to,
      subject: replace_data(subject, data),
      html: replace_data(html, data)
    });
  } catch (error) {
    console.error(error);
    // Failed to send email
    // Update Job status in db to failed and increment retry count
    updateJobFailed(supabase, job_id, error.message);
    return new Response(JSON.stringify({
      error: error.message
    }), {
      headers: {
        "Content-Type": "application/json"
      },
      status: 500
    });
  }
  updateJobSuccess(supabase, job_id);
  return new Response(JSON.stringify({
    message: "Email sent"
  }), {
    headers: {
      "Content-Type": "application/json"
    }
  });
});
function getBearerToken(req) {
  const auth = req.headers.get("Authorization");
  if (!auth) {
    return null;
  }
  const token = auth.replace("Bearer ", "");
  return token;
}
async function validateBearerToken(token) {
  const keyStr = Deno.env.get("JWT_SECRET");
  if (!keyStr) {
    return false;
  }
  const keyBuf = new TextEncoder().encode(keyStr);
  const key = await crypto.subtle.importKey("raw", keyBuf, {
    name: "HMAC",
    hash: "SHA-256"
  }, false, [
    "sign",
    "verify"
  ]);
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
function replace_data(template, data) {
  let replaced_template = template;
  for(const key in data){
    if (data[key] === undefined || data[key] === null) {
      // replace all instances of {{key}} with value
      replaced_template = replaced_template.replace(new RegExp(`{{${key}}}`, "g"), '');
    } else {
      // replace all instances of {{key}} with value
      replaced_template = replaced_template.replace(new RegExp(`{{${key}}}`, "g"), data[key]);
    }
  }
  return replaced_template;
}
function updateJobFailed(supabase, job_id, reason) {
  // get  retry count
  supabase.from("email_queue").select("retry_count").eq("id", job_id).then((res)=>{
    if (res.error) {
      console.error(res.error);
      return;
    }
    const retry_count = res.data[0].retry_count;
    supabase.from("email_queue").update({
      status: "failed",
      retry_count: retry_count + 1,
      failure_reason: JSON.stringify({
        message: reason,
        time: new Date().toISOString()
      })
    }).eq("id", job_id).then((res)=>{
      if (res.error) {
        console.error(res.error);
      }
    });
  });
// Update Job status in db to failed and increment retry count
}
function updateJobSuccess(supabase, job_id) {
  // Update Job status in db to success
  supabase.from("email_queue").update({
    status: "success",
    sent_at: new Date().toISOString()
  }).eq("id", job_id).then((res)=>{
    if (res.error) {
      console.error(res.error);
    }
  });
}
