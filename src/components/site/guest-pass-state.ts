/*
 * The visitor's pass (calm climb), with no DOM: how it swings on its peg, and its barcode. guest-pass-hang.ts puts it on
 * the page. Angles are radians, anticlockwise on the screen's axes; distances px; times seconds.
 */

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** How it hangs: its angle from straight down, how far it is drawn down on its strap, and how fast each is changing. */
export type Swing = { angle: number; turning: number; give: number; giving: number };
/** Where a hand has it. */
export type Hand = { angle: number; give: number };

export const hanging = (): Swing => ({ angle: 0, turning: 0, give: 0, giving: 0 });

/** Its swing as it comes in with the scroll: from the side, less each way, and still by the end. */
export const arriving = (progress: number, wide: boolean) => (wide ? -1.15 : 0.9) * (1 - progress) ** 2 * Math.cos(progress * 8.2);

/** Where a hand that has gone this far takes it: about its peg, and down a little, less the further it is pulled. */
export const held = (from: number, across: number, down: number): Hand => ({ angle: from - Math.atan2(across, 420), give: down > 0 ? 26 * (1 - Math.exp(-down / 70)) : 0 });

/** The swing a moment later: following the hand that has it, or falling back to rest. */
export function swung(swing: Swing, seconds: number, hand: Hand | null): Swing {
  let { angle, turning, give, giving } = swing;
  if (hand) {
    const near = 1 - Math.exp(-seconds * 18);
    const next = lerp(angle, hand.angle, near);
    return { angle: next, turning: ((next - angle) / seconds) * 0.7, give: lerp(give, hand.give, near), giving: 0 };
  }
  const steps = Math.max(1, Math.ceil(seconds / 0.008));
  const h = seconds / steps;
  for (let step = 0; step < steps; step += 1) {
    turning += (-24 * Math.sin(angle) - 1.7 * turning) * h;
    angle += turning * h;
    giving += (-340 * give - 20 * giving) * h;
    give += giving * h;
  }
  return { angle, turning, give, giving };
}

export const atRest = ({ angle, turning, give }: Swing) => Math.abs(angle) + Math.abs(turning) * 0.3 < 0.0006 && Math.abs(give) < 0.05;

/** The barcode's bars, 96 wide and 26 tall, as one path: the same for the same seed. */
export function bars(seed: number): string {
  let state = Math.imul(seed, 2654435761) >>> 0;
  let path = "";
  for (let x = 0; x < 96; ) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    const wide = [1, 1, 2, 3][(state >>> 16) & 3];
    path += `M${x} 0h${wide}v26h${-wide}z`;
    x += wide + [1, 1, 2, 2][(state >>> 20) & 3];
  }
  return path;
}
