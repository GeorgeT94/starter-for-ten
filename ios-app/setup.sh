#!/usr/bin/env bash
# One-time setup. Run from the ios-app folder on your Mac:  bash setup.sh
set -e
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js first: https://nodejs.org"; exit 1; }
command -v xcodebuild >/dev/null || { echo "Install Xcode from the App Store first."; exit 1; }
npm install
[ -d ios ] || npx cap add ios
npx cap sync ios

# Let the app's web view use the offline service worker for the site (App-Bound Domains).
PL="ios/App/App/Info.plist"
/usr/libexec/PlistBuddy -c "Delete :WKAppBoundDomains" "$PL" 2>/dev/null || true
/usr/libexec/PlistBuddy -c "Add :WKAppBoundDomains array" "$PL"
/usr/libexec/PlistBuddy -c "Add :WKAppBoundDomains:0 string starter-for-ten.vercel.app" "$PL"
/usr/libexec/PlistBuddy -c "Add :WKAppBoundDomains:1 string cdn.jsdelivr.net" "$PL" 2>/dev/null || true
/usr/libexec/PlistBuddy -c "Add :WKAppBoundDomains:2 string fonts.googleapis.com" "$PL" 2>/dev/null || true
/usr/libexec/PlistBuddy -c "Add :WKAppBoundDomains:3 string fonts.gstatic.com" "$PL" 2>/dev/null || true

echo
echo "Done. Now run:  npx cap open ios"
echo "In Xcode: select the App target > Signing & Capabilities > Team = your Apple ID,"
echo "pick your iPhone at the top, and press Run (the play button)."
