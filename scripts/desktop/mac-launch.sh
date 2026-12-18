#!/bin/sh
set -eu
resources="$(cd "$(dirname "$0")/../Resources" && pwd)"
if [ "$#" -gt 0 ]; then
  exec "$resources/node" "$resources/launch.mjs" "$@"
fi
if [ -f "$resources/essay-edition" ]; then
  profile="TrueDraft Essays"
else
  profile="TrueDraft"
fi
data_dir="${TRUEDRAFT_DESKTOP_DATA_DIR:-$HOME/Library/Application Support/$profile}"
umask 077
mkdir -p "$data_dir"
(
  if ! "$resources/node" "$resources/launch.mjs"; then
    /usr/bin/osascript -e 'display alert "Could not start the app" message "See desktop.log in the local application profile." as critical'
  fi
) </dev/null >>"$data_dir/desktop.log" 2>&1 &
