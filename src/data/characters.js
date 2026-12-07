export const BANDAID_COLORS = {
  blue: {
    id: 'blue',
    name: 'BLUE',
    hex: '#2294FF',
    light: '#74C3FF',
    dark: '#0E5DB8',
    pad: '#BCE3FF',
    pattern: 'stars',
    emoji: '💙',
  },
  yellow: {
    id: 'yellow',
    name: 'YELLOW',
    hex: '#FFD01A',
    light: '#FFF07C',
    dark: '#D49B00',
    pad: '#FFF5B8',
    pattern: 'stripes',
    emoji: '💛',
  },
  red: {
    id: 'red',
    name: 'RED',
    hex: '#FF2A3E',
    light: '#FF7B87',
    dark: '#B80C20',
    pad: '#FFC4CA',
    pattern: 'bolts',
    emoji: '❤️',
  },
  pink: {
    id: 'pink',
    name: 'PINK',
    hex: '#FF5EB8',
    light: '#FFA6DA',
    dark: '#C41D7F',
    pad: '#FFD1EC',
    pattern: 'hearts',
    emoji: '🩷',
  },
  green: {
    id: 'green',
    name: 'GREEN',
    hex: '#28C94F',
    light: '#7BE893',
    dark: '#148530',
    pad: '#C4F5CE',
    pattern: 'dots',
    emoji: '💚',
  },
  purple: {
    id: 'purple',
    name: 'PURPLE',
    hex: '#9747FF',
    light: '#C596FF',
    dark: '#5D1BB8',
    pad: '#E2CEFF',
    pattern: 'swirls',
    emoji: '💜',
  },
  orange: {
    id: 'orange',
    name: 'ORANGE',
    hex: '#FF861A',
    light: '#FFB973',
    dark: '#C45300',
    pad: '#FFE0BF',
    pattern: 'polka',
    emoji: '🧡',
  },
};

export const CHARACTERS = [
  {
    id: 'finn',
    name: 'Finn',
    badgeColor: '#29A8FF',
    activity: 'bed',
    wantedColor: 'blue',
    // High-contrast 3-color tray (super easy & uncluttered for 2.5yo!)
    trayColors: ['blue', 'pink', 'yellow'],
    protestStyle: 'flail_jump',
    actionPrompt: 'BOUNCE FINN!',
    lines: {
      intro: "Hey Artemis! Watch me bounce on this bed! Algebraic! Higher! Higher!",
      ouch: "Whoa! Bonk! Ow, my knee! Artemis, help! I need a BLUE bandaid! Only BLUE!",
      protest1: "What?! Nooo! Artemis, that is NOT blue! My knee has very specific emotional needs! I need a BLUE bandaid!",
      protest2: "Aaah! Mathematical disaster! Get that color away from my heroic knee! BLUE, Artemis, BLUE!",
      protest3: "Nope, nope, nope! Unacceptable! My knee literally refuses to heal unless it is BLUE!",
      remind: "Psst, Artemis! My knee is still waiting for a BLUE bandaid!",
      heal: "Yes! A BLUE bandaid! Oh my glob, Artemis, you are the greatest doctor in the Land of Ooo! Mathematical!",
    },
  },
  {
    id: 'pikachu',
    name: 'Pikachu',
    badgeColor: '#FFD524',
    activity: 'bed',
    wantedColor: 'red',
    trayColors: ['blue', 'red', 'green'],
    protestStyle: 'electric_puff',
    actionPrompt: 'BOUNCE PIKACHU!',
    lines: {
      intro: "Pika! Pika! Look Artemis! Boing, boing, boing! Pika-WHEEE!",
      ouch: "Pika-BONK! Ow-ow-ow! Artemis! Pika boo-boo! I want a RED bandaid! RED like my cheeks!",
      protest1: "Pika-NOOO! Pika-pika-NO! Artemis! That's not red! I want RED! Pika-CHUUU!",
      protest2: "Piii-kaaa?! Nuh-uh! Wrong color! Pika-pout! RED bandaid please, Artemis! RED!",
      protest3: "Pika-ewww! Bzzzt! Nope! My sparks only accept a RED bandaid, Artemis! Pika-RED!",
      remind: "Pika-pi? Artemis! Can I have a RED bandaid, please?",
      heal: "Pika-PIII! Yay, Artemis! A RED bandaid! Pika-pika-happy! Best doctor ever!",
    },
  },
  {
    id: 'elsa',
    name: 'Elsa',
    badgeColor: '#76D6FF',
    activity: 'climb',
    wantedColor: 'pink',
    trayColors: ['green', 'blue', 'pink'],
    protestStyle: 'royal_snowstorm',
    actionPrompt: 'CLIMB ELSA!',
    lines: {
      intro: "Behold, Artemis! A majestic royal climb! Though these icy heels are definitely not safety-approved...",
      ouch: "Oh dear! Whoa! Ouch, my royal elbow! Artemis, darling, I simply must have a PINK bandaid! Only PINK!",
      protest1: "Excuse me?! Artemis! That is NOT pink! I am the Queen of Arendelle, and I cannot let it go until I get a PINK bandaid!",
      protest2: "Brrr! Absolutely not! The cold never bothered me anyway, except when someone brings the wrong color! PINK, Artemis! Sparkling PINK!",
      protest3: "Gasp! The audacity! Put that away at once! Only a fabulous PINK bandaid may touch this royal boo-boo!",
      remind: "Artemis, sweetie? My royal elbow is patiently waiting for a PINK bandaid!",
      heal: "Oh! Magnificent! A glorious PINK bandaid! Thank you, Doctor Artemis! Now I can truly let it go! Woo-hoo!",
    },
  },
  {
    id: 'jake',
    name: 'Jake',
    badgeColor: '#FFA91F',
    activity: 'climb',
    wantedColor: 'yellow',
    trayColors: ['purple', 'yellow', 'blue'],
    protestStyle: 'melt_puddle',
    actionPrompt: 'CLIMB JAKE!',
    lines: {
      intro: "Check it out, Artemis! I'm climbing to the top like a stretchy noodle giraffe!",
      ouch: "Whoa-oa-oa! Plop! Ouch, my snout! Artemis, buddy, I need a YELLOW bandaid! Gotta be YELLOW!",
      protest1: "Whoa, whoa, whoa! Hold the phone, Artemis! That ain't yellow! You're messing with my whole golden aesthetic! Gimme YELLOW!",
      protest2: "Eww, no way! My nose is allergic to every color except YELLOW! Look at me, I'm melting from pure drama!",
      protest3: "Buh-buh-buh-NO! Not that one! I need a shiny, glorious, bacon-pancake YELLOW bandaid, Artemis!",
      remind: "Hey Doctor Artemis! My poor nose is still begging for a YELLOW bandaid!",
      heal: "Aww yeah! YELLOW bandaid! Makin' bacon pancakes and fixin' boo-boos! Thank you, Doctor Artemis, you're a legend!",
    },
  },
  {
    id: 'woody',
    name: 'Woody',
    badgeColor: '#D67B2B',
    activity: 'bed',
    wantedColor: 'green',
    trayColors: ['green', 'pink', 'purple'],
    protestStyle: 'hat_pop',
    actionPrompt: 'BOUNCE WOODY!',
    lines: {
      intro: "Yeehaw! Watch this, Artemis! Ride 'em, bouncy mattress! Hold onto your hat!",
      ouch: "Whoa there! Flop! Ouch, my knee! Partner Artemis, I got a boo-boo and I need a GREEN bandaid!",
      protest1: "Whoa there, partner! Hold your horses, Artemis! That ain't green! This boo-boo ONLY respects a GREEN bandaid!",
      protest2: "Whoa-ho-ho, no siree! Reach for the sky, and put that wrong color right back! I need GREEN, Artemis, GREEN!",
      protest3: "Aw, horsefeathers! Artemis, are you trying to pull a fast one on Sheriff Woody? Gimme that GREEN bandaid, partner!",
      remind: "Howdy, Artemis! Sheriff Woody still needs a GREEN bandaid, partner!",
      heal: "Yeehaw! GREEN bandaid! You've got a friend in me, Doctor Artemis! Best fixer in the whole toy box!",
    },
  },
  {
    id: 'buzz',
    name: 'Buzz Lightyear',
    badgeColor: '#7AD934',
    activity: 'climb',
    wantedColor: 'purple',
    trayColors: ['yellow', 'green', 'purple'],
    protestStyle: 'red_alert_wings',
    actionPrompt: 'CLIMB BUZZ!',
    lines: {
      intro: "Space Doctor Artemis! Initiating launch sequence from the Rainbow Climbing Tower! To infinity, and...",
      ouch: "Whoa! Gravity is still operational! Ow, my arm! Artemis, emergency! Deploy a PURPLE bandaid!",
      protest1: "Red alert! Red alert! Artemis, abort mission! That is NOT purple! Star Command regulations strictly require a PURPLE bandaid!",
      protest2: "Negative, Space Doctor Artemis! My scanners detect an unauthorized bandaid color! Deploy the PURPLE bandaid immediately!",
      protest3: "Falling with style was part of the plan, but THAT color is NOT! PURPLE, Artemis! For the safety of the galaxy!",
      remind: "Space Doctor Artemis, come in! Still awaiting one PURPLE bandaid! Over!",
      heal: "Mission accomplished! PURPLE bandaid locked in! To infinity, and Artemis! You are a certified Space Doctor!",
    },
  },
  {
    id: 'three',
    name: 'Numberblock Three',
    badgeColor: '#E82534',
    activity: 'bed',
    wantedColor: 'orange',
    trayColors: ['blue', 'orange', 'purple'],
    protestStyle: 'jenga_split',
    actionPrompt: 'BOUNCE THREE!',
    lines: {
      intro: "Look at me, Artemis! Look at me! One, two, THREE giant bounces!",
      ouch: "Wobbly-wobble! Bonk! Oh dear, my middle block! Artemis! I need an ORANGE bandaid! One, two, three, ORANGE for me!",
      protest1: "One, two, three, NOOO! Artemis, that's not orange! Look at me! I am Numberblock Three and I ONLY want an ORANGE bandaid!",
      protest2: "Oh, fiddlesticks! Wrong color, Artemis! Count with me: one, two, three, bring the ORANGE one, please!",
      protest3: "No, no, no! Three times NO! My blocks are wobbling with drama! ORANGE, Artemis, ORANGE!",
      remind: "One, two, three! Artemis, please give me an ORANGE bandaid!",
      heal: "One! Two! Three! Hooray! An ORANGE bandaid! Look at me, Artemis! You are THREE times the best doctor ever! Ta-da!",
    },
  },
];

export const NARRATOR_LINES = {
  welcome: "Hi Artemis! Welcome to Artemis's Boo-Boo Clinic! Let's help our silly friends!",
  next: "Yay, Artemis! Who needs a bandaid next?",
  great: "Way to go, Doctor Artemis! You fixed the boo-boo!",
  all_done: "Whoa, Artemis! You helped every single friend! You are the best boo-boo doctor in the whole wide world! Let's play again!",
};

/**
 * Generates crisp colorful SVG markup for a chunky cartoon bandaid (used in tray & thought bubble)
 */
export function makeBandaidSVG(colorId, size = 'tray') {
  const c = BANDAID_COLORS[colorId] || BANDAID_COLORS.pink;
  const patternMarkup = {
    hearts: `
      <path d="M36 42 c-3-5-11-5-11 2 c0 5 11 11 11 11 s11-6 11-11 c0-7-8-7-11-2z" fill="#fff" opacity="0.65"/>
      <path d="M184 42 c-3-5-11-5-11 2 c0 5 11 11 11 11 s11-6 11-11 c0-7-8-7-11-2z" fill="#fff" opacity="0.65"/>`,
    stars: `
      <polygon points="36,30 39.5,38 48,38.8 41.5,44.5 43.5,53 36,48.5 28.5,53 30.5,44.5 24,38.8 32.5,38" fill="#fff" opacity="0.7"/>
      <polygon points="184,30 187.5,38 196,38.8 189.5,44.5 191.5,53 184,48.5 176.5,53 178.5,44.5 172,38.8 180.5,38" fill="#fff" opacity="0.7"/>`,
    bolts: `
      <polygon points="39,28 28,45 36,45 33,58 45,40 37,40" fill="#FFF26B" opacity="0.9"/>
      <polygon points="187,28 176,45 184,45 181,58 193,40 185,40" fill="#FFF26B" opacity="0.9"/>`,
    stripes: `
      <rect x="22" y="18" width="10" height="50" rx="5" fill="#fff" opacity="0.45"/>
      <rect x="40" y="18" width="10" height="50" rx="5" fill="#fff" opacity="0.45"/>
      <rect x="170" y="18" width="10" height="50" rx="5" fill="#fff" opacity="0.45"/>
      <rect x="188" y="18" width="10" height="50" rx="5" fill="#fff" opacity="0.45"/>`,
    dots: `
      <circle cx="28" cy="33" r="6" fill="#fff" opacity="0.6"/><circle cx="46" cy="52" r="6" fill="#fff" opacity="0.6"/>
      <circle cx="174" cy="33" r="6" fill="#fff" opacity="0.6"/><circle cx="192" cy="52" r="6" fill="#fff" opacity="0.6"/>`,
    swirls: `
      <circle cx="36" cy="43" r="12" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 6" opacity="0.75"/>
      <circle cx="184" cy="43" r="12" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 6" opacity="0.75"/>`,
    polka: `
      <circle cx="26" cy="32" r="6" fill="#fff" opacity="0.7"/><circle cx="44" cy="32" r="4.5" fill="#fff" opacity="0.7"/><circle cx="35" cy="52" r="6" fill="#fff" opacity="0.7"/>
      <circle cx="176" cy="32" r="6" fill="#fff" opacity="0.7"/><circle cx="194" cy="32" r="4.5" fill="#fff" opacity="0.7"/><circle cx="185" cy="52" r="6" fill="#fff" opacity="0.7"/>`,
  }[c.pattern] || '';

  return `
    <svg class="bandaid-svg bandaid-svg-${size}" viewBox="0 0 220 86" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-${c.id}-${size}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c.light}"/>
          <stop offset="35%" stop-color="${c.hex}"/>
          <stop offset="100%" stop-color="${c.dark}"/>
        </linearGradient>
      </defs>
      <!-- Outer glossy pill shape -->
      <rect x="6" y="8" width="208" height="70" rx="35" fill="url(#bg-${c.id}-${size})" stroke="#FFFFFF" stroke-width="5"/>
      <!-- Subtle specular highlight -->
      <rect x="20" y="14" width="180" height="16" rx="8" fill="#FFFFFF" opacity="0.32"/>
      <!-- Pattern on sides -->
      ${patternMarkup}
      <!-- Center soft gauze pad -->
      <rect x="74" y="17" width="72" height="52" rx="14" fill="${c.pad}" stroke="#FFFFFF" stroke-width="3" opacity="0.96"/>
      <!-- Cute gauze pores -->
      <g fill="${c.dark}" opacity="0.28">
        <circle cx="92" cy="32" r="3"/><circle cx="110" cy="32" r="3"/><circle cx="128" cy="32" r="3"/>
        <circle cx="92" cy="44" r="3"/><circle cx="110" cy="44" r="3"/><circle cx="128" cy="44" r="3"/>
        <circle cx="92" cy="56" r="3"/><circle cx="110" cy="56" r="3"/><circle cx="128" cy="56" r="3"/>
      </g>
    </svg>
  `;
}
