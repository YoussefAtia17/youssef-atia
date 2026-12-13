#!/usr/bin/env node
/**
 * Unosyn site-images (v3): make every image size at BUILD time, on the build machine,
 * so the client's container never resizes an image and the first visitor never waits.
 *
 * What it does:
 *   1. Finds every image in <project>/public (png, jpg, jpeg, webp, avif; not svg or gif).
 *   2. Writes WebP copies in every width the site can ask for (never wider than the original)
 *      and every quality you list, to <project>/public/_img/<content-hash>/<path>-<w>q<q>.webp.
 *      The content hash is in the folder name, so a changed image gets a new address and the
 *      files can be cached for a year by browsers and Cloudflare.
 *   3. Writes a small manifest that the Next.js loader (image-loader.ts) uses to pick the file.
 *   Unchanged images are skipped, so the second build is fast. Old hash folders are removed.
 *
 * Usage (Node 18+, needs `sharp`, which every Next.js project already has):
 *   node build-images.mjs [projectDir] [--qualities 75,90] [--manifest src/lib/img-manifest.json]
 *        [--device-sizes 640,750,...] [--image-sizes 32,48,...]
 * In a Next.js project, run it before `next build` ("prebuild" script) and set
 *   images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" }
 * Full guide: tools/site-images/README.md
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { cpus } from "node:os";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : def;
};
const list = (s) => s.split(",").map(Number).filter(Boolean);
const qualities = list(opt("--qualities", "75"));
const deviceSizes = list(opt("--device-sizes", "640,750,828,1080,1200,1920,2048,3840"));
const imageSizes = list(opt("--image-sizes", "32,48,64,96,128,256,384"));
const manifestRel = opt("--manifest", "src/lib/img-manifest.json");
const project = resolve(args[0] ?? ".");

const sharp = createRequire(join(project, "package.json"))("sharp");
const publicDir = join(project, "public");
const outRoot = join(publicDir, "_img");
const sizes = [...new Set([...imageSizes, ...deviceSizes])].sort((a, b) => a - b);
const IMG = /\.(png|jpe?g|webp|avif)$/i;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (p !== outRoot) out.push(...(await walk(p)));
    } else if (IMG.test(e.name)) out.push(p);
  }
  return out;
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

const t0 = Date.now();
const files = await walk(publicDir);
const manifest = {};
const jobs = [];
for (const file of files) {
  const buf = await readFile(file);
  const h = createHash("sha1").update(buf).digest("hex").slice(0, 10);
  const { width: orig } = await sharp(buf).metadata();
  const widths = [...new Set([...sizes.filter((w) => w < orig), orig])].sort((a, b) => a - b);
  const rel = relative(publicDir, file).split(sep).join("/");
  const base = rel.replace(IMG, "");
  manifest["/" + rel] = { h, w: widths, q: qualities };
  for (const w of widths) for (const q of qualities) {
    const out = join(outRoot, h, `${base}-${w}q${q}.webp`);
    if (!existsSync(out)) jobs.push({ buf, w, q, out, orig });
  }
}

let bytes = 0;
await pool(jobs, Math.max(2, cpus().length), async ({ buf, w, q, out, orig }) => {
  await mkdir(dirname(out), { recursive: true });
  const data = await sharp(buf).resize(w < orig ? { width: w } : undefined).webp({ quality: q }).toBuffer();
  bytes += data.length;
  await writeFile(out, data);
});

// Remove folders of images that changed or were deleted.
const keep = new Set(Object.values(manifest).map((m) => m.h));
let removed = 0;
if (existsSync(outRoot)) for (const d of await readdir(outRoot)) {
  if (!keep.has(d)) { await rm(join(outRoot, d), { recursive: true, force: true }); removed++; }
}

const manifestPath = join(project, manifestRel);
await mkdir(dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, JSON.stringify(manifest) + "\n");
const total = Object.values(manifest).reduce((n, m) => n + m.w.length * m.q.length, 0);
console.log(
  `site-images: ${files.length} images, ${total} sizes (${jobs.length} made now, ` +
  `${(bytes / 1e6).toFixed(1)} MB), ${removed} old folders removed, ${((Date.now() - t0) / 1000).toFixed(1)} s`,
);
