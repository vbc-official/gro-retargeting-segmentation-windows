<#
.SYNOPSIS
PowerShell runner for standalone skill repository gro-retargeting-segmentation-windows.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/gro-retargeting-segmentation-windows'
)

$ErrorActionPreference = 'Stop'
$SkillId = '345'
$SkillSlug = 'gro-retargeting-segmentation-windows'
$RepoUrl = 'https://github.com/vbc-official/gro-retargeting-segmentation-windows.git'

$RequiredInputs = @(
    @{ Field = 'Median Time-to-Purchase'; Detail = 'Days from first site visit to conversion (e.g., 3 days for impulse DTC, 30 days for B2B).' },
    @{ Field = 'Audience Pool Sizes'; Detail = 'Monthly unique visitors, 30d Add-to-Cart, 30d Checkout Initiated, and 180d Purchasers.' },
    @{ Field = 'Current Retargeting Spend & Frequency'; Detail = 'Share of total ad budget in retargeting and trailing 7-day frequency.' },
    @{ Field = 'Creative & Offer Inventory'; Detail = 'Available objection-handling ads, testimonials, and dynamic product feeds per funnel window.' }
)
$Checklist = @(
    'Retargeting tier architecture (windows, exclusions, and creative angles).',
    'Exclusion audience list (purchasers, bouncers, active customers) configured per platform.',
    'Frequency and budget-share guardrail thresholds.',
    'Incrementality validation test plan.'
)

$WorkflowSteps = @(
    @{ Step = 'Audit Retargeting Spend Share and Frequency'; Actions = @('Check what percentage of total paid social/display budget goes to retargeting (target 10-20% for most mature accounts).', 'Flag any retargeting ad set with 7-day frequency > 5.0 or view-through conversions > 50% of total.') },
    @{ Step = 'Build Strict Exclusion Audiences'; Actions = @('Exclude 30-180d Purchasers (unless running a dedicated replenishment/cross-sell campaign).', 'Exclude 10-second bouncers (or bottom 25% time-on-site) and existing CRM leads already in active sales cycles.') },
    @{ Step = 'Tier Retargeting by Intent and Recency'; Actions = @('Tier 1 (Days 1-7): Checkout/Cart Abandoners + Pricing Page Viewers -> Direct urgency, guarantee, and dynamic product reminder.', 'Tier 2 (Days 8-30): Engaged Product Viewers + 50% Video Viewers -> Customer reviews, UGC, and comparison proof.') },
    @{ Step = 'Consolidate Small Pools to Avoid Learning Starvation'; Actions = @('If Tier 1 or Tier 2 has < 2,000-5,000 monthly users, merge windows into a single 30-day Engaged Retargeting pool.', 'On Meta, test whether Advantage+ / broad prospecting already captures efficient retargeting without a separate campaign.') },
    @{ Step = 'Verify Incremental Lift'; Actions = @('Run a PSA/ghost-ad or geo holdout test on retargeting to confirm true incremental conversions vs. organic conversions.', 'Cap retargeting budgets dynamically if CPMs spike above prospecting CPMs by > 2x.') }
)
$Rules = @(
    'Retargeting Budget Cap: Typically 10-20% of total paid spend; never > 30% unless running a high-ticket B2B ABM cycle.',
    'Frequency Ceiling: <= 4-5 impressions per user per 7 days in retargeting.',
    'Minimum Pool Size: Consolidate if audience < 2,000 active users to prevent extreme CPM inflation.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Precision Retargeting Windows and Exclusion Audiences to Save Spend'
            Category = 'Growth, Paid Ads & CRO'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
