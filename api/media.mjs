// Serves quiz pictures and audio that aren't kept in the site itself:
//
//  ?f=media/YYYY-MM-DD/<name>   a file in a PRIVATE Vercel Blob store (needs @vercel/blob 2.3+ and the store connected
//                               to this project, which adds BLOB_STORE_ID and OIDC credentials automatically;
//                               BLOB_READ_WRITE_TOKEN also works). Upload files as media/YYYY-MM-DD/<name>.
//  ?c=YYYY-MM-DD.<slot><i|a>    a Wikimedia Commons file named in api/questions.mjs as "commons:<file name>" (see the
//                               header there). The address is opaque, so the file name never reaches the player.
//
// A day's files are only released once that day has arrived (UK time), unless the PREVIEW_KEY is given. Files are
// small, so each is read into memory and Range requests (needed by Safari/iOS audio) are answered here.
import { timingSafeEqual, createHash } from "node:crypto";
import { commonsFile } from "./questions.mjs";

const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const ukToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
const MAX = 15 * 1024 * 1024;
const AUDIO_BYTES = 1536 * 1024; // about a minute of MP3 even at 192 kbit/s; players hear the first 15 seconds
const UA = "StarterForTen/1.0 (https://starter-for-ten.vercel.app; daily quiz)";

function send(req, res, buf, type, cache) {
  res.setHeader("Content-Type", type);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", cache);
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
}

// Read at most `cap` bytes of a response body (servers may ignore our Range header and send everything).
async function readCapped(r, cap) {
  const reader = r.body.getReader(), parts = [];
  let n = 0;
  while (n < cap) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    n += value.length;
  }
  try { await reader.cancel(); } catch (e) {}
  return Buffer.concat(parts.map((p) => Buffer.from(p))).subarray(0, cap);
}

// Commons stores a file at /<a>/<ab>/<name>, where ab are the first two hex digits of the MD5 of its name.
export function commonsUrls(name, kind) {
  let n = String(name).trim().replace(/^File:/i, "").replace(/ /g, "_");
  n = n.charAt(0).toUpperCase() + n.slice(1);
  const h = createHash("md5").update(n, "utf8").digest("hex");
  const e = encodeURIComponent(n);
  const fp = "https://commons.wikimedia.org/wiki/Special:FilePath/" + e;
  if (kind === "i") return [fp + "?width=1024"];
  if (/\.mp3$/i.test(n)) return [fp];
  return ["https://upload.wikimedia.org/wikipedia/commons/transcoded/" + h[0] + "/" + h.slice(0, 2) + "/" + e + "/" + e + ".mp3", fp];
}

async function fromCommons(name, kind) {
  for (const url of commonsUrls(name, kind)) {
    const headers = { "User-Agent": UA };
    if (kind === "a") headers.Range = "bytes=0-" + (AUDIO_BYTES - 1);
    const r = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!r.ok || !r.body) continue;
    const buf = await readCapped(r, kind === "a" ? AUDIO_BYTES : MAX);
    let type = (r.headers.get("content-type") || "").split(";")[0].trim();
    if (!type || type === "application/octet-stream") type = kind === "a" ? "audio/mpeg" : "image/jpeg";
    return { buf, type };
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).end(); }
  const q = req.query || {};
  const pk = process.env.PREVIEW_KEY || "";
  const preview = pk !== "" && q.key !== undefined && safeEq(q.key, pk);
  const fail = (code, error) => { res.setHeader("Cache-Control", "no-store"); return res.status(code).json({ error }); };

  if (q.c !== undefined) {
    const c = /^(\d{4}-\d{2}-\d{2})\.(\d{1,2})([ia])$/.exec(String(q.c));
    if (!c) return fail(400, "Bad file.");
    if (c[1] > ukToday() && !preview) return fail(403, "Not available yet.");
    const name = commonsFile(c[1], Number(c[2]), c[3]);
    if (!name) return fail(404, "Not found.");
    try {
      const got = await fromCommons(name, c[3]);
      if (!got) return fail(404, "Not found.");
      // Once its day has arrived nothing about the file is secret, so the CDN may keep it; previews stay private.
      return send(req, res, got.buf, got.type, preview ? "private, max-age=3600" : "public, max-age=86400, s-maxage=2592000");
    } catch (e) {
      return fail(502, "Couldn’t load the file.");
    }
  }

  const f = String(q.f || "");
  const m = /^media\/(\d{4}-\d{2}-\d{2})\/[A-Za-z0-9._-]+$/.exec(f);
  if (!m) return fail(400, "Bad file.");
  if (m[1] > ukToday() && !preview) return fail(403, "Not available yet.");
  try {
    const { get } = await import("@vercel/blob");
    const r = await get(f, { access: "private" });
    if (!r || r.statusCode !== 200 || !r.stream) return fail(404, "Not found.");
    const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
    if (buf.length > MAX) return fail(413, "File too large.");
    return send(req, res, buf, (r.blob && r.blob.contentType) || "audio/mpeg", "private, max-age=3600");
  } catch (e) {
    return fail(500, "Couldn’t load the file.");
  }
}
