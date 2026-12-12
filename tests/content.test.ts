// Content and asset integrity (Brief 17). Runs on plain Node (`npm run check`, also after `npm run
// build`): node:test plus built-in TypeScript type stripping, no extra dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { services, shots } from "../content/site.ts";

const root = join(import.meta.dirname, "..");
const pub = (p: string) => join(root, "public", p);
const missing = (paths: string[]) => paths.filter((p) => !existsSync(p));
const pad = (i: number) => String(i).padStart(2, "0");

test("Dribbble: 9 shots, each image in public/", () => {
  assert.equal(shots.length, 9);
  assert.deepEqual(missing(shots.map((s) => pub(s.src))), []);
});

test("services: unique slugs, one static page per slug", () => {
  const slugs = services.map((s) => s.slug);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate slug");
  // generateStaticParams maps every service; the build output proves it (skipped before a build).
  const out = join(root, ".next/server/app/services");
  if (!existsSync(out)) return;
  assert.deepEqual(missing(slugs.map((s) => join(out, `${s}.html`))), []);
});

test("Evo: click 01–17 and return 01–05, 1x and @2x", () => {
  const names = [
    ...Array.from({ length: 17 }, (_, i) => `evo-click-${pad(i + 1)}`),
    ...Array.from({ length: 5 }, (_, i) => `evo-return-${pad(i + 1)}`),
  ];
  // Evo.tsx builds the same lists; if its counts change, this test has to follow.
  const evo = readFileSync(join(root, "components/Evo.tsx"), "utf8");
  assert.match(evo, /length: 17 \}, \(_, i\) => `evo-click-/);
  assert.match(evo, /length: 5 \}, \(_, i\) => `evo-return-/);
  assert.deepEqual(missing(names.flatMap((n) => [pub(`images/evo/${n}.webp`), pub(`images/evo/${n}@2x.webp`)])), []);
  assert.deepEqual(missing(["evo-idle.webp", "sclera.svg", "lid-shadow.svg", "contact-shadow.svg"].map((f) => pub(`images/evo/${f}`))), []);
});

test("icons, manifest icons, security.txt and OG fonts exist", () => {
  const files = ["favicon.ico", "icon.svg", "apple-icon.png", "icon-192.png", "icon-512.png", ".well-known/security.txt"].map(pub);
  const fonts = [400, 700].map((w) => join(root, `app/fonts/schibsted-grotesk-${w}-latin.ttf`));
  assert.deepEqual(missing([...files, ...fonts]), []);
  const expires = readFileSync(pub(".well-known/security.txt"), "utf8").match(/^Expires: (.+)$/m)?.[1];
  assert.ok(expires, "security.txt has no Expires");
  // A warning, not a failure: an expired date must never block a deploy (e.g. an urgent fix).
  if (new Date(expires) <= new Date()) console.warn("security.txt Expires is in the past: renew it");
});

test("Contact is §07 on every page (numbering follows Home, Website v1.26.2)", () => {
  const pages = ["app/page.tsx", "app/services/[slug]/page.tsx", "app/work/[slug]/page.tsx"];
  for (const p of pages) {
    const heads = [...readFileSync(join(root, p), "utf8").matchAll(/n="(§\d+)" name="Contact"/g)].map((m) => m[1]);
    assert.deepEqual(heads, ["§07"], p);
  }
});
