import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const expectedHash = Deno.env.get("APARTMENT_46_PASSWORD_HASH");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!expectedHash || !supabaseUrl || !serviceRoleKey) {
      console.error("Missing required function secrets");
      return json({ error: "Сервис временно не настроен. Обратитесь к администратору." }, 500);
    }

    const body = await req.json();
    const first_name = typeof body.first_name === "string" ? body.first_name.trim() : "";
    const last_name = typeof body.last_name === "string" ? body.last_name.trim() : "";
    const apartment_no = Number(body.apartment_no);
    const entrance_no = Number(body.entrance_no);
    const password = typeof body.password === "string" ? body.password : "";

    if (!first_name || first_name.length > 60 || !last_name || last_name.length > 60 ||
        apartment_no !== 46 || ![1, 2].includes(entrance_no) || !password) {
      return json({ error: "Проверьте заполнение полей." }, 400);
    }

    const actualHash = await sha256Hex(password);
    if (!safeEqual(actualHash, expectedHash.trim().toLowerCase())) {
      return json({ error: "Неверный дополнительный пароль квартиры №46." }, 403);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { error } = await supabase.from("registrations").insert({
      kind: "resident",
      first_name,
      last_name,
      apartment_no: 46,
      entrance_no,
    });

    if (error) {
      console.error("Apartment 46 registration insert failed:", error.message);
      return json({ error: "Не удалось сохранить заявку. Попробуйте позже." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("Apartment 46 function error:", error);
    return json({ error: "Некорректный запрос. Попробуйте ещё раз." }, 400);
  }
});
