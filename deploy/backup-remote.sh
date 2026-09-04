#!/usr/bin/env bash
set -euo pipefail

# Takes a tar.gz backup of the server's current deploy-managed files, before
# the deploy step overwrites them. Only the same paths the pipeline manages
# are archived (see rsync-deploy.sh) - storage/, .env, and everything else on
# the server are never touched, so they're never in the backup either (this
# is a pre-deploy safety net for the managed code/assets, not a full-site
# backup). Rotates: keeps the 3 newest archives, deletes older ones.

REMOTE_HOST="${1:?usage: backup-remote.sh <user@host> <port> <remote-path>}"
REMOTE_PORT="${2:?}"
REMOTE_PATH="${3:?}"

SSH_OPTS=(-p "$REMOTE_PORT" -o StrictHostKeyChecking=accept-new)

ssh "${SSH_OPTS[@]}" "$REMOTE_HOST" "
set -e
cd '$REMOTE_PATH'
mkdir -p backups
ts=\$(date +%Y%m%d_%H%M%S)
tar --ignore-failed-read -czf \"backups/pre-deploy_\${ts}.tar.gz\" \
    app bootstrap config database resources routes vendor build public/build \
    composer.json composer.lock artisan .htaccess index.php
cd backups
ls -1t pre-deploy_*.tar.gz 2>/dev/null | tail -n +4 | xargs -r rm -f
"
