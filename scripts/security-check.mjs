import { readFileSync } from "node:fs";

const checks = [
  {
    name: "npm install scripts are disabled",
    pass: readFileSync(".npmrc", "utf8").includes("ignore-scripts=true")
  },
  {
    name: "manifest uses standalone display",
    pass: readFileSync("public/manifest.webmanifest", "utf8").includes('"display": "standalone"')
  },
  {
    name: "service worker does not cache env files",
    pass: !readFileSync("public/sw.js", "utf8").includes(".env")
  },
  {
    name: "no VITE secret exposure pattern",
    pass: !JSON.stringify(process.env).includes("VITE_SECRET")
  }
];

const failed = checks.filter((check) => !check.pass);

for (const check of checks) {
  console.log(`${check.pass ? "PASS" : "FAIL"} ${check.name}`);
}

if (failed.length > 0) {
  process.exitCode = 1;
}
