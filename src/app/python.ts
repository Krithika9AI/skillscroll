// Runs Python inside the browser with Pyodide, so nobody has to install anything.
// It runs in a worker, away from the page. If a loop never ends, we can stop it.

const PYODIDE = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";

const WORKER = `
import { loadPyodide } from "${PYODIDE}pyodide.mjs";
let lines = [];
const ready = loadPyodide({ indexURL: "${PYODIDE}" }).then((python) => {
  const keep = (text) => { if (lines.length < 400) lines.push(text); };
  python.setStdout({ batched: keep });
  python.setStderr({ batched: keep });
  postMessage({ ready: true });
  return python;
}).catch((problem) => postMessage({ failed: String(problem) }));
onmessage = async ({ data }) => {
  const python = await ready;
  if (!python) return;
  lines = [];
  const space = python.globals.get("dict")();
  space.set("__name__", "__main__");
  try {
    await python.runPythonAsync(data.code, { globals: space });
    postMessage({ id: data.id, output: lines.join("\\n"), error: "" });
  } catch (problem) {
    postMessage({ id: data.id, output: lines.join("\\n"), error: String(problem.message || problem) });
  }
  space.destroy();
};
`;

export type Result = { output: string; error: string };

const SECONDS = 8;
let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let count = 0;

function start() {
  if (worker && ready) return ready;
  const address = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
  const fresh = new Worker(address, { type: "module" });
  worker = fresh;
  ready = new Promise<void>((done, fail) => {
    const giveUp = (problem: string) => {
      stop();
      fail(new Error(problem));
    };
    const timer = setTimeout(() => giveUp("Python took too long to load"), 90000);
    fresh.addEventListener("message", ({ data }) => {
      if (data.ready) {
        clearTimeout(timer);
        done();
      }
      if (data.failed) giveUp(data.failed);
    });
    fresh.addEventListener("error", (event) => giveUp(event.message || "Python didn't load"));
  });
  return ready;
}

function stop() {
  worker?.terminate();
  worker = null;
  ready = null;
}

// Python is about 5 MB, so load it before someone presses Run.
export function warmUp() {
  start().catch((problem) => console.error(problem));
}

// The long Python error, cut down to the line and the reason.
function shortError(text: string) {
  const lines = text.trim().split("\n");
  const places = [...text.matchAll(/File "<exec>", line (\d+)/g)];
  const line = places.at(-1)?.[1];
  return `${line ? `Line ${line}. ` : ""}${lines.at(-1)}`;
}

let turn: Promise<unknown> = Promise.resolve();

export function runPython(code: string): Promise<Result> {
  const answer = turn.then(async () => {
    await start();
    const id = ++count;
    const mine = worker!;
    return new Promise<Result>((done) => {
      const finish = (result: Result) => {
        clearTimeout(timer);
        mine.removeEventListener("message", hear);
        done(result);
      };
      const hear = ({ data }: MessageEvent) => {
        if (data.id === id)
          finish({ output: data.output, error: data.error ? shortError(data.error) : "" });
      };
      const timer = setTimeout(() => {
        stop();
        finish({ output: "", error: `Stopped after ${SECONDS} seconds. Is there a loop that never ends?` });
      }, SECONDS * 1000);
      mine.addEventListener("message", hear);
      mine.postMessage({ id, code });
    });
  });
  turn = answer.catch(() => {});
  return answer;
}

const tidy = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();

export const sameOutput = (one: string, two: string) => tidy(one) === tidy(two);
