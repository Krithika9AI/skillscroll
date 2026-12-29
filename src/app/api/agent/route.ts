// Starts a call with our tutor, built with Sarvam Voice Agents.
// The browser asks here for a one-time address. The key and the agent's details stay on the server.

import { hasKey } from "../sarvam";

export const maxDuration = 20;

const HOUR = 60 * 60 * 1000;
const CALLS = 6; // calls that one person can start in an hour
const calls = new Map<string, number[]>();

const setup = () => ({
  org: process.env.SARVAM_ORG_ID,
  workspace: process.env.SARVAM_WORKSPACE_ID,
  app: process.env.SARVAM_AGENT_ID,
});

// Without "call" in the address, this only says whether the tutor is set up.
export async function GET(request: Request) {
  const { org, workspace, app } = setup();
  const ready = Boolean(hasKey() && org && workspace && app);
  if (!new URL(request.url).searchParams.has("call")) return Response.json({ ready });
  if (!ready) return Response.json({ error: "The tutor isn't set up." }, { status: 503 });

  const who = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "someone";
  const recent = (calls.get(who) ?? []).filter((time) => Date.now() - time < HOUR);
  if (recent.length >= CALLS) {
    return Response.json({ error: "Too many calls. Try again later." }, { status: 429 });
  }
  if (calls.size > 5000) calls.clear();
  calls.set(who, [...recent, Date.now()]);

  const place = [org, workspace, app].map((part) => encodeURIComponent(part!));
  const address = `https://apps.sarvam.ai/api/app-runtime/orgs/${place[0]}/workspaces/${place[1]}/apps/${place[2]}/url?interaction_type=call`;
  try {
    const response = await fetch(address, {
      headers: { "X-API-Key": process.env.SARVAM_AGENT_KEY ?? process.env.SARVAM_API_KEY ?? "" },
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`Voice Agents answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
      return Response.json({ error: "The tutor couldn't be reached." }, { status: 502 });
    }
    return Response.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "The tutor couldn't be reached." }, { status: 502 });
  }
}
