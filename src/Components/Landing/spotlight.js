/** Moves a card's pointer spotlight (CSS reads --mx / --my). Use as onPointerMove. */
export function trackSpotlight(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  card.style.setProperty("--my", `${event.clientY - rect.top}px`);
}
