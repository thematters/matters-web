#!/bin/bash
# Elastic Beanstalk runs `npm install` while the old app is still serving.
# On a 4 GB instance that can use up all memory and hang the machine until the
# deployment times out, so make sure there is swap before dependencies install.
set -euo pipefail

SWAP_FILE=/swapfile
SWAP_MB=2048
MIN_FREE_MB=6144

if [ -n "$(swapon --noheadings --show=NAME)" ]; then
  echo "Swap is already active"
  exit 0
fi

if [ ! -f "$SWAP_FILE" ]; then
  free_mb=$(df --output=avail -m / | tail -n 1 | tr -d ' ')
  if [ "$free_mb" -lt "$MIN_FREE_MB" ]; then
    echo "Not enough disk space for swap: ${free_mb} MB free" >&2
    exit 1
  fi

  # Build under a temporary name so an interrupted run is never reused
  rm -f "$SWAP_FILE.tmp"
  (umask 077 && dd if=/dev/zero of="$SWAP_FILE.tmp" bs=1M count="$SWAP_MB" status=none)
  mkswap "$SWAP_FILE.tmp"
  mv "$SWAP_FILE.tmp" "$SWAP_FILE"
fi

swapon "$SWAP_FILE"
swapon --show
