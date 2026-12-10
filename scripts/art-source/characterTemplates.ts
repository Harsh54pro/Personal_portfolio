/**
 * Original overworld character templates, drawn to match the proportions of the
 * owner's native Unbound captures (about 16 × 25 px of figure): a big head that is
 * 60% of the height, jagged hair with strand lines and a dark hue edge, large eyes
 * (white + iris) under the bangs, short body and boots. Not traced from any game.
 * Frames are 20 × 32 (spiky hair overhangs the 16 px square by 2 px each side).
 * A frame = 6 empty rows + head (15 rows) + body (7 rows) + legs (3 rows) + 1 empty row.
 *
 * Legend: . transparent · k outline · D hair edge (dark hue)
 * H/h/d hair base/shine/shadow · S/s skin/shade · w eye white · m mouth
 * G glasses (or jacket straps / collar trim) · R hair tie · T inner shirt
 * J/L/j top base/light/shade · C/c/x coat light/shade/deep · P/p trousers · B/b boots
 */
export const FRAME_W = 20;
export const FRAME_H = 32;
export const PAD_TOP = 6;
/** Horizontal overhang: frames are drawn this many pixels left of the tile. */
export const FRAME_OFFSET_X = 2;

export type View = 'down' | 'up' | 'left';
export type Legs = 'stand' | 'stepA' | 'stepB';
export type HeadKind = 'cap' | 'spikes' | 'elder' | 'neat' | 'bob';
export type BodyKind = 'jacket' | 'robe' | 'coat';

export const HEADS: Record<HeadKind, Record<View, string[]>> = {
  // Original red travel cap: cream centre stripe and a dark, offset brim.
  // Hand drawn here; no pixels imported from the reference game.
  cap: {
    down: [
      '.......kkkkkk.......',
      '.....kkRRwwRRkk.....',
      '....kRRRwwwwRRRk....',
      '...kRRRRwwwwRRRRk...',
      '...kRRRRRwwRRRRRk...',
      '..kkRRRRRRRRRRRRkk..',
      '..krrrrrrrrrrrrrrk..',
      '...kkHHHHHHHHHHkk...',
      '...kHSSSSSSSSSSHk...',
      '...kSwkSSSSSSkwSk...',
      '...kSwkSSSSSSkwsk...',
      '....kSSSSSSSSssk....',
      '....ksSSSmmSSssk....',
      '.....kksSSSSskk.....',
      '.......kkkkkk.......',
    ],
    up: [
      '.......kkkkkk.......',
      '.....kkRRwwRRkk.....',
      '....kRRRwwwwRRRk....',
      '...kRRRRwwwwRRRRk...',
      '...kRRRRRwwRRRRRk...',
      '...kRRRRRRRRRRRRk...',
      '...kRRRRrrrrRRRRk...',
      '...krrrrkwwkrrrrk...',
      '...kkHHHHHHHHHHkk...',
      '....kHHHHHHHHHHk....',
      '....kHHHdHHdHHHk....',
      '.....kddddddddk.....',
      '.....kksssssskk.....',
      '......kssssssk......',
      '.......kkkkkk.......',
    ],
    left: [
      '........kkkkkk......',
      '......kkRRwwRRkk....',
      '.....kRRRwwwRRRRk...',
      '....kRRRRwwRRRRRk...',
      '....kRRRRRRRRRRRk...',
      '..kkrrrrrrrrrrrrk...',
      '.krrrrrrkkkkrrrrk...',
      '..kkkkHHHHHHHHHk....',
      '....kSSSdHHHHHHk....',
      '...kSwkSSdHHHHHk....',
      '...kSwkSSSdHHHk.....',
      '..kSSSSSSSsdHk......',
      '...kmSSSSssk........',
      '....kkSSssk.........',
      '......kkkk..........',
    ],
  },
  spikes: {
    down: [
      '........D....D......',
      '....D..DhD..DHD.D...',
      '...DHD.DhHDDHHDDHD..',
      '..DDHHDHhHHHHHHHHD..',
      '.DHHHhhHHhHHHHHHHdD.',
      'DHHHhHHHHHhHHHHHHHdD',
      '.DHHHHHHHHHdHHHHHHdD',
      'DHHHHdHHHHHHdHHHHddD',
      '.DdHHHdHHHHHHdHHHddD',
      '..DdHdSHdHHdHSdHdDD.',
      '..DdDSSdSddSdSSdDD..',
      '...kSwkSSSSSSkwSk...',
      '...kSwkSSSSSSkwsk...',
      '....ksSSSmmSSssk....',
      '.....kksSSSSskk.....',
    ],
    up: [
      '........D....D......',
      '....D..DhD..DHD.D...',
      '...DHD.DhHDDHHDDHD..',
      '..DDHHDHhHHHHHHHHD..',
      '.DHHHhhHHhHHHHHHHdD.',
      'DHHHhHHHHHhHHHHHHHdD',
      '.DHHHHHHHHHdHHHHHHdD',
      'DHHHHdHHHHHHdHHHHddD',
      '.DdHHHdHHHHHHdHHHddD',
      'DdHHHHdHHHHHHHdHHdD.',
      '.DdHHHHdHHHHHHdHddD.',
      '..DddHHdHHdHHddddD..',
      '...DDdddddddddDDD...',
      '....ksSSSSSSSSsk....',
      '.....kksssssskk.....',
    ],
    left: [
      '.........D...D......',
      '......D.DhD.DHD.D...',
      '.....DHDDhHDHHDDHD..',
      '....DHHHHhHHHHHHHHD.',
      '...DHhhHHHhHHHHHHHdD',
      '..DHhHHHHHHhHHHHHHdD',
      '.DHHHHHHHHHHdHHHHHdD',
      'DHHHHHdHHHHHHdHHHddD',
      '.DHdHHHdHHHHHHdHHdD.',
      '..DdSdHdHHHHHHHddD..',
      '..kSSSdSdHHHHdddD...',
      '.kSkwSSSSdHHddD.....',
      '.kSkwSSSSSdddD......',
      '..ksSSSSSsskk.......',
      '...kmSSSskk.........',
    ],
  },
  elder: {
    down: [
      '......kkkkkkkk......',
      '....kkhhhHHhhhkk....',
      '...khhHHHHHHHHhhk...',
      '..khHHHHHHHHHHHHhk..',
      '..kHHHdSSSSSSdHddk..',
      '.khHHdSSSSSSSSdHHhk.',
      '.kHHHShhSSSShhSHddk.',
      '.kHHsSwkSSSSkwSsddk.',
      '.kHHsSSSSssSSSSsddk.',
      '..kHsShhhhhhhhSsdk..',
      '..ksSShhSSSShhSSsk..',
      '...ksSSmmSSmmSSsk...',
      '....kkSSSSSSSSkk....',
      '......ksskkssk......',
      '.......kkkkkk.......',
    ],
    up: [
      '......kkkkkkkk......',
      '....kkhhhHHhhhkk....',
      '...khhHHHHHHHHhhk...',
      '..khHHHhHHHHhHHHhk..',
      '..kHHHHHHHHHHHHddk..',
      '.khHHHHHHHHHHHHHHhk.',
      '.kHHHHHHHHHHHHHHddk.',
      '.kHHHHHHHHHHHHHHddk.',
      '.kdHHHHHHHHHHHHHHdk.',
      '..kdHHHHHHHHHHHHdk..',
      '..ksdHHHHHHHHHHdsk..',
      '...ksddddddddddsk...',
      '....kkSSSSSSSSkk....',
      '......ksskkssk......',
      '.......kkkkkk.......',
    ],
    left: [
      '.......kkkkkk.......',
      '.....kkhhhHHHkk.....',
      '....khhHHHHHHHdk....',
      '...khHHHHHHHHHHdk...',
      '...kHdSSSdHHHHHdk...',
      '..kdSSSSSSdHHHHHdk..',
      '..kShhSSSSSkHHHHdk..',
      '..kkwSSSSSSsHHHdk...',
      '.kSSSSSSSSsHHHdk....',
      '.khhhhSSSSsHHdk.....',
      '..khhhSSSSsHdk......',
      '...kmhhSSSsk........',
      '....kkSSSSk.........',
      '.....kkssk..........',
      '......kkk...........',
    ],
  },
  neat: {
    down: [
      '......kkkkkkkk......',
      '....kkhhHHHHhhkk....',
      '...khhHHHHHHHHhhk...',
      '..khHHHHHHHHHHHHhk..',
      '..kHHHHHHHHHHHHddk..',
      '.kHHHHHdHHHHdHHHddk.',
      '.kHHHdSSddddSSdHddk.',
      '.kHHdSSSSSSSSSSdddk.',
      '.kHkGGGGGSSGGGGGkdk.',
      '.kHSGwkwGGGGwkwGSdk.',
      '.kSSSGGGSSSSGGGSSSk.',
      '..ksSSSSSSSSSSSSsk..',
      '...ksSSmmSSmmSSsk...',
      '....kkssSSSSsskk....',
      '......kkkkkkkk......',
    ],
    up: [
      '......kkkkkkkk......',
      '....kkhhHHHHhhkk....',
      '...khhHHHHHHHHhhk...',
      '..khHHhHHHHHHhHHhk..',
      '..kHHhHHHHHHHHhddk..',
      '.kHHHHHHHHHHHHHHddk.',
      '.kHHHHHHHHHHHHHHddk.',
      '.kHHHHHHHHHHHHHHddk.',
      '.kdHHHHHHHHHHHHHHdk.',
      '..kdHHHHHHHHHHHHdk..',
      '..ksdHHHHHHHHHHdsk..',
      '...ksddddddddddsk...',
      '....kkSSSSSSSSkk....',
      '......ksskkssk......',
      '.......kkkkkk.......',
    ],
    left: [
      '.......kkkkkk.......',
      '.....kkhhHHHHkk.....',
      '....khhHHHHHHHdk....',
      '...khHHHHHHHHHHdk...',
      '...kHHHHHHHHHHHHdk..',
      '..kHddHHHHHHHHHHdk..',
      '..kdSSdHHHHHHHHHdk..',
      '..kSSSSdHHkHHHHdk...',
      '.kGGGGSSdHSkHHdk....',
      '.kwkGGGGGGSkHdk.....',
      'kSSSSSSSSssHdk......',
      '.kkSSSSSSsk.........',
      '...kmSSSsk..........',
      '....kkSSsk..........',
      '......kkk...........',
    ],
  },
  bob: {
    down: [
      '.....kkkkkkkkkk.....',
      '...kkHHhhhhhhddkk...',
      '..kHHhhHHHHHHhhddk..',
      '.kHHhHHHHHHHHHHhddk.',
      '.kHhHHHHHHHHHHHHhdk.',
      'kHHHHHHHddddHHHHHddk',
      'kHHHHHddSSSSddHHHddk',
      'kHHHHdSSSSSSSSdHHddk',
      'kHHHdGGGGSSGGGGdHddk',
      'kHHdSwkwGGGGwkwSdddk',
      'kHHdsSGGGSSGGGSsdddk',
      'kHHHdsSSSSSSSSsdHddk',
      'kdHHHkkSSmmSSkkHHHdk',
      '.kdHHHkkSSSSkkHHHdk.',
      '..kkdddkkkkkkdddkk..',
    ],
    up: [
      '.....kkkkkkkkkk.....',
      '...kkHHhhhhhhddkk...',
      '..kHHhhHHHHHHhhddk..',
      '.kHHhHHHHHHHHHHhddk.',
      '.kHhHHHHHHHHHHHHhdk.',
      'kHHHHHHHHHHHHHHHHddk',
      'kHHHHHHHHHHHHHHHHddk',
      'kHHHHHdHHHHHHdHHHddk',
      'kHHHHdHHHHHHHHdHHddk',
      'kHHHHdHHRRRRHHdHHddk',
      'kdHHHdHHHRRHHHdHHHdk',
      'kdHHdHHHHHHHHHHdHHdk',
      'kddHdHHHHHHHHHHdHddk',
      '.kddHHHHHHHHHHHHddk.',
      '..kkddddddddddddkk..',
    ],
    left: [
      '......kkkkkkkk......',
      '....kkHHhhhhHHkk....',
      '...kHhhHHHHHhhHHk...',
      '..khHHHHHHHHHHhHdk..',
      '..kHHHHHHHHHHHHHHdk.',
      '.kdddHHHHHHHHHHHHdk.',
      '.kSSSddHHHHHHHHHHdk.',
      '.kSSSSSdHHHHHHHHHdk.',
      '.kGGGSSSdHHHHHHHHdk.',
      '.kwkGGGGGdHHHHHRHdk.',
      '.kSSSSSSSdHHHHHHHdk.',
      '..kmSSSssdHHHHHHddk.',
      '...kkSSskdHHHHHdddk.',
      '.....kskkddHHHdddk..',
      '......kk..kkkkkk....',
    ],
  },
};

export const BODIES: Record<BodyKind, Record<View, string[]>> = {
  jacket: {
    down: [
      '....kkJJLJJJJJjkk...',
      '...kJLLGJJJJJJJJjk..',
      '..kJjLJJGGJJJJJjJjk.',
      '..kSkJJJJJGGJJJjkSk.',
      '..kskGGGGGGGGGGjksk.',
      '...kkjJJJJkJJJjjkk..',
      '....kPPPPkkPPPPpk...',
    ],
    up: [
      '....kkJJJJJJJJjkk...',
      '...kJLLJJJJJJJGJjk..',
      '..kJjLJJJJJJGGJjJjk.',
      '..kSkJJJJGGJJJJjkSk.',
      '..kskGGGGGGGGGGjksk.',
      '...kkjJJJJJJJJjjkk..',
      '....kPPPPkkPPPPpk...',
    ],
    left: [
      '......kJJLJJjk......',
      '.....kJLLJJGjjk.....',
      '.....kJJLJGJjjk.....',
      '.....kJJJGJJjjk.....',
      '.....kSSGGGGGjk.....',
      '......kjJJJJjk......',
      '......kPPPPPpk......',
    ],
  },
  coat: {
    down: [
      '....kkCCCJJCCCckk...',
      '...kCCCCkJJkCCCcck..',
      '..kCcCCCCkkCCCCckck.',
      '..kSkCCCCCCCCCCckSk.',
      '..kskCCCCCkCCCCcksk.',
      '...kkcCCCCkCCCccxk..',
      '....kxccckkcccxxk...',
    ],
    up: [
      '....kkCCCCCCCCcck...',
      '...kCCCCCCCCCCCcck..',
      '..kCcCCCCCCCCCCckck.',
      '..kSkCCCCCCCCCCckSk.',
      '..kskCCCCCkCCCCcksk.',
      '...kkcCCCCkCCCccxk..',
      '....kxccckkcccxxk...',
    ],
    left: [
      '......kJCCCCck......',
      '.....kCCCCCCcck.....',
      '.....kCCCCCCcck.....',
      '.....kCCCCCccck.....',
      '.....kSSCCCCcck.....',
      '.....kcCCCCCcck.....',
      '......kxccccxk......',
    ],
  },
  robe: {
    down: [
      '....kkJGGkkGGJjkk...',
      '...kJJJGGTTGGJJJjk..',
      '..kJjLJJGTTGJJJjJjk.',
      '..kSkJJJJGGJJJJjkSk.',
      '..kskJJJJGGJJJJjksk.',
      '...kkjJJJGGJJJjjkk..',
      '....kPPPPkkPPPPpk...',
    ],
    up: [
      '....kkJGGGGGGJjkk...',
      '...kJJLJJJJJJJJJjk..',
      '..kJjLJJJJJJJJJjJjk.',
      '..kSkJJJJJJJJJJjkSk.',
      '..kskJJJJJJJJJJjksk.',
      '...kkjJJJJkJJJjjkk..',
      '....kPPPPkkPPPPpk...',
    ],
    left: [
      '......kGGJJJjk......',
      '.....kTGJJJJjjk.....',
      '.....kGJJLJJjjk.....',
      '.....kGJJJJJjjk.....',
      '.....kSSJJJJjjk.....',
      '......kjJJJJjk......',
      '......kPPPPPpk......',
    ],
  },
};

export const LEGS: Record<'front' | 'side', Record<Legs, string[]>> = {
  front: {
    stand: [
      '.....kPPpk.kPPpk....',
      '.....kBBbk.kBBbk....',
      '......kkk...kkk.....',
    ],
    stepA: [
      '.....kPPpk.kBBbk....',
      '.....kBBbk..kkk.....',
      '......kkk...........',
    ],
    stepB: [
      '.....kBBbk.kPPpk....',
      '......kkk..kBBbk....',
      '............kkk.....',
    ],
  },
  side: {
    stand: [
      '.......kPPpPk.......',
      '.......kBBBbk.......',
      '........kkkk........',
    ],
    stepA: [
      '......kPPk.kPpk.....',
      '.....kBBBk..kBbk....',
      '......kkk....kk.....',
    ],
    stepB: [
      '.......kPPPpk.......',
      '......kBBBBbk.......',
      '.......kkkkk........',
    ],
  },
};

export interface CharacterLook {
  head: HeadKind;
  body: BodyKind;
  palette: Record<string, string>;
}

export const LOOKS = {
  trainer: {
    head: 'cap',
    body: 'jacket',
    palette: { k: '#202030', D: '#302830', H: '#584030', h: '#886048', d: '#382820', R: '#e84838', r: '#983040', S: '#f8d0b0', s: '#d8a078', w: '#fff0d0', m: '#c06050', J: '#e84838', L: '#f87858', j: '#a82838', G: '#e8d8b8', P: '#385878', p: '#283848', B: '#586878', b: '#303848' },
  },
  professor: {
    head: 'elder',
    body: 'robe',
    palette: { k: '#202028', H: '#b8b8c8', h: '#f0f0f8', d: '#808098', S: '#f8d0b0', s: '#d8a078', w: '#ffffff', m: '#c06050', J: '#3868b8', L: '#6898e0', j: '#204888', G: '#e8e8f0', P: '#584838', p: '#3c3028', B: '#403830', b: '#282020', T: '#283040' },
  },
  aideMan: {
    head: 'neat',
    body: 'coat',
    palette: { k: '#202028', H: '#404858', h: '#687890', d: '#282c38', S: '#f8d0b0', s: '#d8a078', w: '#ffffff', m: '#c06050', G: '#90a0b0', C: '#f8f8f8', c: '#c8c8d8', x: '#9090a8', J: '#88b0d8', P: '#505060', p: '#383848', B: '#383840', b: '#202028' },
  },
  aideWoman: {
    head: 'bob',
    body: 'coat',
    palette: { k: '#18181c', H: '#303038', h: '#585868', d: '#18181c', S: '#f8d0b0', s: '#d8a078', w: '#ffffff', m: '#c06050', G: '#e04848', R: '#d83838', C: '#f8f8f8', c: '#c8c8d8', x: '#9090a8', J: '#e88888', P: '#505060', p: '#383848', B: '#c84040', b: '#802828' },
  },
  neighbour: {
    head: 'neat',
    body: 'jacket',
    palette: { k: '#202028', H: '#3858a8', h: '#6890d8', d: '#203068', S: '#f8d0b0', s: '#d8a078', w: '#ffffff', m: '#c06050', G: '#8890a8', J: '#f0f0f8', L: '#ffffff', j: '#b8b8d0', P: '#384060', p: '#242a40', B: '#4a3a30', b: '#2a2018' },
  },
} satisfies Record<string, CharacterLook>;

export type LookId = keyof typeof LOOKS;

/** Full 32-row frame for a look, view and leg pose. */
export function frameRows(look: CharacterLook, view: View, legs: Legs): string[] {
  const blank = '.'.repeat(FRAME_W);
  return [
    ...Array<string>(PAD_TOP).fill(blank),
    ...HEADS[look.head][view],
    ...BODIES[look.body][view],
    ...LEGS[view === 'left' ? 'side' : 'front'][legs],
    blank,
  ];
}

/**
 * Walk cycle as in the GBA games: per 16px square, a step frame for the first
 * half and the standing frame for the second; feet alternate each square.
 */
export function legsAt(distanceInTiles: number, moving: boolean): Legs {
  if (!moving) return 'stand';
  const phase = Math.floor(distanceInTiles * 2) % 4;
  return phase === 0 ? 'stepA' : phase === 2 ? 'stepB' : 'stand';
}
