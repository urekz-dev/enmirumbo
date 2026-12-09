#!/usr/bin/env bash
# Smoke test after a deploy: the home (following https redirects) and the
# prerendered privacy notice answer 200 with security headers. Dev and stage
# must carry noindex and close robots.txt; prod must have no global noindex
# and announce its sitemap in the open robots.txt. Retry while a new version
# spreads. The coming-soon root's robots meta remains noindex in production.
#
# Usage: scripts/deploy/smoke-test.sh <dev|stage|prod> <https origin>
# Optional: SMOKE_ATTEMPTS (default 10), SMOKE_DELAY (seconds, default 6).
set -euo pipefail

readonly ATTEMPTS="${SMOKE_ATTEMPTS:-10}"
readonly DELAY="${SMOKE_DELAY:-6}"

fail() {
  echo "::error::smoke-test: $*" >&2
  exit 1
}

[ "$#" -eq 2 ] || fail "usage: smoke-test.sh <dev|stage|prod> <https origin>"
env_name="$1"
case "${env_name}" in
  dev|stage|prod) ;;
  *) fail "environment must be dev, stage or prod" ;;
esac
origin="$2"
[[ "${origin}" =~ ^https://[a-z0-9.-]+$ ]] || fail "'${origin}' is not an https origin"
[[ "${ATTEMPTS}" =~ ^[1-9][0-9]*$ ]] && [[ "${DELAY}" =~ ^[0-9]+$ ]] ||
  fail "SMOKE_ATTEMPTS must be a positive whole number and SMOKE_DELAY whole seconds"
command -v curl >/dev/null || fail "curl is not on PATH"

work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

# fetch <url> [curl options...]: writes the headers and the body to ${work};
# prints the status of the last response.
fetch() {
  local url="$1" status
  shift
  rm -f "${work}/headers" "${work}/body"
  status="$(curl --silent --show-error --max-time 15 --proto '=https' "$@" \
    --dump-header "${work}/headers" --output "${work}/body" \
    --write-out '%{http_code}' "${url}")" || true
  touch "${work}/headers" "${work}/body"
  echo "${status:-000}"
}

# The headers of the last response: after redirects, the header dump holds
# every response of the chain, each starting with its status line.
final_headers() {
  awk '/^HTTP\//{block = ""} {block = block $0 "\n"} END {printf "%s", block}' "${work}/headers"
}

# The security headers of the last response that are missing, comma-separated
# (docs/specs/deployment.md, "Every response carries the security headers and
# the content security policy (v2)").
missing_security_headers() {
  local headers missing=()
  headers="$(final_headers | tr -d '\r')"
  grep -iqE "^content-security-policy:.*frame-ancestors 'none'" <<<"${headers}" ||
    missing+=("Content-Security-Policy")
  grep -iqE '^x-content-type-options:[[:space:]]*nosniff' <<<"${headers}" ||
    missing+=("X-Content-Type-Options: nosniff")
  grep -iqE '^x-frame-options:[[:space:]]*deny' <<<"${headers}" ||
    missing+=("X-Frame-Options: DENY")
  grep -iqE '^referrer-policy:[[:space:]]*strict-origin' <<<"${headers}" ||
    missing+=("Referrer-Policy")
  local IFS=,
  # An empty array is unbound under set -u in bash 3.2.
  echo "${missing[*]+"${missing[*]}"}"
}

# check_home, check_static and check_robots print why they failed, if they did.
# check_page <path> [curl options...]
check_page() {
  local path="$1" status missing
  shift
  status="$(fetch "${origin}${path}" "$@")"
  if [ "${status}" != "200" ]; then
    echo "GET ${path} answered ${status}, expected 200"
  elif [ "${env_name}" = "prod" ] && final_headers | grep -iqE '^x-robots-tag:.*noindex'; then
    echo "GET ${path} has an X-Robots-Tag: noindex header in prod"
  elif [ "${env_name}" != "prod" ] && ! final_headers | grep -iqE '^x-robots-tag:.*noindex'; then
    echo "GET ${path} has no X-Robots-Tag: noindex header"
  else
    missing="$(missing_security_headers)"
    [ -z "${missing}" ] || echo "GET ${path} lacks security headers: ${missing}"
  fi
}

check_home() {
  check_page / --location --max-redirs 5 --proto-redir '=https'
}

check_static() {
  check_page /aviso-de-privacidad
}

check_robots() {
  local status
  status="$(fetch "${origin}/robots.txt")"
  if [ "${status}" != "200" ]; then
    echo "GET /robots.txt answered ${status}, expected 200"
  elif [ "${env_name}" = "prod" ]; then
    if tr -d '\r' <"${work}/body" | grep -qxF 'Disallow: /' ||
      ! tr -d '\r' <"${work}/body" | grep -qxF 'User-agent: *' ||
      ! tr -d '\r' <"${work}/body" | grep -qxF 'Disallow: /admin' ||
      ! tr -d '\r' <"${work}/body" | grep -qxF "Sitemap: ${origin}/sitemap.xml"; then
      echo "GET /robots.txt is not open with the panel exclusion and production sitemap"
    fi
  elif ! tr -d '\r' <"${work}/body" | grep -qxF 'Disallow: /'; then
    echo "GET /robots.txt does not close the site (no 'Disallow: /' line)"
  fi
}

for check in check_home check_static check_robots; do
  attempt=1
  while :; do
    problem="$(${check})"
    [ -n "${problem}" ] || break
    if [ "${attempt}" -ge "${ATTEMPTS}" ]; then
      fail "${origin}: ${problem} (after ${ATTEMPTS} attempts)"
    fi
    echo "smoke-test: ${problem}; retrying in ${DELAY}s (attempt ${attempt} of ${ATTEMPTS})"
    attempt=$((attempt + 1))
    sleep "${DELAY}"
  done
done

echo "smoke-test: ${origin} answers 200 with security headers, also on its static pages, and the ${env_name} indexing policy"
