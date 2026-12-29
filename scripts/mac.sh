#!/usr/bin/env bash
# Builds Pluck for macOS: out/mac/Pluck.app and out/pluck-macos-arm64.dmg.
#   scripts/mac.sh [version]
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:-$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' app/main.blood)}"
[ -n "$version" ] || { echo "no VERSION in app/main.blood"; exit 1; }
export MACOSX_DEPLOYMENT_TARGET=15.0

[ -f assets/pluck.icns ] || scripts/icon.sh
app="out/mac/Pluck.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/fonts" "$app/Contents/Resources/licences"
"$HOME/.blood/bin/blood" build pluckapp.main --opt=3 -o "$app/Contents/MacOS/pluck"
strip -x "$app/Contents/MacOS/pluck"
cp assets/pluck.icns "$app/Contents/Resources/"
cp assets/fonts/*.ttf "$app/Contents/Resources/fonts/"
cp assets/fonts/Geist-OFL.txt "$app/Contents/Resources/licences/Geist.txt"
cp LICENSE "$app/Contents/Resources/licences/Pluck.txt"
cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleDisplayName</key><string>Pluck</string>
  <key>CFBundleExecutable</key><string>pluck</string>
  <key>CFBundleIconFile</key><string>pluck</string>
  <key>CFBundleIdentifier</key><string>xyz.srlgpta.pluck</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleName</key><string>Pluck</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.utilities</string>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>NSDownloadsFolderUsageDescription</key><string>Pluck puts what it fetches here.</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
plutil -lint -s "$app/Contents/Info.plist"
# Without a certificate a signature stands for one build only, and the Mac would ask about Downloads anew after every
# update. This says that all of them are the same app.
codesign --force --sign "${SIGN_ID:--}" -r='designated => identifier "xyz.srlgpta.pluck"' "$app"
codesign --verify --deep --strict "$app"
ln -sfn /Applications out/mac/Applications
hdiutil create -quiet -ov -volname Pluck -srcfolder out/mac -format UDZO out/pluck-macos-arm64.dmg
command ls -l out/*.dmg
