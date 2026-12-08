// Daily check (called by the Vercel cron in vercel.json). If the quiz schedule is running out, send a warning.
//
// Set one or both in the Vercel project settings:
//   ALERT_WEBHOOK_URL   a Slack or Discord incoming-webhook URL
//   ALERT_NTFY_TOPIC    a topic name on ntfy.sh (install the ntfy app and subscribe to it for phone notifications)
// Optional: CRON_SECRET. If set, Vercel sends it with cron calls and anything else is refused.
//
// The warning repeats each day until more quizzes are added, so it can't be missed.
import { runwayInfo } from "./questions.mjs";

const post = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const secret = process.env.CRON_SECRET || "";
  if (secret && req.headers.authorization !== "Bearer " + secret)
    return res.status(401).json({ error: "Unauthorised." });

  const info = runwayInfo();
  if (!info.low) return res.status(200).json({ alerted: false, ...info });

  const msg =
    "Starter for Ten: " +
    (info.todayCovered ? "" : "TODAY has no quiz, so players are seeing a repeat. ") +
    info.left + " future quiz day" + (info.left === 1 ? "" : "s") + " scheduled" +
    (info.last ? " (last: " + info.last + ")" : "") +
    ". Add more days to api/questions.mjs.";

  const sent = [], failed = [];
  const hook = process.env.ALERT_WEBHOOK_URL, topic = process.env.ALERT_NTFY_TOPIC;
  if (hook) {
    try {
      const r = await post(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: msg, content: msg }) });
      (r.ok ? sent : failed).push("webhook");
    } catch (e) { failed.push("webhook"); }
  }
  if (topic) {
    try {
      const r = await post("https://ntfy.sh/" + encodeURIComponent(topic), { method: "POST", headers: { Title: "Quizzes running out", Priority: "high", Tags: "warning" }, body: msg });
      (r.ok ? sent : failed).push("ntfy");
    } catch (e) { failed.push("ntfy"); }
  }
  console.error("RUNWAY LOW: " + msg + " sent=" + sent.join(",") + " failed=" + failed.join(",") + (hook || topic ? "" : " (no ALERT_WEBHOOK_URL or ALERT_NTFY_TOPIC set)"));
  return res.status(200).json({ alerted: sent.length > 0, configured: !!(hook || topic), sent, failed, message: msg, ...info });
}
