#!/usr/bin/env bash
set -euo pipefail

# Rsyncs the staged deploy artifact (see stage-artifact.sh) to the server -
# one managed path at a time, each scoped to its own --delete, rather than a
# single whole-tree sync. That's deliberate: it's what keeps storage/, .env,
# the stray barcode CSVs and favicon.ico sitting directly in public/, the
# unexplained project/ folder, and backups/ completely untouched, instead of
# being deleted as "extra files" by a broader --delete.

STAGED="${1:?usage: rsync-deploy.sh <staged-dir> <user@host> <port> <remote-path>}"
REMOTE_HOST="${2:?}"
REMOTE_PORT="${3:?}"
REMOTE_PATH="${4:?}"

SSH_CMD="ssh -p $REMOTE_PORT -o StrictHostKeyChecking=accept-new"

# Directories: synced with --delete, but each confined to its own subtree
# (trailing slash on both sides) so nothing outside it is ever considered.
# public/build is listed separately from public/ itself for exactly that
# reason - public/ also holds files this pipeline does not own.
DIR_PATHS=(app bootstrap config database resources routes vendor build public/build)

# Single files: no --delete needed, just overwritten.
FILE_PATHS=(composer.json composer.lock artisan .htaccess index.php)

for path in "${DIR_PATHS[@]}"; do
    rsync -avz --delete -e "$SSH_CMD" \
        "$STAGED/$path/" "$REMOTE_HOST:$REMOTE_PATH/$path/"
done

for path in "${FILE_PATHS[@]}"; do
    rsync -avz -e "$SSH_CMD" \
        "$STAGED/$path" "$REMOTE_HOST:$REMOTE_PATH/$path"
done

echo "Deployed to $REMOTE_HOST:$REMOTE_PATH"
