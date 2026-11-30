// Fails the build early when the CUSTOM_TXT secret would not be accepted by the app.
// A custom.txt that does not verify is ignored at runtime, and the binary then
// behaves as stock RustDesk on the public server, so this must never ship.
import { createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";

const fail = (message) => {
  console.error(`custom.txt check failed: ${message}`);
  process.exit(1);
};

const source = readFileSync("src/common.rs", "utf8");
const fn = source.slice(source.indexOf("pub fn read_custom_client("));
const keyMatch = fn.match(/const KEY: &str = "([^"]+)";/);
if (!keyMatch) fail("verification key not found in src/common.rs");
const rawKey = Buffer.from(keyMatch[1], "base64");
if (rawKey.length !== 32) fail("verification key is not 32 bytes");
const publicKey = createPublicKey({
  key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), rawKey]),
  format: "der",
  type: "spki",
});

const blob = Buffer.from((process.env.CUSTOM_TXT || "").trim(), "base64");
if (blob.length <= 64) fail("CUSTOM_TXT secret is missing or too short");
const signature = blob.subarray(0, 64);
const message = blob.subarray(64);
if (!verify(null, message, publicKey, signature)) {
  fail("signature does not match the key in src/common.rs");
}

let config;
try {
  config = JSON.parse(message.toString("utf8"));
} catch {
  fail("payload is not JSON");
}
const appName = config["app-name"];
if (typeof appName !== "string" || !/^[A-Za-z0-9_][A-Za-z0-9_-]*$/.test(appName)) {
  fail("app-name must be ASCII letters, digits, hyphens and underscores");
}
if (appName !== (process.env.EXPECTED_APP_NAME || appName)) {
  fail(`app-name is not ${process.env.EXPECTED_APP_NAME}`);
}
const override = config["override-settings"] || {};
for (const key of ["custom-rendezvous-server", "key"]) {
  if (typeof override[key] !== "string" || override[key] === "") {
    fail(`override-settings.${key} is missing`);
  }
}
for (const [section, value] of Object.entries(config)) {
  const entries = typeof value === "object" && value !== null ? Object.entries(value) : [[section, value]];
  for (const [key, item] of entries) {
    if (typeof item !== "string") fail(`${key} must be a string`);
  }
}

console.log(`custom.txt ok: app-name=${appName}`);
console.log(`top-level keys: ${Object.keys(config).join(", ")}`);
console.log(`override keys: ${Object.keys(override).join(", ")}`);
