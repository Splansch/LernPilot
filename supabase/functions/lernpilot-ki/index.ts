// LernPilot: kostenlose KI über Google Gemini (Gratis-Kontingent), wie bei Tintenheft.
// Der Schlüssel bleibt geheim in Supabase (Secret GEMINI_API_KEY), die App bekommt ihn nie zu sehen.
// Nur Konten mit gültigem Einmal-Code (oder der Admin) dürfen die KI benutzen, mit Tageslimit.

const LIMIT = Number(Deno.env.get("LERNPILOT_KI_LIMIT") ?? 100); // Anfragen pro Konto und Tag
const MODELS = (Deno.env.get("LERNPILOT_KI_MODELL") ?? "gemini-3.5-flash-lite,gemini-3.5-flash").split(",").map((m) => m.trim()).filter(Boolean);
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

type Img = { mime: string; data: string };
type Msg = { role: string; content: string; images?: Img[] };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ fehler: "methode" }, 405);
  let b: { code?: string; device?: string; admin?: string; system?: string; messages?: Msg[]; maxTokens?: number };
  try { b = await req.json(); } catch { return json({ fehler: "anfrage" }, 400); }

  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ fehler: "kein-schluessel" });

  // Konto prüfen und Tageszähler erhöhen
  const url = Deno.env.get("SUPABASE_URL")!, service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(url + "/rest/v1/rpc/lp_ki_use", {
    method: "POST",
    headers: { apikey: service, Authorization: "Bearer " + service, "content-type": "application/json" },
    body: JSON.stringify({ p_code: b.code ?? "", p_device: b.device ?? "", p_admin: b.admin ?? "", p_limit: LIMIT }),
  });
  if (!r.ok) return json({ fehler: "datenbank", info: (await r.text()).slice(0, 200) });
  const ok = await r.json();
  if (ok !== "ok") return json({ fehler: ok, limit: LIMIT });

  const messages = (b.messages ?? []).slice(-40);
  const body = {
    systemInstruction: b.system ? { parts: [{ text: String(b.system).slice(0, 200000) }] } : undefined,
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content ?? "") }, ...(m.images ?? []).slice(0, 6).map((i) => ({ inline_data: { mime_type: i.mime, data: i.data } }))],
    })),
    generationConfig: { maxOutputTokens: Math.min(Number(b.maxTokens) || 4000, 8192) },
  };

  let last = "";
  for (const model of MODELS) {
    const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
    });
    const d = await g.json().catch(() => ({}));
    if (g.ok) {
      const text = (d.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
      return json({ text, modell: model });
    }
    last = d.error?.message ?? String(g.status);
    if (g.status === 401 || g.status === 403) break; // Schlüssel-Problem: anderes Modell hilft nicht
    // sonst (ausgelastet, Modell gibt es nicht mehr, ...) das nächste Modell probieren
    if (g.status === 429) last = "limit-google";
  }
  return json({ fehler: last === "limit-google" ? "limit-google" : "google", info: last.slice(0, 300) });
});
