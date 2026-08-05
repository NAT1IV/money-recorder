import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ignored = new Set([".git", "dist", "node_modules", "playwright-report", "test-results", "package-lock.json"]);
const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/,
  /ghp_[A-Za-z0-9_]{30,}/,
  /github_pat_[A-Za-z0-9_]{30,}/,
  /sk-[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /(?<![A-Z0-9_])(API_KEY|SECRET|TOKEN|PASSWORD)\s*=\s*["']?[A-Za-z0-9_./+=-]{12,}/i
];

const findings = [];

function scan(path) {
  const stat = statSync(path);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path)) {
      if (!ignored.has(entry)) scan(join(path, entry));
    }
    return;
  }

  const text = readFileSync(path, "utf8");
  for (const pattern of patterns) {
    if (pattern.test(text)) {
      findings.push(path);
      break;
    }
  }
}

scan(".");

if (findings.length > 0) {
  console.error("Potential secrets found:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log("PASS no obvious secrets found");
