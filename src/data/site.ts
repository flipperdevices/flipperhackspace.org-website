/**
 * All page content lives here.
 *
 * This is the shape the Sanity schemas should mirror — each exported
 * const becomes either a singleton document (site, meta) or a document
 * type with an ordered array (sessions, kit, tiers, floors, steps).
 * Components read from these names only, so swapping the source to a
 * Sanity query later touches this file and nothing else.
 *
 * PLACEHOLDER — prices, kit quantities, session hosts, dates and the
 * counts below are invented and need replacing with real values.
 */

/* ---- shapes (mirror these when the Sanity schemas are written) ---- */

export type Plate = {
  /** key into the image map in Plates.astro; omit when `slot` is true */
  image?: string;
  alt?: string;
  /** true = photo we do not have yet, renders as a dithered placeholder */
  slot?: boolean;
  seed?: number;
  heading: string;
  left: string;
  right: string;
};

export type Floor = { no: string; name: string; note: string };
export type Session = { who: string; build: string; next?: boolean };
export type KitItem = { name: string; qty: string };
export type Step = { label: string; heading: string; note: string };
export type Tier = {
  note: string;
  price: string;
  unit: string;
  featured?: boolean;
  items: string[];
  cta?: { label: string; href: string };
};
export type Travel = { from: string; time: string };
export type Stat = { value: string; label: string };

export const site = {
  name: 'Flipper Hackspace',
  strapline: 'A hardware hackspace in Greenwich, run by the people who make Flipper Zero.',
  company: 'Flipper Technologies Ltd',
  companyNumber: '14890127',
  address: { line1: '8 Soames Walk', line2: 'London SE10 0AX', country: 'United Kingdom' },
  /** Three-word address, without the `///` prefix. */
  what3words: 'remain.waddle.paused',
  coordinates: { lat: 51.4996798, lng: 0.0056638 },
  email: 'hackspace@flipper.net',
  phone: '+44 7462 104288',
  phoneHref: '+447462104288',
} as const;

export const links = {
  join: 'https://join.flipperhackspace.org/',
  /**
   * `?startapp` opens the bot's Mini App straight away instead of dropping
   * into an empty chat. Telegram accepts the parameter with no value; adding
   * one (`?startapp=<payload>`) would pass it to the app as start_param.
   */
  telegram: 'https://t.me/flipper_hackbot?startapp',
  maps: 'https://maps.google.com/?q=8+Soames+Walk+London+SE10+0AX',
  what3words: `https://what3words.com/${site.what3words}`,
  flipper: 'https://flipper.net',
  jobs: 'https://hackspace.flipper.net/jobs',
  /**
   * The admin entry. While `/` is the pre-launch placeholder, the full site
   * lives here behind basic auth. The path is also written into the Netlify
   * header rule by `scripts/admin-headers.mjs` — change it in both places,
   * and it must match the folder under `src/pages/`.
   */
  admin: '/hq/',
} as const;

export const meta = {
  title: 'Flipper Hackspace — Greenwich',
  description:
    'A hardware hackspace in Greenwich, run by the people who make Flipper Zero. Four floors, every tool, 24/7 member access. Membership is by application.',
  ogImage: '/og.jpg',
} as const;

/**
 * The pre-launch placeholder served at `/`. The full site is at `links.admin`.
 *
 * Deliberately thin. Everything in this file below `plates` is unconfirmed
 * (see the note at the top), and none of it is on the placeholder — no prices,
 * no kit, no floors, no opening date. Nothing here should need correcting.
 */
export const placeholder = {
  cta: 'Join hackspace',
  /** The slim legal footer on the placeholder. */
  footer: {
    company: 'Flipper Technologies LTD.',
    year: '2026',
    email: 'hello@hackspace.flipper.net',
  },
  title: 'Flipper Hackspace — Greenwich, opening soon',
  description:
    'A hardware hackspace in Greenwich, run by the people who make Flipper Zero. Opening soon. Membership is by application.',
  /** Sits where the section links are on the full site. */
  tag: 'Opening soon',
  eyebrow: ['North Greenwich · London SE10'],
  heading: ['Flipper', 'Hackspace'],
  chip: 'Soon',
  note: 'Membership is by application.',
  /** The device screen cycles these, three rows at a time. */
  screenItems: ['OPENING SOON', 'GREENWICH SE10', 'BY APPLICATION', 'BUILT BY FLIPPER'],
} as const;

/** Hero eyebrow — small facts above the headline. */
export const eyebrow: string[] = [
  '8 Soames Walk · London SE10',
  'North Greenwich, Jubilee line',
];

/** The strip under the hero. */
export const stats: Stat[] = [
  { value: '10,000', label: 'sq ft, four storeys' },
  { value: '12', label: 'electronics benches' },
  { value: '24/7', label: 'member access' },
  { value: '6', label: 'bench sessions a year' },
];

/**
 * Section 01 image plates. `slot: true` marks a photo we do not have yet —
 * it renders as a dithered placeholder instead of an <img>.
 */
export const plates: Plate[] = [
  { image: 'session-subghz', heading: 'Real instruments', left: 'Bench 04', right: '433.92 AM',
    alt: 'A Flipper Zero held in one hand, the laptop behind it showing a captured sub-GHz signal at 433.92 MHz' },
  { image: 'bench-mat', heading: 'Everything on the bench', left: 'Lab floor', right: 'Level 02',
    alt: 'Dev boards, ribbon cable and a Flipper Zero on a cutting mat' },
  { image: 'session-pair', heading: "People who've done it before", left: 'Bench session', right: 'Two heads, one board',
    alt: 'Two people at a bench, one showing the other a Flipper Zero and smiling' },
];

/**
 * Section 02 — the Gaussian-splat scan of the building.
 *
 * The viewer is a third-party WebGL iframe pulling a large scene, so it is
 * NOT in the page on load: Building.astro paints a placeholder and injects
 * the iframe on click. Query string is Splatica's — `no_ui` hides their
 * chrome, `loadScene` controls whether the scene streams on frame load.
 */
export const scan = {
  src: 'https://app.splatica.com/viewer/iframe_tpl.html?viewerUuid=014fad53&no_ui=1&loadScene=0',
  /** iframe title — the only name a screen reader gets for the frame. */
  title: 'Interactive 3D scan of the Flipper Hackspace building',
  cta: '3D scan of the Hackspace floor',
  hint: '3D scan · loads on open',
  caption: 'Gaussian splat, captured on site. Drag to orbit, scroll to zoom.',
} as const;

/** Section 02 — the building is four storeys, so the numbering is real. */
export const floors: Floor[] = [
  { no: '00', name: 'Lobby & café', note: 'Coffee, snacks and the place for a friendly chat.' },
  { no: '01', name: 'Workshop', note: 'Everything you need to build your electronics project.' },
  { no: '02', name: 'Electronics lab', note: 'Twelve anti-static benches, microscope row, RF-shielded test cage.' },
  { no: '03', name: 'Studios & Flipper HQ', note: 'Resident desks. The Flipper Devices team is two floors above.' },
];

/** Section 03 — the event series. `next` flags the upcoming one. */
export const sessions: Session[] = [
  { who: 'How to put 400 V pack in a 1972 Land Rover',
    build: 'a working BMS board you flashed and bench-tested', next: true },
  { who: 'Walking robot – how hard can it be?',
    build: 'a servo-driven leg linkage, cut and assembled here' },
  { who: 'How I burned my first board',
    build: 'community fuck-up stories of failures' },
  { who: 'A satellite engineer, using the dish on our roof',
    build: 'an SDR ground station and a decoded pass' },
  { who: 'A founder who shipped 100,000 units of one small device',
    build: 'a bring-up checklist and your board on the scope' },
];

export const sessionsRule = 'Every event we build something. Real devices, real knowledge transfer';

/** Section 04 — kit inventory. */
export const kit: KitItem[] = [
  { name: 'Rigol DHO924S, 250 MHz', qty: '×4' },
  { name: 'JBC soldering + hot air', qty: '×12' },
  { name: 'Reflow oven & stencil jig', qty: '×1' },
  { name: 'Saleae Logic Pro 16', qty: '×2' },
  { name: 'HackRF One + TinySA Ultra', qty: '×3' },
  { name: 'Bambu Lab X1C', qty: '×4' },
  { name: '60 W CO₂ laser cutter', qty: '×1' },
  { name: 'Bench PSU, 30 V / 5 A', qty: '×12' },
  { name: 'Stereo microscope', qty: '×3' },
  { name: 'RF-shielded test cage', qty: '×1' },
  { name: 'Desktop CNC mill', qty: '×1' },
  { name: 'Bin of donated e-waste', qty: 'Free' },
];

/** Section 05 — what membership actually gives you. */
export const card = {
  number: 'MEMBER 0042',
  blurb: 'Opens the doors at any time, and gets you into the sessions.',
  telegram:
    'Members only. The knowledge base, the who-has-a-spare-STM32-tonight channel, and how you find the other three people working on your problem. It is also where you apply.',
  team:
    'Flipper Devices builds upstairs and comes down for coffee. Show them your project and ask for advice.',
} as const;

/** Section 06 — how you get in. A real sequence, hence the numbering. */
export const steps: Step[] = [
  { label: '01 — Apply', heading: 'Show us your project',
    note: 'A repo, a prototype, an idea described in doc file or .md. Half-finished is fine. Important: come with a project.' },
  { label: '02 — Come in once', heading: 'One evening with a team',
    note: 'You build something small with two members. It is how we meet you, and how you see the place.' },
  { label: '03 — Get the card', heading: 'Then the door is yours',
    note: 'NFC card, the Telegram, your name on a locker, and every session for the year.' },
];

export const tiers: Tier[] = [
  {
    note: 'Member', price: '£95', unit: 'Per month', featured: true,
    items: [
      '24/7 door, locker, every machine on the list',
      'All six bench sessions, plus one guest',
      "The members' Telegram and knowledge base",
    ],
    cta: { label: 'Apply on Telegram', href: links.telegram },
  },
  {
    note: 'Resident', price: '£340', unit: 'Per month',
    items: [
      'Everything above',
      'Your own bench, left exactly as you left it',
      'Shelf storage and a business address',
    ],
    cta: { label: 'Ask about a bench', href: links.telegram },
  },
  {
    note: 'Join the community', price: 'Free', unit: 'No day passes, ever',
    items: [
      'We are not providing a desk and wifi',
      'We do not host external events',
      'But we welcome you to join our telegram community and come for the events',
    ],
  },
];

/** Section 07 — getting here. */
export const travel: Travel[] = [
  { from: 'North Greenwich, Jubilee', time: '4 min walk' },
  { from: 'From Canary Wharf', time: '8 min' },
  { from: 'From London Bridge', time: '14 min' },
  { from: 'Coordinates', time: '51.4997, 0.0057' },
];

/** Section 08 — apply and newsletter. */
export const join = {
  heading: ['Founding', 'memberships'],
  lede: 'Applications run in Telegram. The bot asks what you have built, and we reply with a date.',
  counter: '40',
  counterNote: 'Founding places. 148 applications so far.',
  newsletterHeading: 'Not ready to apply?',
  newsletterNote: 'Session announcements and what got built in the lab. About one email a month.',
  newsletterSmall: 'One email a month. Unsubscribe in one click.',
  newsletterSuccess: 'Subscribed. First one lands before the next session.',
} as const;

/** The device screen in the hero cycles these. */
export const screenItems: string[] = [
  'SUB-GHZ BENCH 04',
  'NFC / RFID DESK',
  'REFLOW OVEN',
  'LASER CUTTER',
  'SCOPE  DHO924S',
];
