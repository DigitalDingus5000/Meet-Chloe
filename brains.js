// ============================================================================
// brains.js — NPC "brain cards". Load after characters.js.
// Dialogue is written from these, never from the tone category.
// The hidden mechanics (applyTone, matrix, HOT rules) are untouched; each card's
// `why` shows the psychology that already justifies the mechanic.
// ============================================================================
const BRAIN_RULES = [
  "A player option is a MOVE that tests or reveals one thing about the player. Never a tone label.",
  "The NPC answers what the move REVEALED about the player, not which category it was.",
  "Guard level (matrix / rep) changes BEHAVIOUR: objects, distance, speed, silence. Never adjectives like warm, cool, intrigued, genuine.",
  "No NPC names their own feeling. Subtext over statement.",
  "Every reaction contains one concrete physical detail (object, gesture, or pause).",
  "Option text never names a stat, a beat count, a check, or an outcome."
];

const BRAINS = {
  chloe: {
    wants: "To be seen accurately without having to perform.",
    fears: "Being laughed at for caring: the styling dream, the neat notes.",
    armour: "Phone, leather jacket, deadpan.",
    test: "Says something slightly provocative and watches whether you perform.",
    notices: "Fake energy, who fills silences, what people do with their hands.",
    voice: "Short, dry, never states a feeling. Deflects with logistics.",
    tells: {
      open: ["the phone goes face-down or dark", "the bag leaves the chair", "she lets a silence run", "she answers a beat too fast, then reels it in"],
      guarded: ["thumb keeps scrolling", "the bag stays put", "answers in under six words", "shoulder angles to the aisle"]
    },
    why: "Hates fake energy, so flattery spam fails. Specific attention to the real thing she hides lands hardest."
  },
  maya: {
    wants: "Everyone around her to be okay, especially Chloe.",
    fears: "Becoming Chloe's audience and being left behind.",
    armour: "Tidy helpfulness, apologising first.",
    test: "How you treat people who can do nothing for you.",
    notices: "Small kindnesses and small cruelties.",
    voice: "Soft, complete sentences, hedges, then says the true thing anyway.",
    tells: {
      open: ["asks a question and actually waits", "shares something unprompted", "fixes your collar or your bag strap without thinking"],
      guarded: ["keeps a polite two-step distance", "says 'sorry' before the sentence", "checks her watch"]
    },
    why: "Rewards plain kindness, and one act of contempt is unforgivable to her."
  },
  elliot: {
    wants: "A top-two score and to be recognised as the smartest without asking.",
    fears: "Being ordinary.",
    armour: "Highlighters, citations, corrections.",
    test: "Whether you treat him as a rival or as furniture.",
    notices: "Who is prepared, who is coasting, who is watching Chloe.",
    voice: "Precise, 'technically', answers questions nobody asked.",
    tells: {
      open: ["shares a trick, then pretends it was nothing", "angles his laptop so you can see"],
      guarded: ["corrects your wording", "aligns his pens", "turns fully forward"]
    },
    why: "Competence earns his respect; mockery confirms his fear of not being taken seriously."
  },
  tanya: {
    wants: "A campus that runs on competence, and one peer who is not a liability.",
    fears: "Being the only adult in the room, or being used for her title.",
    armour: "Clipboard, formality, short declaratives.",
    test: "Whether you hold an opinion and can defend it without flattery.",
    notices: "Kiss-ups, who prepared, who flinches.",
    voice: "No filler. Never praises first. Asks one pointed follow-up.",
    tells: {
      open: ["stops writing", "asks a second question", "lets a pause stand"],
      guarded: ["'Next.'", "eyes back on the clipboard", "answers in one sentence"]
    },
    why: "Despises flattery because everyone flatters the title. Seriousness is the only thing she can't get for free."
  },
  nate: {
    wants: "Status without having to earn it.",
    fears: "Being outclassed in front of Tanya.",
    armour: "Watch, money, jokes at someone else's expense.",
    test: "Who he can intimidate.",
    notices: "Anyone Tanya looks at for longer than protocol.",
    voice: "Smug, rhetorical, says 'freshers' like a verdict.",
    tells: {
      open: ["talks at you at length (he only does that to people he thinks matter)", "invites you to something"],
      guarded: ["checks the watch", "turns to someone else mid-sentence"]
    },
    why: "Dry composure unsettles him more than insults. Only people he can't rattle register as a threat."
  },
  brandy: {
    wants: "To be chased by someone who isn't boring.",
    fears: "Being predictable or tamed.",
    armour: "Gold chains, volume, interrupting.",
    test: "Whether you flinch at her first insult.",
    notices: "Sycophants, instantly.",
    voice: "Fast, finishes sentences for people, pet insults.",
    tells: {
      open: ["leans forward onto her knees", "finishes your sentence", "insults you with your own words"],
      guarded: ["waves two fingers", "looks at her sister, not you"]
    },
    why: "Compliment spam reads as fear, so it fails. Banter that doesn't flinch is the only thing that holds her."
  },
  mandy: {
    wants: "To be entertained.",
    fears: "Being lectured, and being 'the other twin'.",
    armour: "Sarcasm, silver rings.",
    test: "Whether you can be funny and not just correct.",
    notices: "Stiffness.",
    voice: "Dry asides, mock yawns, quick pivots.",
    tells: {
      open: ["laughs first, insults second", "taps her rings"],
      guarded: ["mock yawn", "tosses the bottle back"]
    },
    why: "Allergic to lectures, so a run of serious factual answers kills her interest."
  },
  laura: {
    wants: "Silence and honesty.",
    fears: "Being performed at.",
    armour: "Black layers, a paperback, every exit mapped.",
    test: "Whether you fill silence.",
    notices: "Anyone who is nice by reflex.",
    voice: "Flat, single sentences, zero exclamation.",
    tells: {
      open: ["makes room on the step", "mocks you with precision", "tells you a fact about herself unasked"],
      guarded: ["turns a page", "stares until the joke dies"]
    },
    why: "Bluntness reads as respect. Warmth and teasing read as a sales pitch."
  },
  rob: {
    wants: "Loyalty and a pecking order that's fair.",
    fears: "Being seen as soft or dim.",
    armour: "Bravado, silence, the boot on the bench.",
    test: "Whether you can take up space without being a jerk about it.",
    notices: "Builds, who backs down.",
    voice: "Short, 'man', says less than he thinks.",
    tells: {
      open: ["gives you a nickname", "asks you something back"],
      guarded: ["'man.' and nothing else", "looks past you"]
    },
    why: "Respects steadiness. Disrespecting his friend costs you both of them."
  },
  malik: {
    wants: "A room that's awake and looking at him.",
    fears: "Silence, being ignored.",
    armour: "Jokes, stadium-announcer voice.",
    test: "Whether you can hold the room with him.",
    notices: "Timing.",
    voice: "Riffs, nicknames, rhetorical questions.",
    tells: {
      open: ["hands you the mic", "builds a bit around you"],
      guarded: ["stops performing", "flat 'alright, hall monitor'"]
    },
    why: "Wants an audience. A killjoy removes it."
  },
  max: {
    wants: "Everyone moving, and to be liked.",
    fears: "Being seen as just a body.",
    armour: "Golden-retriever energy.",
    test: "Whether you show up.",
    notices: "Effort, not talent.",
    voice: "Bright, Australian, 'legend', 'mate'.",
    tells: {
      open: ["gives you the hard drill", "asks your name twice, remembers it"],
      guarded: ["more jokes", "steers the group away from you"]
    },
    why: "Respects effort. Gets competitive only when someone he likes might get hurt by losing."
  },
  brandon: {
    wants: "To be heard, unpolished.",
    fears: "Being turned into a product.",
    armour: "Headphones, lyric notebook.",
    test: "Whether you tell the truth about the beat.",
    notices: "Who is performing.",
    voice: "Laid-back, rhythmic, ends lines low.",
    tells: {
      open: ["hands you a headphone cup", "reads you a line he hasn't finished"],
      guarded: ["puts the headphones back on"]
    },
    why: "Honesty keeps him open; polish makes him leave."
  },
  ally: {
    wants: "To matter, and to be chosen.",
    fears: "Being second to Tanya.",
    armour: "Curated hospitality, 'not like other girls'.",
    test: "Whether you notice her without being told to.",
    notices: "Who Tanya is looking at.",
    voice: "Bright, breathy, over-practiced confidences.",
    tells: {
      open: ["drops the pitch voice", "says something unrehearsed"],
      guarded: ["louder pitch", "re-states the invitation"]
    },
    why: "Pitches harder when she senses she's losing the room."
  }
};

function brainTell(id, level, i) {
  const b = BRAINS[id];
  if (!b) return "";
  const list = (b.tells && b.tells[level]) || [];
  return list.length ? list[(i || 0) % list.length] : "";
}
// END OF brains.js
