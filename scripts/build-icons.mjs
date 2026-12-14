// Unosyn site-images (latest), part B "small pages": puts the tech logos in ONE sprite file
// instead of writing every logo's SVG path into each page (they were about 80 KB of every home page).
// Output: public/_icons/tech-<hash>.svg (cached a year, like the images) and
// src/lib/tech-sprite.json (sprite URL + name and colour of each logo) for TechMarquee.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import * as icons from "simple-icons";

const list = JSON.parse(readFileSync("src/lib/tech-list.json", "utf8"));
const bySlug = new Map(Object.values(icons).filter((i) => i && i.slug).map((i) => [i.slug, i]));

const used = list.map(([slug, name]) => {
  const icon = bySlug.get(slug);
  if (!icon) throw new Error(`simple-icons has no logo "${slug}"`);
  return { slug, name: name ?? icon.title, hex: icon.hex, path: icon.path };
});

const sprite =
  '<svg xmlns="http://www.w3.org/2000/svg">' +
  used.map((i) => `<symbol id="${i.slug}" viewBox="0 0 24 24"><path d="${i.path}"/></symbol>`).join("") +
  "</svg>";
const hash = createHash("sha256").update(sprite).digest("hex").slice(0, 10);
const dir = "public/_icons";
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.startsWith("tech-")) rmSync(`${dir}/${f}`);
writeFileSync(`${dir}/tech-${hash}.svg`, sprite);
writeFileSync(
  "src/lib/tech-sprite.json",
  JSON.stringify({ url: `/_icons/tech-${hash}.svg`, icons: used.map(({ path, ...rest }) => rest) }, null, 1) + "\n",
);
console.log(`icons: ${used.length} logos -> /_icons/tech-${hash}.svg (${sprite.length} bytes, out of every page)`);
