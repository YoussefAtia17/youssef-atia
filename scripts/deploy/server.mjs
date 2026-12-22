// Local deploy dashboard: one button that builds the site, uploads it to our server and starts it.
//   npm run deploy      then open http://localhost:4400
// It listens on this Mac only and never sees a password: the SSH passphrase comes from the macOS
// Keychain, and the sudo password is typed by you in a Terminal window.
import http from "node:http";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, writeFile, stat, mkdtemp } from "node:fs/promises";
import { tmpdir, homedir } from "node:os";
import path from "node:path";

const PORT = Number(process.env.PORT) || 4400;
const ROOT = path.resolve(import.meta.dirname, "../..");
const SITE = "https://youssef-atia.unosyn.com";
const HOST = "youssef@10.77.0.1";
const PACKAGE = path.join(ROOT, "portfolio-standalone.tgz");
const REDEPLOY = "bash /home/youssef/portfolio/redeploy-portfolio.sh 101";
const KEY = path.join(homedir(), ".ssh/unosyn_youssef");
const SSH = ["-i", KEY, "-o", "UseKeychain=yes", "-o", "AddKeysToAgent=yes", "-o", "BatchMode=yes", "-o", "ConnectTimeout=20", "-o", "ServerAliveInterval=15"];

const exec = promisify(execFile);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const token = randomBytes(24).toString("hex");

const STEPS = ["check", "build", "upload", "start", "verify"];
const idle = () => ({ state: "idle", step: null, progress: 0, waiting: false, error: "", log: [], startedAt: 0, endedAt: 0 });
let job = idle();
let child = null;
let cancelled = false;

function log(text) {
  const clean = String(text).replace(/\x1b\[[0-9;]*m/g, "");
  for (const line of clean.split(/\r?\n/)) if (line.trim()) job.log.push(line);
  job.log = job.log.slice(-400);
}

/** Run a command, stream its output to the log, resolve with { code, out }. */
function run(cmd, args, { input } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: ROOT, detached: true, stdio: [input ? "pipe" : "ignore", "pipe", "pipe"] });
    child = p;
    let out = "";
    const take = (d) => { out += d; log(d); };
    p.stdout.on("data", take);
    p.stderr.on("data", take);
    p.on("error", reject);
    p.on("close", (code) => { child = null; resolve({ code, out }); });
    if (input) {
      p.stdin.on("error", () => input.destroy()); // the close handler reports the failure
      p.on("exit", () => input.destroy());
      input.pipe(p.stdin);
    }
  });
}

const stopIfCancelled = () => { if (cancelled) throw new Error("اتلغى"); };

async function liveVersion() {
  try {
    const r = await fetch(`${SITE}/version.json?t=${Date.now()}`, { signal: AbortSignal.timeout(8000) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

async function deploy() {
  // 1. The server must answer before we spend time on a build.
  job.step = "check";
  const hello = await run("ssh", [...SSH, HOST, "echo connected"]);
  stopIfCancelled();
  if (hello.code !== 0) {
    throw new Error(/Permission denied/.test(hello.out)
      ? "السيرفر رفض المفتاح. شغّل في Terminal: ssh-add --apple-use-keychain ~/.ssh/unosyn_youssef"
      : "مش عارف أوصل للسيرفر. اتأكد إن الـ VPN شغال.");
  }

  // 2. Build and pack.
  job.step = "build";
  const built = await run("bash", ["scripts/pack-server.sh", PACKAGE]);
  stopIfCancelled();
  if (built.code !== 0) throw new Error("الـ build فشل. السبب في اللوج تحت، والموقع الحالي زي ما هو.");
  const version = JSON.parse(await readFile(path.join(ROOT, ".next/standalone/public/version.json"), "utf8"));

  // 3. Upload next to the old package, and swap only when every byte arrived.
  job.step = "upload";
  const { size } = await stat(PACKAGE);
  let sent = 0;
  const file = createReadStream(PACKAGE);
  file.on("data", (d) => { if (cancelled) return; sent += d.length; job.progress = Math.round((sent / size) * 100); });
  file.pause();
  log(`uploading ${(size / 1e6).toFixed(0)} MB`);
  const T = "portfolio/portfolio-standalone.tgz";
  const up = await run("ssh", [...SSH, HOST, `cat > ${T}.part && [ "$(stat -c %s ${T}.part)" = ${size} ] && mv ${T}.part ${T} && echo uploaded`], { input: file });
  stopIfCancelled();
  if (up.code !== 0) throw new Error("الرفع وقف في النص. الموقع الحالي زي ما هو، جرّب تاني.");

  // 4. Start it. Without a password if the server allows that; otherwise you type it in Terminal.
  job.step = "start";
  const started = await run("ssh", [...SSH, HOST, `sudo -n ${REDEPLOY}`]);
  if (started.code !== 0) {
    if (!/password is required|terminal is required/.test(started.out)) throw new Error("التشغيل على السيرفر فشل. السبب في اللوج تحت.");
    const dir = await mkdtemp(path.join(tmpdir(), "portfolio-deploy-"));
    const script = path.join(dir, "deploy.command");
    await writeFile(script, `#!/bin/bash\nclear\necho "Type your sudo password for the server:"\nssh -t -i "${KEY}" ${HOST} 'sudo ${REDEPLOY}'\necho\necho "You can close this window."\n`, { mode: 0o700 });
    await exec("open", ["-a", "Terminal", script]);
    log("waiting for the sudo password in the Terminal window");
    job.waiting = true;
  }

  // 5. Done only when the public site serves this exact build.
  if (!job.waiting) job.step = "verify";
  const until = Date.now() + (job.waiting ? 10 : 2) * 60_000;
  while (Date.now() < until) {
    stopIfCancelled();
    const live = await liveVersion();
    if (live?.builtAt === version.builtAt) {
      job.waiting = false;
      job.step = "verify";
      for (const p of ["/en", "/ar"]) {
        const r = await fetch(SITE + p, { signal: AbortSignal.timeout(15000) });
        log(`${p} ${r.status}`);
        if (!r.ok) throw new Error(`النسخة اترفعت، بس ${p} بترد ${r.status}.`);
      }
      return;
    }
    await sleep(3000);
  }
  throw new Error("النسخة الجديدة لسه مش ظاهرة على الموقع. بص على نافذة الـ Terminal.");
}

function start() {
  job = { ...idle(), state: "running", startedAt: Date.now() };
  cancelled = false;
  deploy()
    .then(() => { job.state = "done"; })
    .catch((e) => { job.state = cancelled ? "cancelled" : "failed"; job.error = e.message; })
    .finally(() => { job.waiting = false; job.endedAt = Date.now(); });
}

const git = async (...args) => (await exec("git", args, { cwd: ROOT })).stdout.trimEnd();

async function info() {
  const [live, head, subject, dirty] = await Promise.all([
    liveVersion(), git("rev-parse", "--short", "HEAD"), git("log", "-1", "--format=%s"), git("status", "--porcelain"),
  ]);
  let pending = null;
  if (/^[0-9a-f]{7,40}$/.test(live?.commit ?? "")) {
    pending = await git("log", "--format=%h %s", `${live.commit}..HEAD`).then((s) => s.split("\n").filter(Boolean), () => null);
  }
  return { site: SITE, live, head, subject, dirty: dirty.split("\n").filter(Boolean).map((l) => l.slice(3)), pending };
}

const json = (res, code, body) => {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
};

http.createServer(async (req, res) => {
  // Only this page may use the server: other sites open in the browser can't guess the token,
  // and the Host check stops a domain pointed at 127.0.0.1.
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) return json(res, 403, {});
  try {
    const url = req.url.split("?")[0];
    if (req.method === "GET" && url === "/") {
      const html = await readFile(path.join(import.meta.dirname, "page.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" });
      return res.end(html.replace("__TOKEN__", token));
    }
    if (req.headers["x-token"] !== token) return json(res, 403, {});
    if (req.method === "GET" && url === "/job") return json(res, 200, { ...job, steps: STEPS, now: Date.now() });
    if (req.method === "GET" && url === "/info") return json(res, 200, await info());
    if (req.method === "POST" && url === "/deploy") {
      if (job.state === "running") return json(res, 409, {});
      start();
      return json(res, 202, {});
    }
    if (req.method === "POST" && url === "/cancel") {
      // Never interrupt the server while it swaps the files.
      if (job.state !== "running" || (job.step === "start" && !job.waiting) || job.step === "verify") return json(res, 409, {});
      cancelled = true;
      if (child) try { process.kill(-child.pid); } catch {}
      return json(res, 202, {});
    }
    json(res, 404, {});
  } catch (e) {
    console.error(e);
    json(res, 500, { error: e.message });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Deploy dashboard: http://localhost:${PORT}`));
