// Document AI reads a photo or PDF of someone's notes, printed or handwritten.
// POST starts the job. GET ?job=... says whether it is done, and gives back the text.

import { hasKey, sarvam, sarvamGet } from "../sarvam";

export const maxDuration = 60;

const MAX_BYTES = 4_000_000;
const TYPES: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

type Block = { text?: string; reading_order?: number };
type Results = { documents?: { pages?: { page_num?: number; blocks?: Block[] }[] }[] };

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.size || file.size > MAX_BYTES || !Object.hasOwn(TYPES, file.type)) {
    return Response.json({ error: "Please send a JPG, PNG or PDF under 4 MB." }, { status: 400 });
  }
  if (!hasKey()) return Response.json({ error: "The Sarvam key is missing." }, { status: 500 });

  const body = new FormData();
  body.append("file", new File([await file.arrayBuffer()], `notes.${TYPES[file.type]}`, { type: file.type }));
  body.append("content_type", "mixed");
  body.append("output_format", "md");
  if (form?.get("language") === "English") body.append("language", "en-IN");
  try {
    const job = await sarvam("/doc-ai/v1/job/parse", body, 45);
    return Response.json({ job: job.job_id });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "Document AI couldn't open that file." }, { status: 502 });
  }
}

export async function GET(request: Request) {
  const job = new URL(request.url).searchParams.get("job") ?? "";
  if (!/^[\w-]{8,80}$/.test(job)) return Response.json({ error: "Unknown job." }, { status: 400 });
  try {
    const { status } = await sarvamGet(`/doc-ai/v1/job/${job}/status`);
    const state = String(status).toLowerCase();
    if (state === "failed" || state === "rejected") return Response.json({ state: "failed" });
    if (state !== "completed" && state !== "partially_completed") return Response.json({ state: "reading" });

    const results: Results = await sarvamGet(`/doc-ai/v1/job/${job}/results`);
    const text = (results.documents ?? [])
      .flatMap((document) => document.pages ?? [])
      .sort((a, b) => (a.page_num ?? 0) - (b.page_num ?? 0))
      .flatMap((page) => (page.blocks ?? []).sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0)))
      .map((block) =>
        (block.text ?? "")
          .replace(/<[^>]+>/g, " ")
          .replace(/[ \t]+/g, " ")
          .trim(),
      )
      .filter(Boolean)
      .join("\n")
      .slice(0, 8000);
    return Response.json({ state: "done", text });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "Document AI didn't answer." }, { status: 502 });
  }
}
