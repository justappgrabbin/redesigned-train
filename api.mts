import type { Context, Config } from "@netlify/functions";

const SYNTHIA = "https://synthia-server.onrender.com";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  // Strip the /api prefix and forward to Synthia
  const path = url.pathname.replace(/^\/api/, "");
  const target = `${SYNTHIA}${path}${url.search}`;

  try {
    const proxied = await fetch(target, {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined,
    });

    const data = await proxied.text();
    return new Response(data, {
      status: proxied.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Synthia server unavailable", detail: String(err) }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const config: Config = {
  path: "/api/*",
};
