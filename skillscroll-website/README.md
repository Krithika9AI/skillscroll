# SkillScroll

Scroll something worth knowing. SkillScroll turns scrolling into short learning cards: type or say any skill, scroll, and listen, in 11 languages plus Tanglish. Built by team ScrollToSkill for the Sarvam Year-End Hackathon.

## Sarvam products used

| Product | What it does here | Where |
| --- | --- | --- |
| **Sarvam 105B** | Writes the learning cards, and retells them for another language or age | `src/app/api/generate`, `src/app/api/retell` |
| **Sarvam Prism** | Blocks unsafe topics, scores how useful each card is, drops weak ones and orders the rest from easy to hard | `src/app/api/generate` |
| **Bulbul v4 Flash** | Reads cards aloud, with a voice made for each language | `src/app/api/tts` |
| **Saaras v4** | Lets people say the skill they want in any Indian language | `src/app/api/listen` |
| **Mayura** | Translates a card when the 105B retelling changes a number or uses the wrong script | `src/app/api/retell` |

## Languages

English, Tamil, Hindi, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, and Tanglish.

## Keeping facts right

- Wow facts come from a saved list in `src/app/facts.ts`, not from live generation. Many include a link to their source.
- After every retelling, the app compares the numbers and checks the script. If something changed, Mayura tries. If that also fails, the original card is shown.

## Setup

1. Run `npm install`
2. Create `.env.local` in the project root with `SARVAM_API_KEY=your_sarvam_api_key_here`
3. Run `npm run dev`
4. Open `http://localhost:3000`
