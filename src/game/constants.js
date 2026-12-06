export const LANES = [-2.55, 0, 2.55];
export const ROAD_WIDTH = 9.2;
export const SEGMENT_LENGTH = 24;
export const VISIBLE_SEGMENTS = 7;

export const PHYSICS = {
  baseSpeed: 17.5,
  maxSpeed: 34,
  speedRampPerSec: 0.24,
  laneLerpSpeed: 14,
  jumpVelocity: 13.6,
  gravity: 34,
  fastFallGravity: 56,
  slideDuration: 0.72,
  playerBaseHeight: 1.75,
  playerSlideHeight: 0.85,
  playerRadiusX: 0.42,
  playerRadiusZ: 0.36
};

export const ZONES = [
  {
    id: 'ny_city',
    name: 'Metro City',
    roadColor: 0x2b2e3b,
    sidewalkColor: 0xcbd5e1,
    skyColor: 0x4ea8de,
    fogColor: 0x80c5ec,
    accentColor: 0x00d2ff
  },
  {
    id: 'local_market',
    name: 'Local Market',
    roadColor: 0x3f3735,
    sidewalkColor: 0xe6ccb2,
    skyColor: 0xf7b267,
    fogColor: 0xf7c59f,
    accentColor: 0xe63946
  },
  {
    id: 'beach_road',
    name: 'Beach Road',
    roadColor: 0x4b4e58,
    sidewalkColor: 0xf4d58d,
    skyColor: 0x38bdf8,
    fogColor: 0xbae6fd,
    accentColor: 0x2ec4b6
  }
];

export const MEME_CARDS = [
  {
    id: 'panic_mode',
    title: 'PANIC MODE',
    caption: 'DEI! AVALA PAARU!',
    subtext: 'Ex squad spotted behind you!',
    image: '/assets/memes/hero-panic.webp',
    imgPosition: 'center 25%',
    dialogue: 'DEI ODU DA!'
  },
  {
    id: 'love_failure',
    title: 'LOVE FAILURE',
    caption: 'ENAKKU INTHA LOVE VENAM!',
    subtext: 'Heartbreak speed activated.',
    image: '/assets/memes/hero-navy.webp',
    imgPosition: 'center 22%',
    dialogue: 'MAPLA, AVALA VITTU ODU!'
  },
  {
    id: 'single_pasanga',
    title: 'SINGLE PASANGA',
    caption: 'NO LOVE. ONLY FREEDOM.',
    subtext: 'Untouchable single energy!',
    image: '/assets/memes/kid-freedom.jpg',
    imgPosition: 'center center',
    dialogue: 'NO LOVE ONLY FREEDOM!'
  },
  {
    id: 'brother_please',
    title: 'BROTHER PLEASE',
    caption: 'DAI ENNA VITTU POIDATHA!',
    subtext: 'Best friend holding the line!',
    image: '/assets/memes/smug-blue.jpg',
    imgPosition: 'center center',
    dialogue: 'DAI ENAKKU HELP PANNU!'
  },
  {
    id: 'enna_da',
    title: 'ENNA DA NADAKKUTHU?',
    caption: 'ENNA DA NADAKKUTHU?',
    subtext: 'Street chaos level 100!',
    image: '/assets/memes/confused-cake.webp',
    imgPosition: 'center 48%',
    dialogue: 'ENNA DA ITHU!'
  },
  {
    id: 'amma_calling',
    title: 'AMMA CALLING',
    caption: 'PHONE EDU DA!',
    subtext: 'Turbo panic sprint!',
    image: '/assets/memes/headphones-vibe.webp',
    imgPosition: 'center 28%',
    dialogue: 'AMMAAAAA!'
  },
  {
    id: 'thalaivar_escaped',
    title: 'THALAIVAR ESCAPED',
    caption: 'ESCAPE SUCCESSFUL!',
    subtext: 'Zone cleared like a boss!',
    image: '/assets/memes/smug-blue.jpg',
    imgPosition: 'center center',
    dialogue: 'THALAIVAR MASS!'
  },
  {
    id: 'caught_by_ex',
    title: 'CAUGHT BY EX',
    caption: 'GAME OVER DA MAPLA!',
    subtext: 'No escape from that glare.',
    image: '/assets/memes/hero-panic.webp',
    imgPosition: 'center 25%',
    dialogue: 'MAATIKITTOM DA!'
  }
];

export const POWER_UPS = [
  {
    id: 'amma_call',
    name: 'Amma Call',
    shortLabel: 'AMMA CALL • 2X',
    desc: 'Turbo speed + 2x score + pushes ex squad back!',
    duration: 5.5,
    color: '#ffb703',
    hex: 0xffb703,
    emoji: '📱',
    memeId: 'amma_calling'
  },
  {
    id: 'single_pasanga',
    name: 'Single Pasanga',
    shortLabel: 'SMASH • +50/HIT',
    desc: 'Invincible aura — smash obstacles for +50 bonus pts!',
    duration: 6.5,
    color: '#00d2ff',
    hex: 0x00d2ff,
    emoji: '😎',
    memeId: 'single_pasanga'
  },
  {
    id: 'auto_escape',
    name: 'Auto Escape',
    shortLabel: 'AUTO MAGNET',
    desc: 'Protected auto-rickshaw ride + 3-lane coin magnet!',
    duration: 6.0,
    color: '#2ec4b6',
    hex: 0x2ec4b6,
    emoji: '🛺',
    memeId: 'thalaivar_escaped'
  },
  {
    id: 'meme_shield',
    name: 'Meme Shield',
    shortLabel: 'SHIELD + BLAST',
    desc: 'Blocks 1 fatal crash, blasts exes back & grants grace!',
    duration: 16.0,
    color: '#a855f7',
    hex: 0xa855f7,
    emoji: '🛡️',
    memeId: 'love_failure'
  },
  {
    id: 'best_friend',
    name: 'Best Friend Sacrifice',
    shortLabel: 'SLOW-MO + DECOY',
    desc: 'Buddy holds back exes & slows traffic for easy dodging!',
    duration: 6.5,
    color: '#fb8500',
    hex: 0xfb8500,
    emoji: '🤝',
    memeId: 'brother_please'
  },
  {
    id: 'fake_wedding',
    name: 'Fake Wedding',
    shortLabel: 'MOI COINS + CONFUSE',
    desc: 'Confuses exes, grants free wedding coins & higher jumps!',
    duration: 6.5,
    color: '#ff006e',
    hex: 0xff006e,
    emoji: '💐',
    memeId: 'enna_da'
  }
];

export const CHARACTER_SKINS = [
  {
    id: 'navy_classic',
    name: 'Navy Shirt & Silver Chain',
    subtitle: 'Reference Photo Hero Look',
    shirtColor: 0x162447,
    pantsColor: 0x1f2430,
    hasGlasses: true,
    hasChain: true,
    hasHeadphones: false,
    previewImg: '/assets/memes/hero-navy.webp'
  },
  {
    id: 'blue_polo',
    name: 'Sunday Smug Blue Polo',
    subtitle: 'Confident Escape Mode',
    shirtColor: 0x0057b8,
    pantsColor: 0x222633,
    hasGlasses: false,
    hasChain: true,
    hasHeadphones: false,
    previewImg: '/assets/memes/smug-blue.jpg'
  },
  {
    id: 'headphone_vibe',
    name: 'College Headphones Mode',
    subtitle: 'Ignoring All Red Flags',
    shirtColor: 0x72d6c9,
    pantsColor: 0x293241,
    hasGlasses: true,
    hasChain: false,
    hasHeadphones: true,
    previewImg: '/assets/memes/headphones-vibe.webp'
  }
];
