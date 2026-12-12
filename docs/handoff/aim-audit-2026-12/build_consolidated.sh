#!/usr/bin/env bash
# Rebuilds CONSOLIDATED_EXTERNAL.md from the individual files. Run from this folder.
set -euo pipefail
out=CONSOLIDATED_EXTERNAL.md
{
  echo "# AIM Independent Intelligence Audit: consolidated external evidence (Tier A)"
  echo
  echo "Generated from files 00 to 11 and 16 in this folder. Sanitized: no secrets, personal data, tenant or employer data. Do not edit by hand; edit the source files and run \`bash build_consolidated.sh\`."
  for f in 00_READ_ME_FIRST.md 01_AIM_EXECUTIVE_STATE.md 02_CANONICAL_REGISTRY.md 03_ECOSYSTEM_INVENTORY.md 04_ARCHITECTURE_AND_DEPENDENCIES.md 05_CUSTOMER_READINESS.md 06_DEVELOPMENT_TRIAGE.md 07_EVIDENCE_AND_TEST_REPORT.md 08_RISK_AND_CONFLICT_REGISTRY.md 09_RESOURCE_AND_COST_REPORT.md 10_FUTURE_UPGRADE_VAULT.md 11_ARCHIVE_INDEX.md 16_CUSTOMER_PHASE_EXECUTION_PLAN.md; do
    echo; echo "---"; echo
    echo "<!-- source: $f -->"
    cat "$f"
  done
} > "$out"
