// One small helper that every route uses to talk to Sarvam. The key stays on the server.

export function hasKey() {
  return Boolean(process.env.SARVAM_API_KEY);
}

export async function sarvam(path: string, body: object | FormData, seconds = 30) {
  const isForm = body instanceof FormData;
  const response = await fetch(`https://api.sarvam.ai${path}`, {
    method: "POST",
    headers: {
      "api-subscription-key": process.env.SARVAM_API_KEY ?? "",
      ...(isForm ? {} : { "Content-Type": "application/json" }),
    },
    body: isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(seconds * 1000),
  });
  if (!response.ok) {
    throw new Error(`Sarvam ${path} answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return response.json();
}

// Reads the JSON object out of a chat answer, even if there is text around it.
export function readJson(data: { choices?: { message?: { content?: string } }[] }) {
  const text = data?.choices?.[0]?.message?.content ?? "";
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
}

export async function sarvamGet(path: string) {
  const response = await fetch(`https://api.sarvam.ai${path}`, {
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY ?? "" },
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Sarvam ${path} answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return response.json();
}
