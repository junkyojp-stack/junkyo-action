#!/usr/bin/env node
// Junkyo CI/CD Accessibility Gate CLI
// Usage: node bin/junkyo-cli.js scan <url> --api-url https://junkyo.jp --api-key jk_live_... --standard jis2016 --fail-on serious

const args = process.argv.slice(2);
const cmd = args[0];

function getFlag(name, fallback = null) {
  const idx = args.indexOf(name);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}

async function main() {
  if (!cmd || cmd === '--help' || cmd === '-h') {
    console.log(`Junkyo CLI v1.0.0
Usage:
  junkyo scan <url> [--api-url https://junkyo.jp] [--api-key <jk_live_...>] [--standard jis2016|wcag22] [--fail-on critical|serious|moderate|minor] [--json]
`);
    process.exit(0);
  }

  if (cmd !== 'scan' || !args[1]) {
    console.error('Error: Please provide command "scan <url>"');
    process.exit(2);
  }

  const targetUrl = args[1];
  const apiUrl = (getFlag('--api-url', process.env.JUNKYO_API_URL || 'https://junkyo.jp')).replace(/\/$/, '');
  const apiKey = getFlag('--api-key', process.env.JUNKYO_API_KEY || '');
  const standard = getFlag('--standard', 'jis2016');
  const failOn = getFlag('--fail-on', 'serious');
  const jsonMode = args.includes('--json');

  const endpoint = apiKey ? `${apiUrl}/api/v1/scan` : `${apiUrl}/api/scan/instant`;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ url: targetUrl, standard })
  });
  const data = await res.json();
  if (!res.ok) {
    console.error(`Scan failed (${res.status}): ${data.error || 'Unknown error'}`);
    process.exit(2);
  }

  const severityOrder = ['minor', 'moderate', 'serious', 'critical'];
  const thresholdIdx = severityOrder.indexOf(failOn);
  const failing = (data.violations || []).filter((v) => severityOrder.indexOf(v.impact) >= thresholdIdx);

  if (jsonMode) {
    console.log(JSON.stringify({
      url: data.url,
      standard: data.standard,
      score: data.score,
      violationCount: data.violationCount,
      impactCounts: data.impactCounts,
      failingCount: failing.length,
      violations: data.violations
    }, null, 2));
  } else {
    console.log(`Target:   ${data.url}`);
    console.log(`Standard: ${data.standard}`);
    console.log(`Score:    ${data.score} / 100`);
    console.log(`Issues:   ${data.violationCount} (Critical: ${data.impactCounts?.critical || 0}, Serious: ${data.impactCounts?.serious || 0})`);
  }

  if (failing.length > 0) {
    if (!jsonMode) {
      console.error(`\n[FAIL] Found ${failing.length} issue(s) at or above severity "${failOn}":`);
      for (const v of failing.slice(0, 10)) {
        console.error(` - [${v.impact.toUpperCase()}] ${v.ruleId} (WCAG ${v.wcagId || '-'}) -> ${v.selector}`);
      }
    }
    process.exit(1);
  }

  if (!jsonMode) {
    console.log('\n[PASS] Accessibility gate passed.');
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(2);
});
