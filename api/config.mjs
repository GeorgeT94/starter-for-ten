// Public sign-in settings for the game page. Only values that are safe to show in a browser.
// Reads the variables the Supabase integration adds to your Vercel project.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const url = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const key =
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "";
  if (!url || !key) return res.status(200).json({ enabled: false });
  // Set AUTH_GOOGLE=1 once Google sign-in is switched on in Supabase to show that button.
  return res.status(200).json({ enabled: true, url, key, google: process.env.AUTH_GOOGLE === "1" });
}
