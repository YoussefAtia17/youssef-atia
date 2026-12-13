// Unosyn site-images (v3) loader for next/image. Copy to src/lib/image-loader.ts.
// Points every <Image> at a file made at build time by build-images.mjs, so the server never
// resizes images. Unknown images (remote, svg, gif, not built yet) are used as they are.
import manifest from "./img-manifest.json";

type Entry = { h: string; w: number[]; q: number[] };
const images = manifest as Record<string, Entry>;

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const e = images[src];
  if (!e) return src;
  const want = quality ?? 75;
  const q = e.q.includes(want) ? want : e.q.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
  const w = e.w.find((x) => x >= width) ?? e.w[e.w.length - 1];
  return `/_img/${e.h}${src.replace(/\.[^./]+$/, "")}-${w}q${q}.webp`;
}
