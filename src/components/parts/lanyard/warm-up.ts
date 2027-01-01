import type { Camera, Mesh, Object3D, Scene, WebGLRenderer } from "three";

/**
 * A frame that takes longer than this (ms) is drawn on the processor, not a graphics chip. A graphics chip draws the
 * scene in a few ms; CI's headless WebKit, which draws in software and names a GPU, takes about 35 ms at 390 px.
 */
const SLOW = 25;

/** Yields animation frames, so heavy setup stages do not chain into one long task and the GPU's work settles between them. */
export async function nextFrames(count = 1): Promise<void> {
  for (let i = 0; i < count; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
}

type WarmUp = {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: Camera;
  card: Mesh;
  /** Everything else the scene draws, each compiled on a frame of its own. */
  others: readonly Object3D[];
  draw: (everything?: boolean) => void;
  isWanted: () => boolean;
};

/**
 * Gets a hidden scene ready to draw with no frame held: its shaders a part at a time, then its textures, then its shadow.
 * Gives what a steady frame costs, in ms, or nothing if the scene stopped being wanted; throws if it is too slow to show.
 */
export async function warmUp({ renderer, scene, camera, card, others, draw, isWanted }: WarmUp): Promise<number | undefined> {
  const gl = renderer.getContext();
  // Each is flushed, so that the GPU's own process links it off this thread.
  const compile = (part: Object3D) => {
    renderer.compile(part, camera, scene);
    gl.flush();
  };
  // compile() takes in a mesh's children, hidden or not, so the card's own (its hologram) leave it for the moment.
  const children = [...card.children];
  card.remove(...children);
  compile(card);
  if (children.length) card.add(...children);
  for (const part of [...children, ...others]) {
    await nextFrames();
    if (!isWanted()) return undefined;
    compile(part);
  }
  await nextFrames();
  if (!isWanted()) return undefined;
  // The materials' textures go up in one frame and the shadow is drawn in the next.
  renderer.shadowMap.autoUpdate = false;
  renderer.render(scene, camera);
  await nextFrames();
  if (!isWanted()) return undefined;
  renderer.shadowMap.autoUpdate = true;
  renderer.shadowMap.needsUpdate = true;
  draw(true);
  await nextFrames(3);
  if (!isWanted()) return undefined;
  // The next frame, read back once drawn, says what a steady frame costs here, and a slow one is timed again (the faster
  // counts, so one hiccup does not). Drawn on the processor (a software renderer that names itself as a GPU), it would
  // take the page's time from everything else, so the printed pass stays. Reading one pixel waits for the frame to
  // finish, as finish() does not everywhere.
  const timed = () => {
    const started = performance.now();
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return performance.now() - started;
  };
  const first = timed();
  const cost = first > SLOW ? Math.min(first, timed()) : first;
  if (gl.isContextLost()) throw new Error("WebGL context lost");
  if (cost > SLOW) throw new Error(`Too slow to draw (${Math.round(cost)} ms a frame)`);
  return cost;
}
