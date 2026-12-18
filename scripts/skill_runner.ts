import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
