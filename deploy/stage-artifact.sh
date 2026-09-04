#!/usr/bin/env bash
set -euo pipefail

# Assembles a deploy-ready copy of the repo into <output-dir>, containing
# only what the CI/CD pipeline manages on the server - never storage/, .env,
# tests/, node_modules/, or anything else living on the server outside this
# list (the stray barcode CSVs in public/, the unexplained project/ folder,
# backups/ are all left alone by design).
#
# Run this *after* `composer install --no-dev --optimize-autoloader` and
# `npm run build` have already produced vendor/ and public/build/.

OUT="${1:?usage: stage-artifact.sh <output-dir>}"

rm -rf "$OUT"
mkdir -p "$OUT"

for path in app bootstrap config database public resources routes vendor composer.json composer.lock artisan; do
    cp -r "$path" "$OUT/$path"
done

# Dual build-folder pattern: the flattened docroot needs Vite's public/build/
# output duplicated at the root too - browsers request /build/assets/* against
# the docroot root, not public/, because the domain's Document Root is the app
# root itself.
cp -r "$OUT/public/build" "$OUT/build"

# The server's docroot is the app root, not public/ - so index.php and
# .htaccess ship at the top level (generated/copied fresh every deploy from
# deploy/index.php and public/.htaccess), and public/ ships without its own
# index.php, matching the server's current, working layout exactly.
cp "$OUT/public/.htaccess" "$OUT/.htaccess"
rm "$OUT/public/index.php"
cp deploy/index.php "$OUT/index.php"

echo "Staged deploy artifact at $OUT"
