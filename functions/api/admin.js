const enc = new TextEncoder();

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function authorized(request, env) {
  const token = (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith("puthi_admin="))?.slice(12);
  if (!token || !env.ADMIN_PASSWORD) return false;
  const [expiry, mac] = token.split(".");
  if (!expiry || !mac || Number(expiry) < Date.now()) return false;
  return (await sign(expiry, env.ADMIN_PASSWORD)) === mac;
}
function cookie(value, maxAge) {
  return `puthi_admin=${value}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${maxAge}`;
}
export async function onRequestPost({ request, env }) {
  const data = await request.json().catch(() => ({}));
  if (!env.ADMIN_PASSWORD) return Response.json({ error: "ADMIN_PASSWORD secret is not configured." }, { status: 500 });
  if (data.action === "login") {
    if (data.password !== env.ADMIN_PASSWORD) return Response.json({ error: "Wrong password." }, { status: 401 });
    const expiry = String(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const token = `${expiry}.${await sign(expiry, env.ADMIN_PASSWORD)}`;
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json", "Set-Cookie": cookie(token, 7 * 24 * 60 * 60) }
    });
  }
  if (data.action === "logout") {
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json", "Set-Cookie": cookie("", 0) }
    });
  }
  if (!(await authorized(request, env))) return Response.json({ error: "Please log in again." }, { status: 401 });

  if (data.action === "save") {
    const allowed = new Set(["letter", "hidden", "scratch", "bucket", "timeline"]);
    const items = Array.isArray(data.items) ? data.items : [];
    const batch = [];
    for (const item of items) {
      if (!allowed.has(item.type) || !item.id) continue;
      batch.push(env.DB.prepare(
        "INSERT INTO content (id,type,title,body,extra,sort_order) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET type=excluded.type,title=excluded.title,body=excluded.body,extra=excluded.extra,sort_order=excluded.sort_order"
      ).bind(String(item.id), item.type, String(item.title || "").slice(0, 180), String(item.body || "").slice(0, 12000), String(item.extra || "").slice(0, 2000), Number(item.sort_order || 0)));
    }
    if (batch.length) await env.DB.batch(batch);
    if (Array.isArray(data.deleteIds)) {
      for (const id of data.deleteIds) await env.DB.prepare("DELETE FROM content WHERE id=?").bind(String(id)).run();
    }
    if (data.settings && typeof data.settings === "object") {
      for (const [key, value] of Object.entries(data.settings)) {
        if (!["site_title", "music_url", "music_title", "music_artist"].includes(key)) continue;
        await env.DB.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
          .bind(key, String(value || "").slice(0, 2000)).run();
      }
    }
    return Response.json({ ok: true });
  }
  return Response.json({ error: "Unknown action." }, { status: 400 });
}
