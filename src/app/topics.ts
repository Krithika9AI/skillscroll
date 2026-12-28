// The topics on the shelf. Each one is a path of ideas, from zero to what is happening now.

import { LOOKS, spareLook, type Look } from "./themes";

export type Part = "basics" | "college" | "today";
export type Idea = { title: string; line: string; part: Part };

export const PARTS: { id: Part; title: string }[] = [
  { id: "basics", title: "Start from zero" },
  { id: "college", title: "What college teaches" },
  { id: "today", title: "What's new today" },
];

export type Topic = {
  id: string;
  title: string;
  field: string;
  lead: string;
  body: string;
  ideas: Idea[];
  search: string[]; // words used to find new research papers
  look: Look;
  art?: string; // a picture in public/art. Without one, the cover gets a dot pattern.
  names?: Record<string, string>; // the cover title in other languages
};

const basics = (title: string, line: string): Idea => ({ title, line, part: "basics" });
const college = (title: string, line: string): Idea => ({ title, line, part: "college" });
const today = (title: string, line: string): Idea => ({ title, line, part: "today" });

// Every AI topic starts here, even if someone has never written code.
const ZERO = [
  basics("Storing things in Python", "Give a value a name, and use it again."),
  basics("Loops and functions", "Do something many times without writing it many times."),
  basics("Tables of numbers", "Pictures, sound and words are all tables inside a computer."),
  basics("Learning from examples", "What a model is, and how to tell if it is any good."),
];
const NETWORKS = college("Neural networks", "Small sums, joined into layers.");
const BACKPROP = college("Backpropagation", "How a network learns from its mistakes.");
const CONV = college("Convolutional networks", "How an image becomes something a network can use.");
const TRANSFORMERS = today("Transformers", "How a model decides what to pay attention to.");

export const FOUNDATION = [...ZERO, NETWORKS, BACKPROP, CONV];

export const TOPICS: Topic[] = [
  {
    id: "robot",
    title: "Robots that learn by watching",
    field: "Robotics",
    lead: "Nobody writes the movements by hand. People do the task, and the robot learns to copy them.",
    body: "One model takes what the camera sees and what you say, then decides the next few moves.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      CONV,
      today("Why copying drifts", "A tiny mistake leads somewhere the robot has never seen."),
      TRANSFORMERS,
      today("Moves in chunks", "Plan the next second, not only the next instant."),
      today("Robots that read", "One model for pictures, words and movement."),
    ],
    search: ["imitation learning", "robot"],
    look: LOOKS.robot,
    art: "robot",
    names: {
      Tamil: "பார்த்துக் கற்கும் ரோபோக்கள்",
      Hindi: "देखकर सीखने वाले रोबोट",
      Telugu: "చూసి నేర్చుకునే రోబోలు",
      Kannada: "ನೋಡಿ ಕಲಿಯುವ ರೋಬೋಟ್‌ಗಳು",
      Malayalam: "കണ്ടു പഠിക്കുന്ന റോബോട്ടുകൾ",
      Marathi: "बघून शिकणारे रोबोट",
      Bengali: "দেখে শেখে যে রোবট",
      Gujarati: "જોઈને શીખતા રોબોટ",
      Punjabi: "ਵੇਖ ਕੇ ਸਿੱਖਣ ਵਾਲੇ ਰੋਬੋਟ",
      Odia: "ଦେଖି ଶିଖୁଥିବା ରୋବଟ୍",
      Tanglish: "Paathu kathukkura robots",
    },
  },
  {
    id: "space",
    title: "Satellites that choose",
    field: "Space",
    lead: "A satellite can take more pictures than it can send home. So the camera has to choose.",
    body: "A small model on board looks at each picture and decides whether it is worth sending to Earth.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      CONV,
      today("Colours we can't see", "Why satellites also photograph infrared light."),
      today("Is it only clouds?", "The first and simplest thing to throw away."),
      today("Spotting what changed", "Compare today with the last time it passed."),
      today("Fitting a model on board", "Make it small enough for a satellite's computer."),
      today("Choosing what to send", "Rank the pictures when time is short."),
    ],
    search: ["satellite", "onboard"],
    look: LOOKS.space,
    art: "space",
    names: {
      Tamil: "தேர்ந்தெடுக்கும் செயற்கைக்கோள்கள்",
      Hindi: "खुद चुनने वाले उपग्रह",
      Telugu: "ఎంచుకునే ఉపగ్రహాలు",
      Kannada: "ಆಯ್ಕೆ ಮಾಡುವ ಉಪಗ್ರಹಗಳು",
      Malayalam: "തിരഞ്ഞെടുക്കുന്ന ഉപഗ്രഹങ്ങൾ",
      Marathi: "स्वतः निवडणारे उपग्रह",
      Bengali: "বেছে নেয় যে উপগ্রহ",
      Gujarati: "જાતે પસંદ કરતા ઉપગ્રહ",
      Punjabi: "ਆਪ ਚੁਣਨ ਵਾਲੇ ਉਪਗ੍ਰਹਿ",
      Odia: "ନିଜେ ବାଛୁଥିବା ଉପଗ୍ରହ",
      Tanglish: "Choose pannra satellites",
    },
  },
  {
    id: "health",
    title: "A second look at every scan",
    field: "Health",
    lead: "A useful model does more than give an answer. It shows the doctor which part of the scan it looked at.",
    body: "Learn how a model reads an image, how to check where it looked, and why a doctor still decides.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      CONV,
      today("Drawing the outline", "Mark every pixel that belongs to one part of the scan."),
      today("Showing where it looked", "Turn a decision into a map you can check."),
      today("Pictures and words together", "Connect what is in the image to a sentence about it."),
    ],
    search: ["medical imaging", "explainable"],
    look: LOOKS.health,
    art: "health",
    names: {
      Tamil: "ஒவ்வொரு ஸ்கேனுக்கும் இரண்டாவது பார்வை",
      Hindi: "हर स्कैन पर दूसरी नज़र",
      Telugu: "ప్రతి స్కాన్‌పై రెండో చూపు",
      Kannada: "ಪ್ರತಿ ಸ್ಕ್ಯಾನ್‌ಗೂ ಎರಡನೇ ನೋಟ",
      Malayalam: "ഓരോ സ്കാനിനും രണ്ടാമതൊരു നോട്ടം",
      Marathi: "प्रत्येक स्कॅनवर दुसरी नजर",
      Bengali: "প্রতিটি স্ক্যানে দ্বিতীয় নজর",
      Gujarati: "દરેક સ્કેન પર બીજી નજર",
      Punjabi: "ਹਰ ਸਕੈਨ 'ਤੇ ਦੂਜੀ ਨਜ਼ਰ",
      Odia: "ପ୍ରତି ସ୍କାନ୍‌ରେ ଦ୍ୱିତୀୟ ନଜର",
      Tanglish: "Ella scan-kum oru second look",
    },
  },
  {
    id: "phone",
    title: "Big models, small phones",
    field: "Language",
    lead: "Language models are being squeezed until they fit on a phone and work without the internet.",
    body: "Learn what gets thrown away, what has to stay, and how a small model learns from a big one.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      TRANSFORMERS,
      today("Fewer bits per number", "Store each number roughly and save most of the space."),
      today("A big teacher, a small student", "Train a small model to answer like a large one."),
    ],
    search: ["on-device", "language model"],
    look: LOOKS.phone,
    art: "phone",
    names: {
      Tamil: "பெரிய மாடல், சிறிய போன்",
      Hindi: "बड़े मॉडल, छोटे फ़ोन",
      Telugu: "పెద్ద మోడల్స్, చిన్న ఫోన్లు",
      Kannada: "ದೊಡ್ಡ ಮಾಡೆಲ್, ಚಿಕ್ಕ ಫೋನ್",
      Malayalam: "വലിയ മോഡൽ, ചെറിയ ഫോൺ",
      Marathi: "मोठे मॉडेल, छोटे फोन",
      Bengali: "বড় মডেল, ছোট ফোন",
      Gujarati: "મોટા મોડેલ, નાના ફોન",
      Punjabi: "ਵੱਡੇ ਮਾਡਲ, ਛੋਟੇ ਫ਼ੋਨ",
      Odia: "ବଡ଼ ମଡେଲ୍, ଛୋଟ ଫୋନ୍",
      Tanglish: "Periya model, chinna phone",
    },
  },
  {
    id: "screen",
    title: "AI that uses your screen",
    field: "Agents",
    lead: "Some models no longer only talk. They look at a screen, click, type and finish a small job.",
    body: "Learn how a model picks its next action, checks what happened, and knows when to stop and ask you.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      TRANSFORMERS,
      today("Calling a tool", "How a model asks a program to do something."),
      today("Reading the screen", "Turn a screenshot into buttons and boxes."),
      today("Try, check, try again", "The loop inside every agent."),
      today("When to ask a person", "Some clicks can't be undone."),
    ],
    search: ["GUI agent"],
    look: LOOKS.screen,
    art: "screen",
    names: {
      Tamil: "உங்கள் திரையைப் பயன்படுத்தும் AI",
      Hindi: "आपकी स्क्रीन चलाने वाला AI",
      Telugu: "మీ స్క్రీన్‌ను వాడే AI",
      Kannada: "ನಿಮ್ಮ ಸ್ಕ್ರೀನ್ ಬಳಸುವ AI",
      Malayalam: "നിങ്ങളുടെ സ്ക്രീൻ ഉപയോഗിക്കുന്ന AI",
      Marathi: "तुमची स्क्रीन वापरणारा AI",
      Bengali: "আপনার স্ক্রিন চালায় যে AI",
      Gujarati: "તમારી સ્ક્રીન વાપરતું AI",
      Punjabi: "ਤੁਹਾਡੀ ਸਕ੍ਰੀਨ ਵਰਤਣ ਵਾਲਾ AI",
      Odia: "ଆପଣଙ୍କ ସ୍କ୍ରିନ୍ ବ୍ୟବହାର କରୁଥିବା AI",
      Tanglish: "Unga screen-a use pannra AI",
    },
  },
  {
    id: "world",
    title: "What happens next?",
    field: "World models",
    lead: "Before you throw a ball, you can picture where it will land. Some models are learning to do that too.",
    body: "Learn how a model imagines the next moment, and how it can practise inside its own imagination.",
    ideas: [
      ...ZERO,
      NETWORKS,
      BACKPROP,
      CONV,
      today("A picture in a few numbers", "Keep what matters and drop the rest."),
      today("Guessing the next moment", "What will this look like in one second?"),
      today("Practising in imagination", "Try a thousand moves without moving."),
      today("When the guess goes wrong", "Small errors grow the further you look ahead."),
    ],
    search: ["world model"],
    look: LOOKS.world,
    art: "world",
    names: {
      Tamil: "அடுத்து என்ன நடக்கும்?",
      Hindi: "आगे क्या होगा?",
      Telugu: "తర్వాత ఏమవుతుంది?",
      Kannada: "ಮುಂದೇನಾಗುತ್ತದೆ?",
      Malayalam: "അടുത്തത് എന്ത്?",
      Marathi: "पुढे काय होईल?",
      Bengali: "এরপর কী হবে?",
      Gujarati: "હવે શું થશે?",
      Punjabi: "ਅੱਗੇ ਕੀ ਹੋਵੇਗਾ?",
      Odia: "ଏହାପରେ କ'ଣ ହେବ?",
      Tanglish: "Next enna nadakkum?",
    },
  },
];

// Asks Sarvam to plan a path for whatever someone typed or said.
export async function planTopic(wish: string): Promise<Topic | "blocked"> {
  const response = await fetch("/api/path", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wish }),
  });
  if (!response.ok) throw new Error(`/api/path answered ${response.status}`);
  const data = await response.json();
  if (data.blocked) return "blocked";
  return { ...data.topic, id: `my-${wish.toLowerCase()}`, look: spareLook(wish) };
}

export function loadMyTopics(): Topic[] {
  const saved = JSON.parse(localStorage.getItem("skillscroll-topics") ?? "[]");
  if (!Array.isArray(saved)) return [];
  return saved.filter((topic) => topic?.id && topic.title && topic.look && topic.ideas?.[0]?.part);
}
