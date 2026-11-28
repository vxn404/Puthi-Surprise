
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      `SELECT id, type, title, body, extra, sort_order
       FROM content
       ORDER BY sort_order ASC, created_at ASC`
    ).all();

    const settingsResult = await env.DB.prepare(
      "SELECT key, value FROM settings"
    ).all();

    const settings = Object.fromEntries(
      (settingsResult.results || []).map(x => [x.key, x.value])
    );

    const items = results || [];

    return Response.json({
      ok: true,
      items,
      content: items,
      settings
    });

  } catch (e) {
    return Response.json({
      ok: false,
      error: "Database error: " + e.message,
      items: [],
      content: [],
      settings: {}
    }, { status: 500 });
  }
}
