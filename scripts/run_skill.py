#!/usr/bin/env python3
"""Python runner and input validator for gro-retargeting-segmentation-windows."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "345",
  "slug": "gro-retargeting-segmentation-windows",
  "title": "Precision Retargeting Windows and Exclusion Audiences to Save Spend",
  "description": "Segments retargeting audiences by recency window, intent depth, and exclusion rules to stop wasting ad budget on already-converted users and low-intent bouncers.",
  "category": "Growth, Paid Ads & CRO",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Median Time-to-Purchase",
      "detail": "Days from first site visit to conversion (e.g., 3 days for impulse DTC, 30 days for B2B)."
    },
    {
      "field": "Audience Pool Sizes",
      "detail": "Monthly unique visitors, 30d Add-to-Cart, 30d Checkout Initiated, and 180d Purchasers."
    },
    {
      "field": "Current Retargeting Spend & Frequency",
      "detail": "Share of total ad budget in retargeting and trailing 7-day frequency."
    },
    {
      "field": "Creative & Offer Inventory",
      "detail": "Available objection-handling ads, testimonials, and dynamic product feeds per funnel window."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Audit Retargeting Spend Share and Frequency",
      "actions": [
        "Check what percentage of total paid social/display budget goes to retargeting (target 10-20% for most mature accounts).",
        "Flag any retargeting ad set with 7-day frequency > 5.0 or view-through conversions > 50% of total."
      ]
    },
    {
      "stepTitle": "Build Strict Exclusion Audiences",
      "actions": [
        "Exclude 30-180d Purchasers (unless running a dedicated replenishment/cross-sell campaign).",
        "Exclude 10-second bouncers (or bottom 25% time-on-site) and existing CRM leads already in active sales cycles."
      ]
    },
    {
      "stepTitle": "Tier Retargeting by Intent and Recency",
      "actions": [
        "Tier 1 (Days 1-7): Checkout/Cart Abandoners + Pricing Page Viewers -> Direct urgency, guarantee, and dynamic product reminder.",
        "Tier 2 (Days 8-30): Engaged Product Viewers + 50% Video Viewers -> Customer reviews, UGC, and comparison proof."
      ]
    },
    {
      "stepTitle": "Consolidate Small Pools to Avoid Learning Starvation",
      "actions": [
        "If Tier 1 or Tier 2 has < 2,000-5,000 monthly users, merge windows into a single 30-day Engaged Retargeting pool.",
        "On Meta, test whether Advantage+ / broad prospecting already captures efficient retargeting without a separate campaign."
      ]
    },
    {
      "stepTitle": "Verify Incremental Lift",
      "actions": [
        "Run a PSA/ghost-ad or geo holdout test on retargeting to confirm true incremental conversions vs. organic conversions.",
        "Cap retargeting budgets dynamically if CPMs spike above prospecting CPMs by > 2x."
      ]
    }
  ],
  "rules": [
    "Retargeting Budget Cap: Typically 10-20% of total paid spend; never > 30% unless running a high-ticket B2B ABM cycle.",
    "Frequency Ceiling: <= 4-5 impressions per user per 7 days in retargeting.",
    "Minimum Pool Size: Consolidate if audience < 2,000 active users to prevent extreme CPM inflation."
  ],
  "pitfalls": [
    "Showing a 20%-off retargeting ad to someone who bought at full price yesterday.",
    "Counting 1-day view-through conversions in retargeting as proof of ROAS when email/direct drove the sale.",
    "Creating 10 tiny retargeting ad sets (1-3d, 4-7d, 8-14d) with $5/day budgets that never deliver."
  ],
  "checklist": [
    "Retargeting tier architecture (windows, exclusions, and creative angles).",
    "Exclusion audience list (purchasers, bouncers, active customers) configured per platform.",
    "Frequency and budget-share guardrail thresholds.",
    "Incrementality validation test plan."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
