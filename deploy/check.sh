#!/usr/bin/env bash
# Whether a running copy of the site serves: its pages, a file they load, and a 404. check.sh <url>
set -euo pipefail
url=${1%/}

# a new address can take a few seconds to answer
home=$(curl -fsS --retry 8 --retry-delay 3 --retry-all-errors "$url/")
grep -q 'Cody Wakeford' <<< "$home" || { echo "the home page isn't the site"; exit 1; }

script=$(grep -oE '/assets/app-[^"]+\.js' <<< "$home" | head -1)
[ -n "$script" ] || { echo "the home page loads no script"; exit 1; }

expect() {
	local got
	got=$(curl -sS -o /dev/null -w '%{http_code}' "$url$2")
	[ "$got" = "$1" ] || { echo "$2 gave $got, expected $1"; exit 1; }
	echo "$got $2"
}
expect 200 /
expect 200 "$script"
expect 200 /cv
expect 200 /cody-wakeford-cv.pdf
expect 200 /projects/axon
expect 200 /projects/terraverse
expect 200 /share.jpg
expect 200 /favicon.png
expect 308 /projects/axon-site
expect 404 /nothing-here
