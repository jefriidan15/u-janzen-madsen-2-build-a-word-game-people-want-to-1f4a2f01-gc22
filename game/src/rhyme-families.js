// The rhyme families, written by hand for this game. Every word in a family rhymes with the
// others: the ending shown is the sound the player has to match, and validation is a lookup
// in exactly this list, so a word only counts when it really belongs to the family.
export const RHYME_FAMILIES = [
  {
    ending: "-IGHT",
    words: ["light", "night", "bright", "flight", "right", "sight", "tight", "might", "white", "height", "fight", "slight", "delight", "knight", "fright", "blight", "plight", "twilight", "upright", "outright", "moonlight", "daylight", "midnight", "oversight", "copyright"],
  },
  {
    ending: "-AY",
    words: ["day", "play", "say", "way", "may", "stay", "gray", "pray", "tray", "clay", "spray", "delay", "today", "away", "relay", "display", "subway", "highway", "birthday", "doorway", "halfway", "runway", "survey", "essay", "betray"],
  },
  {
    ending: "-EAT",
    words: ["eat", "beat", "heat", "neat", "seat", "wheat", "treat", "cheat", "fleet", "sweet", "greet", "sheet", "street", "repeat", "defeat", "retreat", "compete", "complete", "delete", "discrete", "elite", "concrete", "obsolete", "athlete", "receipt"],
  },
  {
    ending: "-ORE",
    words: ["more", "core", "sore", "bore", "store", "shore", "before", "ignore", "explore", "adore", "restore", "score", "floor", "door", "roar", "pour", "snore", "chore", "wore", "tore", "folklore", "anymore", "offshore", "encore", "dinosaur"],
  },
  {
    ending: "-ING",
    words: ["sing", "ring", "king", "wing", "thing", "bring", "spring", "string", "swing", "sting", "fling", "cling", "blessing", "morning", "evening", "feeling", "ceiling", "meaning", "reading", "wedding", "building", "darling", "amazing", "rolling", "falling"],
  },
  {
    ending: "-ALL",
    words: ["all", "ball", "call", "fall", "hall", "tall", "wall", "small", "stall", "install", "recall", "overall", "waterfall", "football", "eyeball", "rainfall", "snowfall", "baseball", "meatball", "fireball", "seawall", "downfall", "nightfall", "windfall", "pitfall"],
  },
  {
    ending: "-AIR",
    words: ["air", "fair", "hair", "pair", "chair", "stair", "care", "share", "dare", "bear", "wear", "tear", "rare", "square", "prepare", "aware", "repair", "despair", "compare", "nightmare", "upstairs", "downstairs", "software", "hardware", "elsewhere"],
  },
  {
    ending: "-OUND",
    words: ["sound", "round", "found", "ground", "pound", "bound", "renowned", "mound", "hound", "proud", "loud", "cloud", "crowd", "allowed", "around", "rebound", "background", "underground", "playground", "profound", "compound", "astound", "surround", "unbound", "inbound"],
  },
  {
    ending: "-OWN",
    words: ["own", "known", "shown", "blown", "grown", "stone", "phone", "alone", "clone", "drone", "throne", "bone", "tone", "zone", "loan", "moan", "groan", "cyclone", "milestone", "overgrown", "homegrown", "microphone", "saxophone", "telephone", "trombone"],
  },
  {
    ending: "-AIN",
    words: ["rain", "train", "brain", "plain", "main", "again", "chain", "pain", "gain", "explain", "remain", "contain", "obtain", "sustain", "complain", "domain", "campaign", "mountain", "captain", "curtain", "bargain", "fountain", "villain", "certain", "refrain"],
  },
];
