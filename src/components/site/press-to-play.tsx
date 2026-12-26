"use client";

/** Asked at each press: a visitor can change it while the page is open. */
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the thing it lies over, once a press: the book opens and its pages turn over, the ticket is flicked round to its
 * back (still-life.css, "A press"). It is for a pointer alone and says nothing, because the words under the thing hold
 * all there is to know and its link. Nothing plays for a visitor who asked for less motion.
 */
export function PressToPlay() {
  return (
    <button
      type="button"
      className="still__press"
      aria-hidden="true"
      tabIndex={-1}
      onClick={({ currentTarget }) => {
        const thing = currentTarget.parentElement;
        if (!thing || "playing" in thing.dataset || stillness()) return;
        thing.dataset.playing = "";
        // The moving part is the one drawn before the press; its own animation is the longest.
        const moving = thing.querySelector(".book__box, .ticket");
        const done = (event: Event) => {
          if (event.target !== moving) return;
          delete thing.dataset.playing;
          thing.removeEventListener("animationend", done);
        };
        thing.addEventListener("animationend", done);
      }}
    />
  );
}
