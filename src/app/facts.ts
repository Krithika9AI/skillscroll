// Cards for "Surprise me", "Wow facts" and "How to".
// These come from this saved list, so the app never makes up a fact on the spot.
// Sarvam only retells them in another language or for another age.
//
// checked: where the fact was confirmed. If it is missing, check it yourself first.

export type FunCard = {
  title: string;
  body: string;
  example: string;
  why?: string;
  checked?: string;
};

export const FACTS: FunCard[] = [
  {
    title: "On Venus, one spin takes longer than a year",
    body: "Venus needs about 243 Earth days to spin around once. It needs only about 225 Earth days to go around the Sun.",
    example: "",
    why: "Venus spins very slowly, and it spins backwards compared to Earth. It is also closer to the Sun than we are, so its trip around the Sun is short.",
    checked: "https://science.nasa.gov/venus/venus-facts/",
  },
  {
    title: "The hottest planet is not the closest to the Sun",
    body: "Mercury is closest to the Sun, but Venus is the hottest planet. It is hot enough there to melt lead.",
    example: "",
    why: "Venus has a very thick layer of air that traps heat, like a blanket that never comes off.",
    checked: "https://spaceplace.nasa.gov/all-about-venus/",
  },
  {
    title: "Saturn is lighter than water for its size",
    body: "Saturn is the only planet in our solar system that is less dense than water. In a giant bathtub, the idea goes, it would float.",
    example: "",
    why: "Saturn is made mostly of hydrogen and helium, which are very light gases.",
    checked: "https://science.nasa.gov/saturn/facts",
  },
  {
    title: "Over 1,300 Earths could fit inside Jupiter",
    body: "Jupiter is the biggest planet in our solar system. By volume, it has room for more than 1,300 Earths.",
    example: "",
    why: "Jupiter is about 11 times as wide as Earth. Volume grows in three directions, so 11 times wider means over a thousand times more room.",
    checked: "https://www.skyatnightmagazine.com/space-science/jupiter-fit-other-planets-inside",
  },
  {
    title: "India was first to land near the Moon's south pole",
    body: "Chandrayaan-3 landed there on 23 August 2023. India became the 4th country to land softly on the Moon.",
    example: "",
    why: "Scientists care about this area because deep, dark craters there can hold ice. Ice could one day give water to astronauts.",
    checked: "https://www.space.com/india-chandrayaan-3-moon-landing-success",
  },
  {
    title: "Footprints on the Moon don't blow away",
    body: "The footprints left by the Apollo astronauts can stay for a very, very long time.",
    example: "",
    why: "The Moon has no wind and no rain to wipe them out. Only tiny space rocks and dust slowly wear them down.",
    checked: "https://www.space.com/14740-footprints-moon.html",
  },
  {
    title: "Lightning is hotter than the Sun's surface",
    body: "Lightning can heat the air around it to about 5 times the temperature of the Sun's surface.",
    example: "",
    why: "A huge amount of electricity squeezes through a thin path of air in a tiny moment. The air heats up and expands so fast that we hear it as thunder.",
    checked: "https://www.weather.gov/safety/lightning-temperature",
  },
  {
    title: "An octopus has three hearts",
    body: "One heart sends blood around the body. The other two push blood through the gills. The blood is blue!",
    example: "",
    why: "Octopus blood carries oxygen using copper, which makes it look blue. Our blood uses iron, which makes it red.",
    checked: "https://www.livescience.com/how-many-hearts-does-an-octopus-have",
  },
  {
    title: "Sharks are older than trees",
    body: "The shark family goes back more than 400 million years. The first trees came about 385 million years ago.",
    example: "",
    why: "Life was busy in the sea long before tall plants grew on land. Those first sharks looked different from the sharks we know today.",
    checked: "https://www.discoverwildlife.com/prehistoric-life/are-sharks-older-than-trees",
  },
  {
    title: "Butterflies taste with their feet",
    body: "When a butterfly lands on a leaf, its feet can tell what the plant tastes like.",
    example: "",
    why: "It helps a mother butterfly find the right plant for her eggs, so the baby caterpillars have food they can eat.",
    checked: "https://carleton.ca/biology/cu-faq/do-butterflies-really-taste-through-their-feet/",
  },
  {
    title: "Babies have more bones than adults",
    body: "A baby is born with around 300 bones. Most adults have 206.",
    example: "",
    why: "The bones don't disappear. Many small ones slowly join together to make bigger bones as we grow.",
    checked: "https://health.clevelandclinic.org/how-many-bones-does-a-baby-have",
  },
  {
    title: "Sunlight is about 8 minutes old",
    body: "The light touching your face left the Sun about 8 minutes ago.",
    example: "",
    why: "The Sun is about 150 million kilometres away. Even light, the fastest thing we know, needs time to travel that far.",
  },
  {
    title: "A banana is a berry, but a strawberry isn't",
    body: "To a plant scientist, a banana counts as a berry. A strawberry does not!",
    example: "",
    why: "A true berry grows from one flower with one ovary, and its seeds sit inside. A strawberry grows from many tiny parts, and it wears them on the outside.",
  },
  {
    title: "Space is silent",
    body: "If something exploded in space, you would see it but you wouldn't hear it.",
    example: "",
    why: "Sound needs something to travel through, like air or water. Space is almost completely empty.",
  },
  {
    title: "Ice floats because water grows when it freezes",
    body: "Most things shrink when they get cold. Water does the opposite when it turns into ice.",
    example: "",
    why: "In ice, water's tiny parts lock into a pattern with gaps in it. The same water takes up more room, so ice is lighter for its size and floats.",
  },
];

export const HOW_TOS: FunCard[] = [
  {
    title: "Unstick a zip with a pencil",
    body: "1. Rub the pencil tip on the teeth, on both sides.\n2. Move the zip up and down gently.\n3. Still stuck? Rub a little more and try again.",
    example: "",
  },
  {
    title: "Know how many days a month has, using your fist",
    body: "1. Make a fist and look at your knuckles.\n2. Say January on the first knuckle, February in the gap, March on the next knuckle.\n3. After July on the last knuckle, start again on the first knuckle with August.",
    example: "Knuckle = 31 days. Gap = 30 days, or fewer for February.",
  },
  {
    title: "Do the 9 times table on your fingers",
    body: "1. Hold up all 10 fingers.\n2. For 9 x 4, fold down finger number 4 from the left.\n3. Count the fingers before it, then the fingers after it.",
    example: "3 fingers and 6 fingers, so 9 x 4 = 36",
  },
  {
    title: "Multiply by 11 in your head",
    body: "1. Take a number like 23.\n2. Add its two digits: 2 + 3 = 5.\n3. Put the 5 in the middle.",
    example: "23 x 11 = 253. If the sum is 10 or more, carry the 1 to the left.",
  },
  {
    title: "Find east and west with a stick",
    body: "1. On a sunny day, stand a stick in the ground and mark the tip of its shadow.\n2. Wait 20 minutes and mark the tip again.\n3. Draw a line from the first mark to the second.",
    example: "The first mark is roughly west. The second is roughly east.",
  },
  {
    title: "Remember someone's name",
    body: "1. Say the name back as soon as you hear it.\n2. Connect it to a picture in your mind.\n3. Use the name once more when you say bye.",
    example: "",
  },
  {
    title: "Study so it stays in your head",
    body: "1. Read one page, then close the book.\n2. Say or write everything you remember.\n3. Open the book and check only what you missed.\n4. Try again tomorrow.",
    example: "",
  },
  {
    title: "Open a tight jar",
    body: "1. Dry your hands and the lid.\n2. Put a wide rubber band around the lid.\n3. Hold the rubber band and twist.",
    example: "",
  },
  {
    title: "Dry wet shoes with newspaper",
    body: "1. Take out the insoles.\n2. Fill the shoes with crumpled newspaper.\n3. Change the paper when it feels wet.\n4. Leave them in a place with moving air.",
    example: "",
  },
  {
    title: "Remove sticky label marks",
    body: "1. Peel off as much of the label as you can.\n2. Rub a little cooking oil on the sticky part and wait 10 minutes.\n3. Wipe it off, then wash with soap.",
    example: "Good for glass and steel. Don't use it on cloth or paper.",
  },
  {
    title: "Make your phone louder without a speaker",
    body: "1. Play a song on your phone.\n2. Stand the phone in an empty, dry cup or bowl.\n3. Try different cups to find the best sound.",
    example: "",
  },
  {
    title: "Get more juice from a lemon",
    body: "1. Leave the lemon out of the fridge for a while.\n2. Press it with your palm and roll it on the table.\n3. Then cut and squeeze.",
    example: "",
  },
  {
    title: "Keep coriander fresh for longer",
    body: "1. Trim the ends of the stems.\n2. Stand the bunch in a glass with a little water, like flowers.\n3. Cover the leaves loosely and keep it in the fridge.",
    example: "",
  },
  {
    title: "Tie shoelaces that stay tied",
    body: "1. Tie your shoes as usual and look at the bow.\n2. If it points from toe to ankle, it is the weak knot.\n3. Next time, wrap the lace around the loop in the opposite direction.",
    example: "A strong bow lies flat, from side to side.",
  },
  {
    title: "Take a better photo with any phone",
    body: "1. Wipe the camera lens with a soft cloth.\n2. Turn so the light from a window falls on the person's face.\n3. Move closer instead of zooming.",
    example: "",
  },
];
