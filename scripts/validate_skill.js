#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
