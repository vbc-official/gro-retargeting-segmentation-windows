---
name: gro-retargeting-segmentation-windows
description: >-
  Use when: Retargeting campaigns show suspiciously high ROAS (e.g., 10x+) that disappears when incrementality is tested. Segments retargeting audiences by recency window, intent depth, and exclusion rules to stop wasting ad budget on already-converted users and low-intent bouncers. Produces: Retargeting tier architecture (windows, exclusions, and creative angles). | Kích hoạt khi cần: Phân khúc khung thời gian Retargeting và loại trừ tệp tiết kiệm ngân sách - Phân chia tệp tiếp thị lại theo độ mới tương tác, mức độ quan tâm và quy tắc loại trừ để ngừng lãng phí ngân sách vào người đã mua hoặc khách thoát trang sớm..
---

# Precision Retargeting Windows and Exclusion Audiences to Save Spend (Phân khúc khung thời gian Retargeting và loại trừ tệp tiết kiệm ngân sách)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Growth, Paid Ads & CRO | **Repository:** `vbc-official/gro-retargeting-segmentation-windows`
> **VI Summary:** Phân chia tệp tiếp thị lại theo độ mới tương tác, mức độ quan tâm và quy tắc loại trừ để ngừng lãng phí ngân sách vào người đã mua hoặc khách thoát trang sớm.

## 1. When to Use / Khi nào kích hoạt
- Retargeting campaigns show suspiciously high ROAS (e.g., 10x+) that disappears when incrementality is tested.
- Customers complain about seeing ads for products they already bought days ago.
- Retargeting frequency exceeds 8-12+ per week, burning brand goodwill and budget.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Shorter, higher-intent retargeting windows (1-7d Cart/Checkout) outperform bloated 180-day All-Visitor pools.
- Always exclude recent purchasers, active subscribers, and bounced (< 10s) visitors.
- Tailor creative by window: remind/reassure in Days 1-7, handle objections/social proof in Days 8-30.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Median Time-to-Purchase** | Days from first site visit to conversion (e.g., 3 days for impulse DTC, 30 days for B2B). |
| **Audience Pool Sizes** | Monthly unique visitors, 30d Add-to-Cart, 30d Checkout Initiated, and 180d Purchasers. |
| **Current Retargeting Spend & Frequency** | Share of total ad budget in retargeting and trailing 7-day frequency. |
| **Creative & Offer Inventory** | Available objection-handling ads, testimonials, and dynamic product feeds per funnel window. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Audit Retargeting Spend Share and Frequency
  - Check what percentage of total paid social/display budget goes to retargeting (target 10-20% for most mature accounts).
  - Flag any retargeting ad set with 7-day frequency > 5.0 or view-through conversions > 50% of total.

### Step 2: Build Strict Exclusion Audiences
  - Exclude 30-180d Purchasers (unless running a dedicated replenishment/cross-sell campaign).
  - Exclude 10-second bouncers (or bottom 25% time-on-site) and existing CRM leads already in active sales cycles.

### Step 3: Tier Retargeting by Intent and Recency
  - Tier 1 (Days 1-7): Checkout/Cart Abandoners + Pricing Page Viewers -> Direct urgency, guarantee, and dynamic product reminder.
  - Tier 2 (Days 8-30): Engaged Product Viewers + 50% Video Viewers -> Customer reviews, UGC, and comparison proof.

### Step 4: Consolidate Small Pools to Avoid Learning Starvation
  - If Tier 1 or Tier 2 has < 2,000-5,000 monthly users, merge windows into a single 30-day Engaged Retargeting pool.
  - On Meta, test whether Advantage+ / broad prospecting already captures efficient retargeting without a separate campaign.

### Step 5: Verify Incremental Lift
  - Run a PSA/ghost-ad or geo holdout test on retargeting to confirm true incremental conversions vs. organic conversions.
  - Cap retargeting budgets dynamically if CPMs spike above prospecting CPMs by > 2x.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Retargeting Budget Cap: Typically 10-20% of total paid spend; never > 30% unless running a high-ticket B2B ABM cycle.
- Frequency Ceiling: <= 4-5 impressions per user per 7 days in retargeting.
- Minimum Pool Size: Consolidate if audience < 2,000 active users to prevent extreme CPM inflation.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Showing a 20%-off retargeting ad to someone who bought at full price yesterday.
- [!] Counting 1-day view-through conversions in retargeting as proof of ROAS when email/direct drove the sale.
- [!] Creating 10 tiny retargeting ad sets (1-3d, 4-7d, 8-14d) with $5/day budgets that never deliver.

### Verification Checklist
- [ ] Retargeting tier architecture (windows, exclusions, and creative angles).
- [ ] Exclusion audience list (purchasers, bouncers, active customers) configured per platform.
- [ ] Frequency and budget-share guardrail thresholds.
- [ ] Incrementality validation test plan.
