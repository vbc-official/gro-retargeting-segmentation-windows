#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="345"
SKILL_SLUG="gro-retargeting-segmentation-windows"
REPO_URL="https://github.com/vbc-official/gro-retargeting-segmentation-windows.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Median Time-to-Purchase" "Days from first site visit to conversion (e.g., 3 days for impulse DTC, 30 days for B2B)."
  printf '  - %s: %s\n' "Audience Pool Sizes" "Monthly unique visitors, 30d Add-to-Cart, 30d Checkout Initiated, and 180d Purchasers."
  printf '  - %s: %s\n' "Current Retargeting Spend & Frequency" "Share of total ad budget in retargeting and trailing 7-day frequency."
  printf '  - %s: %s\n' "Creative & Offer Inventory" "Available objection-handling ads, testimonials, and dynamic product feeds per funnel window."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Retargeting tier architecture (windows, exclusions, and creative angles)."
  printf '%s\n' "2. [ ] Exclusion audience list (purchasers, bouncers, active customers) configured per platform."
  printf '%s\n' "3. [ ] Frequency and budget-share guardrail thresholds."
  printf '%s\n' "4. [ ] Incrementality validation test plan."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
