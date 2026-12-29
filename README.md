# SkillScroll

From your syllabus to today. College teaches the basics, but new ideas arrive every week. Say what you study and what you want to build, and SkillScroll finds what's new and teaches you the part in between, in 11 languages plus Tanglish.

Built by team ScrollToSkill for the Sarvam Year-End Hackathon.

## How it works

1. **Say it.** Type or speak something like "I study AI, and I want to build robots".
2. **See your path.** It has three parts: start from zero, what college teaches, and what's new today. Skip anything you already know.
3. **Read and practise side by side.** Short cards on the left, a place to write real Python on the right. First you run it, then you finish it, then you write it yourself.
4. **Say it back.** Explain the idea out loud in any language. If you can teach it, you know it.
5. **Get unstuck.** Wrong answer or broken code? A second teacher gives a small hint, not the answer.
6. **See what's really new.** Each topic shows the newest research papers from arXiv, each explained in one plain sentence.
7. **Watch it light up.** Your path is a neural network, and every idea you learn lights up more of it.

You can also turn a photo of your notes or syllabus into cards, or tap "Just curious" for facts and how-tos.

## Sarvam products used

| Product | What it does here | Where |
| --- | --- | --- |
| **Sarvam 105B** | Plans the path, writes the cards and the exercises, explains new papers, retells cards for another language or age, and translates the website | `src/app/api/path`, `generate`, `practice`, `now`, `retell`, `words` |
| **Sarvam Prism** | Blocks unsafe topics, scores how useful each card is, orders them from easy to hard, and checks every quiz answer before anyone sees the question | `src/app/api/safety.ts`, `generate` |
| **Bulbul v4 Flash** | Reads cards aloud, with a voice made for each language | `src/app/api/tts` |
| **Saaras v4** | Lets people say what they want to learn in any Indian language | `src/app/api/listen` |
| **Document AI** | Reads a photo or PDF of notes, printed or handwritten | `src/app/api/notes` |
| **Token Factory (Gemma 4)** | The second teacher: explains a card again, and gives hints on your code | `src/app/api/simpler`, `coach` |
| **Dictate** | "Say it back": people explain an idea out loud, and it becomes clean writing with the right technical words | `src/app/api/dictate` |
| **Voice Agents** | A tutor you can talk to about the idea you are learning | `src/app/Tutor.tsx`, `src/app/api/agent` |
| **Content Studio** | Dubs our intro video into other languages in the speaker's own voice | `scripts/dub.mjs` |
| **Mayura** | Steps in when a translation changes a number or uses the wrong script | `src/app/api/retell`, `words` |

## Languages

English, Tamil, Hindi, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, and Tanglish. Topic covers change language too.

## Keeping facts right

- New research comes from arXiv, with a link to every paper. Sarvam only explains what the paper's summary says.
- Wow facts come from a saved list in `src/app/facts.ts`, not from live generation. Many include a link to their source.
- After every retelling, the app compares the numbers and checks the script. If something changed, Mayura tries. If that also fails, the original card is shown.

## Practice that works

- Python runs inside the browser with [Pyodide](https://pyodide.org), so there is nothing to install. A loop that never ends is stopped after 8 seconds.
- The first seven ideas have 21 exercises that we wrote and tested.
- For other ideas, Sarvam 105B writes the exercises. The browser runs every answer first, and leaves out any exercise whose code doesn't work.

## The design

All the pictures are made of dots, drawn for this project. The covers are in `public/art`, and the patterns on new topics are worked out in `src/app/scenes.ts`.

## Setup

1. Run `npm install`
2. Create `.env.local` in the project root with `SARVAM_API_KEY=your_sarvam_api_key_here`
   - The voice tutor also needs `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID` and `SARVAM_AGENT_ID`. Without them, the tutor button stays hidden.
3. Run `npm run dev`
4. Open `http://localhost:3000`

To dub the intro video: `node --env-file=.env.local scripts/dub.mjs intro.mp4 ta-IN hi-IN`. It shows the price first, and starts when you add `--yes`.

Thank you to arXiv for use of its open access interoperability.
