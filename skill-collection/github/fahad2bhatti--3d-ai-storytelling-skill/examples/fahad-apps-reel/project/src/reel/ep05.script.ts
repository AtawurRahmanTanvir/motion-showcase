/**
 * EP 05 · App Marketing & Downloads  (content only)
 *
 * Timing (start / frames) and voice amplitude (amp) are NOT here: they come from the same
 * voice pipeline you used for ep04 (voice/ep05/line_00.mp3 ...). This file only decides
 * WHAT is said, WHO says it, the camera shot, the card and the animation style.
 *
 * Framing rules (checked by scripts/framing-check.mjs, numbers measured from Reel.tsx):
 *  1. Cloudy speaks  -> shot "buddy", or "open" (two-shot, no card).
 *     In "medium" and "face" Cloudy's eyes/mouth sit at y>1570, i.e. under Instagram's caption,
 *     and in "wide" his mouth is only ~12px above it.
 *  2. Cards          -> only on Fahad's lines, shots medium / wide / face. Never "buddy".
 *  3. Fahad emote    -> shot "face" or "wide" only. In "medium" the bubble lands under the subtitle box.
 *  4. Cloudy emote   -> shot "buddy", or "open" without a card. In "medium" it lands under the card band.
 *  5. Subtitle text  -> 70 characters max, otherwise the fixed 170px box clips the 3rd line.
 */
export type Shot = "medium" | "wide" | "open" | "face" | "buddy";
export type Emote = "think" | "question" | "surprise" | "idea" | "happy";
export type MoveName = "push" | "pull" | "driftR" | "driftL" | "hold";
export type CardAnim = "rise" | "slide" | "pop" | "stamp";

export type ScriptLine = {
  speaker: "fahad" | "buddy";
  text: string;
  shot: Shot;
  move: MoveName;
  emote?: Emote | null;
  card?: { badge?: string; title: string; sub?: string; logos?: string[] };
  cardAnim?: CardAnim;
};

// Change these two when you decide the next episode's topic.
const NEXT = { num: 6, topic: "Analytics & Retention" };

export const EP05 = {
  num: 5,
  title: "App Marketing & Downloads",
  lines: [
    // 0 · hook: Cloudy asks in a two-shot that slowly pulls back
    {
      speaker: "buddy",
      text: "Fahad. Your app is live. So how will people find it?",
      shot: "open",
      move: "pull",
      emote: "question",
    },
    // 1 · the real problem; stamp card = the big idea of the episode
    {
      speaker: "fahad",
      text: "That is the real challenge. Building is only half the job.",
      shot: "medium",
      move: "driftR",
      card: {
        title: "Getting Downloads",
        sub: "Listing · Content · Reviews",
        logos: ["Googleplay", "Instagram", "Tiktok"],
      },
      cardAnim: "stamp",
    },
    // 2 · Cloudy close-up, thinking (eyes look up via the "think" gaze)
    { speaker: "buddy", text: "Okay. Where do I start?", shot: "buddy", move: "push", emote: "think" },
    // 3 · step 1: the Play Store listing
    {
      speaker: "fahad",
      text: "Start with your Play Store listing. It is your shop window.",
      shot: "medium",
      move: "driftL",
      card: {
        title: "Play Store Listing",
        sub: "Title · Screenshots · Description",
        logos: ["Googleplay", "Android"],
      },
      cardAnim: "slide",
    },
    // 4 · the "why": Fahad close, idea bubble (face shot keeps the bubble clear of the subtitle)
    {
      speaker: "fahad",
      text: "People decide in seconds. Clear screenshots beat long text.",
      shot: "face",
      move: "hold",
      emote: "idea",
    },
    // 5 · Cloudy close-up, drifts sideways
    { speaker: "buddy", text: "And after the listing?", shot: "buddy", move: "driftR", emote: "question" },
    // 6 · step 2: short videos; pop card grows from the left
    {
      speaker: "fahad",
      text: "Short videos. I post FitGenie demos on Instagram and TikTok.",
      shot: "medium",
      move: "driftR",
      card: {
        title: "Short Videos",
        sub: "Instagram · TikTok · Reels",
        logos: ["Instagram", "Tiktok"],
      },
      cardAnim: "pop",
    },
    // 7 · Cloudy challenges the idea
    { speaker: "buddy", text: "But why would anyone pick FitGenie?", shot: "buddy", move: "push", emote: "question" },
    // 8 · the differentiator
    {
      speaker: "fahad",
      text: "It scans Pakistani food, and it speaks Roman Urdu.",
      shot: "medium",
      move: "driftL",
      card: {
        title: "FitGenie",
        sub: "Desi Meal Scanner · Roman Urdu",
      },
      cardAnim: "stamp",
    },
    // 9 · the lesson behind it (no card, face shot, slow push)
    {
      speaker: "fahad",
      text: "A clear niche beats being a copy of everyone else.",
      shot: "face",
      move: "push",
    },
    // 10 · Cloudy, calm hold
    { speaker: "buddy", text: "What about reviews?", shot: "buddy", move: "hold" },
    // 11 · step 3: ratings
    {
      speaker: "fahad",
      text: "Ask happy users for a rating. Ratings build trust.",
      shot: "medium",
      move: "push",
      card: {
        title: "Ratings & Reviews",
        sub: "Trust brings downloads",
        logos: ["Googleplay"],
      },
      cardAnim: "rise",
    },
    // 12 · Cloudy gets it (happy stars, buddy close-up)
    { speaker: "buddy", text: "Okay... that is actually doable.", shot: "buddy", move: "push", emote: "happy" },
    // 13 · CTA
    {
      speaker: "fahad",
      text: "Search FitGenie on the Play Store and try it.",
      shot: "medium",
      move: "driftR",
      card: {
        title: "FitGenie",
        sub: "Search on Google Play",
        logos: ["Googleplay"],
      },
      cardAnim: "slide",
    },
    // 14 · teaser for the next episode, wide shot like ep04's ending
    {
      speaker: "fahad",
      text: `Next episode: ${NEXT.topic.toLowerCase()}.`,
      shot: "wide",
      move: "pull",
      card: {
        badge: "Next",
        title: `Episode ${NEXT.num}`,
        sub: NEXT.topic,
      },
      cardAnim: "rise",
    },
  ] as ScriptLine[],
};
