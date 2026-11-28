export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, type, title, body, extra, sort_order FROM content ORDER BY sort_order ASC, created_at ASC"
    ).all();
    const settingsResult = await env.DB.prepare("SELECT key, value FROM settings").all();
    const settings = Object.fromEntries((settingsResult.results || []).map(x => [x.key, x.value]));
    return Response.json({ content: results || [], settings });
  } catch (e) {
    return Response.json({ error: "Database is not ready. Follow README setup steps." }, { status: 500 });
  }
}
