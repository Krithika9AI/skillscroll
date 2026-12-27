// Every language SkillScroll speaks. The page and the API routes all read this list.

export type Language = {
  id: string;
  label: string; // the language's name in its own script
  code: string; // the code Sarvam uses
  voice: string; // Bulbul v4 Flash voice
  prompt: string; // how we ask Sarvam 105B to write
  script: RegExp | null; // letters we expect to see in the answer
};

export const LANGUAGES: Language[] = [
  {
    id: "English",
    label: "English",
    code: "en-IN",
    voice: "aparna_en_edtech",
    prompt: "simple English",
    script: null,
  },
  {
    id: "Tamil",
    label: "தமிழ்",
    code: "ta-IN",
    voice: "gokul_ta_narration",
    prompt: "simple, everyday spoken-style Tamil, in Tamil script",
    script: /\p{Script=Tamil}/u,
  },
  {
    id: "Hindi",
    label: "हिन्दी",
    code: "hi-IN",
    voice: "ritu_hi_edtech",
    prompt: "simple, everyday Hindi, in Devanagari script",
    script: /\p{Script=Devanagari}/u,
  },
  {
    id: "Telugu",
    label: "తెలుగు",
    code: "te-IN",
    voice: "kavitha_te_narration",
    prompt: "simple, everyday Telugu, in Telugu script",
    script: /\p{Script=Telugu}/u,
  },
  {
    id: "Kannada",
    label: "ಕನ್ನಡ",
    code: "kn-IN",
    voice: "suchitra_kn_narration",
    prompt: "simple, everyday Kannada, in Kannada script",
    script: /\p{Script=Kannada}/u,
  },
  {
    id: "Malayalam",
    label: "മലയാളം",
    code: "ml-IN",
    voice: "sreejith_ml_customer",
    prompt: "simple, everyday Malayalam, in Malayalam script",
    script: /\p{Script=Malayalam}/u,
  },
  {
    id: "Marathi",
    label: "मराठी",
    code: "mr-IN",
    voice: "neha_mr_narration",
    prompt: "simple, everyday Marathi, in Devanagari script",
    script: /\p{Script=Devanagari}/u,
  },
  {
    id: "Bengali",
    label: "বাংলা",
    code: "bn-IN",
    voice: "roopa_bn_conversational",
    prompt: "simple, everyday Bengali, in Bengali script",
    script: /\p{Script=Bengali}/u,
  },
  {
    id: "Gujarati",
    label: "ગુજરાતી",
    code: "gu-IN",
    voice: "pooja_gu_conversational",
    prompt: "simple, everyday Gujarati, in Gujarati script",
    script: /\p{Script=Gujarati}/u,
  },
  {
    id: "Punjabi",
    label: "ਪੰਜਾਬੀ",
    code: "pa-IN",
    voice: "harpreet_pa_narration",
    prompt: "simple, everyday Punjabi, in Gurmukhi script",
    script: /\p{Script=Gurmukhi}/u,
  },
  {
    id: "Odia",
    label: "ଓଡ଼ିଆ",
    code: "od-IN",
    voice: "ipsita_or_customer",
    prompt: "simple, everyday Odia, in Odia script",
    script: /\p{Script=Oriya}/u,
  },
  {
    id: "Tanglish",
    label: "Tanglish",
    code: "ta-IN",
    voice: "gokul_ta_narration",
    prompt: "Tanglish: casual Tamil written in English letters, mixed with common English words",
    script: null,
  },
];

export function findLanguage(id: unknown) {
  return LANGUAGES.find((language) => language.id === id);
}
