// Serves files from a PRIVATE Vercel Blob store (needs @vercel/blob 2.3+ and the store connected
// to this project, which adds BLOB_STORE_ID and OIDC credentials automatically; BLOB_READ_WRITE_TOKEN
// also works). Upload files as media/YYYY-MM-DD/<name>. A day's files are only released once that
// day has arrived (UK time), unless the PREVIEW_KEY is given. Clips are small, so each is read into
// memory and Range requests (needed by Safari/iOS audio) are answered here.
import { timingSafeEqual } from "node:crypto";

const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const ukToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
const MAX = 15 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).end(); }
  const q = req.query || {};
  const f = String(q.f || "");
  const m = /^media\/(\d{4}-\d{2}-\d{2})\/[A-Za-z0-9._-]+$/.exec(f);
  if (!m) return res.status(400).json({ error: "Bad file." });
  const pk = process.env.PREVIEW_KEY || "";
  const preview = pk !== "" && q.key !== undefined && safeEq(q.key, pk);
  if (m[1] > ukToday() && !preview) return res.status(403).json({ error: "Not available yet." });
  try {
    const { get } = await import("@vercel/blob");
    const r = await get(f, { access: "private" });
    if (!r || r.statusCode !== 200 || !r.stream) return res.status(404).json({ error: "Not found." });
    const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
    if (buf.length > MAX) return res.status(413).json({ error: "File too large." });
    const type = (r.blob && r.blob.contentType) || "audio/mpeg";
    res.setHeader("Content-Type", type);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "private, max-age=3600");
    const rg = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
    if (rg && (rg[1] !== "" || rg[2] !== "")) {
      let s, e;
      if (rg[1] === "") { s = Math.max(0, buf.length - Number(rg[2])); e = buf.length - 1; }
      else { s = Number(rg[1]); e = rg[2] === "" ? buf.length - 1 : Math.min(Number(rg[2]), buf.length - 1); }
      if (s > e || s >= buf.length) {
        res.setHeader("Content-Range", "bytes */" + buf.length);
        return res.status(416).end();
      }
      res.setHeader("Content-Range", "bytes " + s + "-" + e + "/" + buf.length);
      res.setHeader("Content-Length", e - s + 1);
      return res.status(206).end(buf.subarray(s, e + 1));
    }
    res.setHeader("Content-Length", buf.length);
    return res.status(200).end(buf);
  } catch (e) {
    res.status(500).json({ error: "Couldn’t load the file." });
  }
}
