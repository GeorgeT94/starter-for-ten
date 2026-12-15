// Saves each signed-in player's games so they look the same on every device.
//
//   GET  /api/progress                       -> { games: { "YYYY-MM-DD": state, ... } }
//   POST /api/progress {date, state}         -> { games: { date: state } }   (one game)
//   POST /api/progress {games: {date: state}} -> { games: { ... } }          (several, e.g. first sign-in)
//
// Storage: one Redis hash per player, "prog:<user id>", field = quiz date, value = the game state.
// A save only replaces what is stored if it is at least as far on, so an older device can never wipe a
// newer game. The response always carries the state that is now stored, so the page can catch up.
// Stats (played, best, streak) are worked out by the page from the saved games.

let redis;
async function init() {
  if (redis) return;
  const { Redis } = await import("@upstash/redis");
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Redis environment variables are missing");
  redis = new Redis({ url, token });
}

const SB_URL = () => String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SB_KEY = () =>
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

// null = no token, false = token not valid, object = signed-in player
async function authUser(req) {
  const m = /^Bearer\s+(.+)$/i.exec(String((req.headers && req.headers.authorization) || ""));
  if (!m) return null;
  const url = SB_URL(), key = SB_KEY();
  if (!url || !key) return false;
  try {
    const r = await fetch(url + "/auth/v1/user", { headers: { apikey: key, Authorization: "Bearer " + m[1] } });
    if (!r.ok) return false;
    const u = await r.json();
    return u && u.id ? { id: String(u.id) } : false;
  } catch (e) {
    return false;
  }
}

const parse = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const ukToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
const MAX_GAMES_PER_REQUEST = 40;
// Days whose games were wiped: a game for that day started before the time given is ignored (see RESETS in index.html).
const RESETS = { "2026-12-15": Date.parse("2026-12-15T11:21:00Z") };
const wiped = (d, s) => !!(RESETS[d] && s && s.started && (s.t0 || 0) < RESETS[d]);
const LAUNCH = "2026-11-26"; // the first quiz; nothing earlier can exist, which also bounds how many days one player can store

// Returns a clean copy of a game state, or null if it isn't a believable one.
function clean(s) {
  if (!s || typeof s !== "object") return null;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (!int(s.r, 0, 2) || !int(s.step, 0, 3) || !int(s.score, 0, 120)) return null;
  if (!Array.isArray(s.log) || s.log.length !== 3) return null;
  const log = [];
  for (const row of s.log) {
    if (!Array.isArray(row) || row.length !== 4) return null;
    log.push(row.map((v) => (v === 0 || v === 1 ? v : null)));
  }
  const out = {
    r: s.r,
    step: s.step,
    score: s.score,
    log,
    phase: s.phase === "fb" ? "fb" : "ask",
    done: !!s.done,
    started: !!s.started,
    paused: !!s.paused,
    last: null,
    t0: Number.isFinite(s.t0) ? s.t0 : 0,
    t1: Number.isFinite(s.t1) ? s.t1 : 0
  };
  if (s.last && typeof s.last === "object")
    out.last = { ok: !!s.last.ok, pick: String(s.last.pick || "").slice(0, 200) };
  if (Array.isArray(s.picks) && s.picks.length === 3 && s.picks.every(Array.isArray))
    out.picks = s.picks.map((row) => [0, 1, 2, 3].map((i) => (typeof row[i] === "string" ? row[i].slice(0, 200) : null)));
  if (s.counted) out.counted = true;
  if (s.submitted) out.submitted = true;
  if (s.prof && typeof s.prof === "object" && s.prof.u)
    out.prof = { u: String(s.prof.u).slice(0, 20), c: String(s.prof.c || "").slice(0, 80) };
  if (JSON.stringify(out).length > 4000) return null;
  return out;
}

// How far on a game is: finished beats unfinished, then more answers beats fewer.
function rank(s) {
  if (!s || !Array.isArray(s.log)) return -1;
  let n = 0;
  for (const row of s.log) for (const v of row) if (v === 0 || v === 1) n++;
  return (s.done ? 100 : 0) + n;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    await init();
    const a = await authUser(req);
    if (!a) return res.status(401).json({ error: "Please sign in to save your games.", code: "login" });
    const key = "prog:" + a.id;

    if (req.method === "GET") {
      const all = (await redis.hgetall(key)) || {};
      const games = {};
      for (const [d, v] of Object.entries(all)) {
        try {
          const g = parse(v);
          if (!wiped(d, g)) games[d] = g;
        } catch (e) {}
      }
      return res.status(200).json({ games });
    }

    if (req.method === "POST") {
      const b = req.body || {};
      const incoming = b.games && typeof b.games === "object" ? b.games : b.date ? { [b.date]: b.state } : {};
      const dates = Object.keys(incoming);
      if (!dates.length || dates.length > MAX_GAMES_PER_REQUEST) return res.status(400).json({ error: "Nothing to save." });

      const today = ukToday();
      const out = {};
      const writes = {};
      for (const d of dates) {
        if (!isDate(d) || d > today || d < LAUNCH) continue;
        const s = clean(incoming[d]);
        if (!s || wiped(d, s)) continue;
        const cur = (await redis.hget(key, d)) || null;
        let have = cur ? parse(cur) : null;
        if (wiped(d, have)) have = null;
        if (have && rank(have) > rank(s)) {
          out[d] = have; // the stored game is further on: keep it and tell the page
        } else {
          writes[d] = JSON.stringify(s);
          out[d] = s;
        }
      }
      if (Object.keys(writes).length) await redis.hset(key, writes);
      return res.status(200).json({ games: out });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (e) {
    return res.status(500).json({ error: "Your games couldn’t be saved just now." });
  }
}
