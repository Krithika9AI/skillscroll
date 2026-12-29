// Dubs our intro video with the dubbing API of Sarvam Content Studio.
// It keeps the speaker's own voice, and saves one video for each language.
//
//   node --env-file=.env.local scripts/dub.mjs intro.mp4 ta-IN hi-IN te-IN --yes
//
// Without --yes it only tells you what it would cost.

import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";

const API = "https://api.sarvam.ai/dubbing/jobs";
const RUPEES = 40; // for one minute of video, in one language (docs.sarvam.ai, December 2026)
const LANGUAGES = ["hi-IN", "bn-IN", "gu-IN", "kn-IN", "ml-IN", "mr-IN", "or-IN", "pa-IN", "ta-IN", "te-IN"];
const FOLDER = "public/video";

const words = process.argv.slice(2);
const go = words.includes("--yes");
const [file, ...asked] = words.filter((word) => !word.startsWith("--"));
const targets = asked.length ? asked : ["ta-IN", "hi-IN"];
const key = process.env.SARVAM_API_KEY;

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!file?.endsWith(".mp4")) stop("Give me an .mp4 file first. For example: intro.mp4 ta-IN hi-IN");
if (!key) stop("SARVAM_API_KEY is missing. Is it in .env.local?");
const wrong = targets.filter((code) => !LANGUAGES.includes(code));
if (wrong.length) stop(`I don't know ${wrong.join(", ")}. Use: ${LANGUAGES.join(", ")}`);
await stat(file).catch(() => stop(`I can't find ${file}`));

console.log(`${file} into ${targets.join(", ")}: about ₹${RUPEES * targets.length} for each minute of video.`);
if (!go) stop("Nothing was sent. Add --yes at the end to start.");

async function sarvam(path = "", body) {
  const response = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { "api-subscription-key": key, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  if (response.status === 402) stop("Your Sarvam credits have run out.");
  if (!response.ok) stop(`Sarvam answered ${response.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text).data;
}

const job = await sarvam("", {
  src_lang: "en-IN",
  target_langs: targets,
  export_options: ["video"],
  voice_cloning: true,
  num_speakers: 1,
  disable_watermark: true,
  register: "modern-colloquial",
  job_name: "skillscroll-intro",
});
console.log(`Job ${job.job_id}. Sending the video.`);

const sent = await fetch(job.upload_url, {
  method: "PUT",
  headers: { "Content-Type": "video/mp4", "x-ms-blob-type": "BlockBlob" }, // no key here
  body: await readFile(file),
});
if (!sent.ok) stop(`The upload failed: ${sent.status}`);
await sarvam(`/${job.job_id}/start`, {});

const wait = () => new Promise((done) => setTimeout(done, 10000));
const until = Date.now() + 40 * 60 * 1000;
let exports = [];
for (;;) {
  if (Date.now() > until) stop(`Still not finished. Look for job ${job.job_id} in Content Studio.`);
  await wait();
  const live = await sarvam(`/${job.job_id}/live-status`);
  console.log(`${live.status} ${live.progress ?? 0}% ${live.current_step_label ?? ""}`);
  if (live.status === "failed") stop(live.error_message ?? "The dubbing failed.");
  if (live.status !== "completed" && live.status !== "partial_failure") continue;
  const all = (await sarvam(`/${job.job_id}/export-status?limit=50`)).exports;
  exports = all.filter((item) => item.export_type === "video" && targets.includes(item.target_language));
  const settled = exports.filter((item) => item.status !== "in_progress");
  if (settled.length >= targets.length || (live.status === "partial_failure" && settled.length === exports.length)) break;
}

await mkdir(FOLDER, { recursive: true });
const list = JSON.parse(await readFile(`${FOLDER}/list.json`, "utf8").catch(() => "{}"));
await copyFile(file, `${FOLDER}/intro-en-IN.mp4`);
list["en-IN"] = "/video/intro-en-IN.mp4";
for (const item of exports) {
  if (item.status !== "completed" || !item.download_url) {
    console.error(`${item.target_language} didn't work.`);
    continue;
  }
  const code = item.target_language === "or-IN" ? "od-IN" : item.target_language; // our app writes Odia as od-IN
  const video = await fetch(item.download_url);
  if (!video.ok) {
    console.error(`${item.target_language} couldn't be downloaded: ${video.status}`);
    continue;
  }
  await writeFile(`${FOLDER}/intro-${code}.mp4`, Buffer.from(await video.arrayBuffer()));
  list[code] = `/video/intro-${code}.mp4`;
  console.log(`Saved ${FOLDER}/intro-${code}.mp4`);
}
await writeFile(`${FOLDER}/list.json`, `${JSON.stringify(list, null, 2)}\n`);
console.log("Done. Open the home page and change the language.");
