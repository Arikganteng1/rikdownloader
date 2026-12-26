const ALLOWED_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com",
  "instagram.com",
  "www.instagram.com",
]);

function isValidUrl(raw) {
  try {
    const u = new URL(raw);
    return (
      (u.protocol === "https:" || u.protocol === "http:") &&
      ALLOWED_HOSTS.has(u.hostname)
    );
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { url } = req.body || {};
  if (!url || !isValidUrl(url)) {
    return res
      .status(400)
      .json({ error: "Masukkan link TikTok atau Instagram yang valid." });
  }

  const baseEndpoint = process.env.RESOLVER_ENDPOINT;
  if (!baseEndpoint) {
    return res.status(500).json({
      error: "RESOLVER_ENDPOINT belum diset di Vercel Environment Variables.",
    });
  }

  try {
    const target = `${baseEndpoint}${encodeURIComponent(url)}`;
    const response = await fetch(target, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(502).json({ error: "Resolver gagal merespons." });
    }

    return res.status(200).json({ raw: data });
  } catch (err) {
    return res
      .status(504)
      .json({ error: "Timeout atau koneksi ke resolver gagal." });
  }
}
