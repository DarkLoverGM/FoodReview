import type { PointerEvent } from "react";

/** Starts the hover bubble where the pointer entered and sizes it to cover the whole row. */
function bubbleOrigin(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  // Diameter = 2 × distance to the farthest corner, so the circle always fills the row.
  // (+4px so anti-aliasing never leaves a sliver uncovered in the corners.)
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4;
  el.style.setProperty("--bubble-x", `${x}px`);
  el.style.setProperty("--bubble-y", `${y}px`);
  el.style.setProperty("--bubble-size", `${d}px`);
}

/** Spread onto a row's link/button together with the `bubble` class: `<Link {...bubbleHover} className="bubble ...">`. */
export const bubbleHover = { onPointerEnter: bubbleOrigin };
