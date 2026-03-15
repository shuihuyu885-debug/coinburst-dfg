/**
 * COPY CONFIG — All user-facing text strings
 *
 * Edit this file to update any label, message, or instruction text
 * without touching component code.
 */

export const COPY = {
  // ─── Game identity ─────────────────────────────────────────────────────
  gameName:    'COINBURST',
  gameSubtitle:'DAILY FREE GAME',
  gameTagline: 'Spin. Lock. Win.',

  // ─── Lobby ─────────────────────────────────────────────────────────────
  lobby: {
    title:           'COINBURST',
    subtitle:        'Daily Free Game',
    winnersTitle:    'Recent Winners',
    monthlyWidget:   'Monthly Star Pick',
    monthlyTeaser:   'Complete all 7 days to unlock the Grand Prize',
    dailyCardTitle:  'YOUR DAILY FREE GAME',
    dailyCardDesc:   'Spin today\'s board for free prizes',
    ctaPlay:         'PLAY FREE',
    ctaViewPrizes:   'View Prizes',
    balanceLabel:    'Balance',
    recentWinners: [
      { name: 'S***h M.',  prize: '£50 Cash',      time: '2h ago' },
      { name: 'D***n K.',  prize: '10 Free Spins',  time: '4h ago' },
      { name: 'A***e T.',  prize: 'Monthly Game',   time: '6h ago' },
    ],
  },

  // ─── Welcome popup ─────────────────────────────────────────────────────
  welcome: {
    title:       'WELCOME BACK!',
    subtitle:    'Your daily spins are ready.',
    spinsLabel:  'FREE SPINS TODAY',
    body:        'Complete a path from left to right to win your prize. Locked symbols stay in place — keep spinning to build your path!',
    cta:         "LET'S PLAY",
  },

  // ─── Tutorial ──────────────────────────────────────────────────────────
  tutorial: {
    step1: {
      title:   'LOCK IN 3',
      body:    'When 3 or more connected symbols appear in the same row, they lock in place. Your path is building!',
      cta:     'NEXT',
    },
    step2: {
      title:   'COMPLETE THE PATH',
      body:    'Fill the entire row from left to right to WIN that row\'s prize. Higher rows = bigger prizes!',
      cta:     'GOT IT — SPIN!',
    },
  },

  // ─── Game screen ───────────────────────────────────────────────────────
  game: {
    paytableBtn:   'PAYTABLE',
    prizeBtn:      'PRIZE',
    spinBtn:       'SPIN',
    spinsLeftLabel:'spins left',
    dayLabel:      'Day',
    moreBtn:       'MORE',
    balanceLabel:  'Balance',
    prizeLabel:    'Prizes',
    respinLabel:   'RESPIN!',
    lockLabel:     'LOCKED',
    noSpinsLeft:   'Come back tomorrow for more free spins!',
  },

  // ─── Win popup ─────────────────────────────────────────────────────────
  win: {
    title:      'CONGRATULATIONS!',
    subtitle:   'You won today\'s prize!',
    ctaContinue:'CONTINUE',
    ctaShare:   'SHARE WIN',
  },

  // ─── Summary — daily (no win yet) ──────────────────────────────────────
  summaryDaily: {
    title:      "TODAY'S GAME OVER",
    subtitle:   'Come back tomorrow for more free spins.',
    wonLabel:   'Won so far:',
    ctaReturn:  'BACK TO LOBBY',
    ctaShare:   'SHARE',
    nothingYet: 'Keep playing daily to build your prize!',
  },

  // ─── Summary — winning ─────────────────────────────────────────────────
  summaryWin: {
    title:      'YOU WON!',
    subtitle:   'Your reward is ready to claim.',
    ctaClaim:   'CLAIM PRIZE',
    ctaPlay:    'PLAY MORE',
    ctaReturn:  'BACK TO LOBBY',
  },

  // ─── Free game selection ───────────────────────────────────────────────
  freeGameSelect: {
    title:      'CHOOSE YOUR FREE GAME',
    subtitle:   'Select one game to play your reward spins',
    ctaConfirm: 'PLAY THIS GAME',
    ctaSkip:    'Decide Later',
  },

  // ─── Paytable ──────────────────────────────────────────────────────────
  paytable: {
    title:   'HOW TO WIN',
    rules: [
      'Tap SPIN to reveal symbols on the board.',
      '3 or more connected symbols in the same row LOCK in place.',
      'Locked symbols stay for the Respin phase.',
      'Complete an entire row left-to-right to WIN that day\'s prize.',
      'Higher rows (Day 6–7) award bigger prizes.',
      'You have 3 free spins per day. Come back tomorrow for more!',
    ],
    ctaClose: 'GOT IT',
  },

  // ─── Monthly game info ─────────────────────────────────────────────────
  monthly: {
    title:    'MONTHLY STAR PICK',
    subtitle: 'Your monthly progress',
    ctaPlay:  'PLAY NOW',
    ctaClose: 'CLOSE',
    info:     'Play daily to progress. Complete all 7 days in a month to unlock the Grand Prize draw.',
  },
} as const;
