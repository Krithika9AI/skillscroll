# SkillScroll

SkillScroll turns scrolling into short, practical learning cards. Pick a skill, scroll through bite-sized cards, switch languages or reading levels, and listen to cards read aloud.

## Sarvam AI Products Used
- **Sarvam 105B** (`/api/generate`, `/api/retell`): generates short learning cards and retells them across reading levels (kid, student, adult) and languages (English, Tamil, Hindi, Tanglish) while preserving numbers and facts.
- **Bulbul (`bulbul:v4-flash`)** (`/api/tts`): reads learning cards aloud with text-to-speech in English, Tamil, and Hindi.

## Setup
1. Run `npm install`
2. Create `.env.local` in the project root with `SARVAM_API_KEY=your_sarvam_api_key_here`
3. Run `npm run dev`
4. Open `http://localhost:3000`, pick a skill, and start scrolling.
