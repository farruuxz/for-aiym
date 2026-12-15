export type Who = 'him' | 'her';

export type Eyes =
  | 'open' | 'big' | 'mega' | 'happy' | 'closed' | 'heart' | 'star' | 'wink' | 'squeeze'
  | 'shock' | 'side' | 'tear' | 'half' | 'away' | 'dizzy' | 'up';
export type Mouth =
  | 'w' | 'open' | 'grin' | 'sad' | 'wobble' | 'o' | 'blep' | 'kiss' | 'flat' | 'tiny' | 'smirk' | 'yell' | 'smile';
export type Brows = 'none' | 'worried' | 'up' | 'angry' | 'soft' | 'one';
export type Ears = 'up' | 'perk' | 'down' | 'droop' | 'uneven' | 'back';

export interface Face {
  eyes: Eyes;
  mouth: Mouth;
  brows?: Brows;
  blush: number;
  ears: Ears;
}

export const FACES = {
  calm: { eyes: 'open', mouth: 'w', blush: 0.6, ears: 'up' },
  smile: { eyes: 'open', mouth: 'open', blush: 0.8, ears: 'perk' },
  happy: { eyes: 'happy', mouth: 'open', blush: 1, ears: 'perk' },
  soft: { eyes: 'closed', mouth: 'smile', blush: 1, ears: 'up' },
  love: { eyes: 'heart', mouth: 'open', blush: 1.1, ears: 'perk' },
  star: { eyes: 'star', mouth: 'open', blush: 0.9, ears: 'perk' },
  plead: { eyes: 'big', mouth: 'wobble', brows: 'worried', blush: 0.8, ears: 'down' },
  mega: { eyes: 'mega', mouth: 'tiny', brows: 'worried', blush: 1, ears: 'down' },
  sad: { eyes: 'tear', mouth: 'sad', brows: 'worried', blush: 0.5, ears: 'droop' },
  shock: { eyes: 'shock', mouth: 'o', brows: 'up', blush: 0.5, ears: 'perk' },
  side: { eyes: 'side', mouth: 'flat', brows: 'one', blush: 0.5, ears: 'uneven' },
  wink: { eyes: 'wink', mouth: 'smile', blush: 0.9, ears: 'uneven' },
  squeeze: { eyes: 'squeeze', mouth: 'open', blush: 1.2, ears: 'down' },
  brave: { eyes: 'open', mouth: 'smirk', brows: 'angry', blush: 0.6, ears: 'perk' },
  shy: { eyes: 'away', mouth: 'wobble', brows: 'soft', blush: 1.4, ears: 'down' },
  blep: { eyes: 'open', mouth: 'blep', blush: 0.7, ears: 'uneven' },
  half: { eyes: 'half', mouth: 'flat', blush: 0.5, ears: 'uneven' },
  kiss: { eyes: 'closed', mouth: 'kiss', blush: 1.2, ears: 'up' },
  up: { eyes: 'up', mouth: 'w', blush: 0.7, ears: 'up' },
  tired: { eyes: 'half', mouth: 'wobble', brows: 'worried', blush: 0.6, ears: 'down' },
  dizzy: { eyes: 'dizzy', mouth: 'wobble', blush: 0.9, ears: 'uneven' },
  sing: { eyes: 'closed', mouth: 'o', blush: 0.9, ears: 'up' },
  yell: { eyes: 'squeeze', mouth: 'yell', blush: 1, ears: 'perk' },
} satisfies Record<string, Face>;

export type Emotion = keyof typeof FACES;

export interface Palette {
  base: string; shade: string; line: string; patch: string; patch2: string;
  inner: string; eyeA: string; eyeB: string; eyeC: string; wear: string; wear2: string;
}

export const PAL: Record<Who, Palette> = {
  him: {
    base: '#fffdfc', shade: '#eadff0', line: '#84647d', patch: '#cdc1e4', patch2: '#b3a4d3',
    inner: '#ffc4d2', eyeA: '#2c1b33', eyeB: '#5a3f7c', eyeC: '#b79be6', wear: '#a88df0', wear2: '#c9b7fa',
  },
  her: {
    base: '#fff3ea', shade: '#fbd5c8', line: '#a06574', patch: '#ffc7ab', patch2: '#f6a98c',
    inner: '#ffb0c2', eyeA: '#3a1a26', eyeB: '#8c3f52', eyeC: '#f3a0a6', wear: '#ff7698', wear2: '#ffa9bf',
  },
};
