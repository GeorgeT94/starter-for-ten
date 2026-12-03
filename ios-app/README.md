# Starter for Ten: iOS app (Capacitor)

The app is a native shell that loads the live game from https://starter-for-ten.vercel.app,
so every site deploy updates the app too. Native extras: haptics on answers and an optional 8am daily reminder.

## Run it on your iPhone
1. Push the site first (the app shows whatever is deployed).
2. In Terminal: `cd ios-app && bash setup.sh`
3. `npx cap open ios`
4. In Xcode: App target > Signing & Capabilities > Team: choose your Apple ID. If the bundle id
   `com.starterforten.daily` is taken, change it there and in capacitor.config.json.
5. Plug in your iPhone (Developer Mode on: Settings > Privacy & Security), choose it at the top, press Run.
6. First launch: Settings > General > VPN & Device Management > trust your Apple ID.
   With a free Apple ID the app expires after 7 days; run again to refresh it.

## Before App Store submission
- Paid Apple Developer Program, then TestFlight / App Review.
- If Google sign-in is on, add Sign in with Apple (App Review rule 4.8).
- Archive subscriptions must use Apple in-app purchase, not Stripe.
- App icon: replace ios/App/App/Assets.xcassets/AppIcon with the 1024px icon (icons/icon-512.png upscaled or a fresh export).
- Add a privacy policy URL and support URL in App Store Connect.

## Notes
- Offline play uses the site's service worker, enabled in the web view through App-Bound Domains (set by setup.sh).
  If offline reload doesn't work in the app, play the quiz online once first, then test.
- The Supabase magic-link email opens in Safari, not the app. Fine for the demo (guests can play and join the
  leaderboard); a universal link or code-entry sign-in is needed for a smooth in-app sign-in.
