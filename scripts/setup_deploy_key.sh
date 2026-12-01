#!/usr/bin/env bash
# One-time setup: creates the throwaway deploy account whose only job is to update the ENS contenthash.
# The private key is written to a 0600 file outside the repo and piped into the GitHub secret;
# it is never printed. Only the public address is shown.
set -euo pipefail

REPO="sanyBet/sanybet.github.io"
SECRET_NAME="OMNIPIN_PK"
SECRETS_DIR="${HOME}/.secrets/create2-eth-profile"
KEY_FILE="${SECRETS_DIR}/deploy.env"

command -v cast >/dev/null || { echo "error: foundry 'cast' not found in PATH" >&2; exit 1; }
command -v gh >/dev/null || { echo "error: GitHub CLI 'gh' not found in PATH" >&2; exit 1; }
if [[ -e "${KEY_FILE}" ]]; then
  echo "error: ${KEY_FILE} already exists; refusing to overwrite an existing deploy key" >&2
  exit 1
fi

umask 077
mkdir -p "${SECRETS_DIR}"
wallet_json="$(cast wallet new --json)"
private_key="$(printf '%s' "${wallet_json}" | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["private_key"])')"
deploy_address="$(printf '%s' "${wallet_json}" | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["address"])')"
printf 'OMNIPIN_PK=%s\n' "${private_key}" > "${KEY_FILE}"
chmod 600 "${KEY_FILE}"
printf '%s' "${private_key}" | gh secret set "${SECRET_NAME}" --repo "${REPO}"

echo "deploy address: ${deploy_address}"
echo "key file: ${KEY_FILE} (0600), GitHub secret ${SECRET_NAME} set on ${REPO}"
