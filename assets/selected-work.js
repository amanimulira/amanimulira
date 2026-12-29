(() => {
  const carousel = document.querySelector("[data-work-carousel]");
  if (!carousel) return;

  const cases = carousel.querySelector("[data-work-cases]");
  const slides = [...cases.querySelectorAll(".work-case")];
  const picker = carousel.querySelector("[data-work-picker]");
  const choices = [...picker.querySelectorAll("button")];
  const controls = carousel.querySelector("[data-work-controls]");
  const status = controls.querySelector("[data-work-status]");
  const count = controls.querySelector("[data-work-count]");
  let index = 0;
  let gesture;

  function select(next, announce = true) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.setAttribute("aria-hidden", String(i !== index)));
    choices.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    const position = `${index + 1} of ${slides.length}`;
    count.textContent = position;
    if (announce) status.textContent = `${position}: ${slides[index].querySelector("h3").textContent}`;
  }

  choices.forEach((button, i) => button.addEventListener("click", () => select(i)));
  controls.querySelector("[data-work-prev]").addEventListener("click", () => select(index - 1));
  controls.querySelector("[data-work-next]").addEventListener("click", () => select(index + 1));
  carousel.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const focusedChoice = choices.indexOf(event.target);
    select((focusedChoice < 0 ? index : focusedChoice) + (event.key === "ArrowRight" ? 1 : -1));
    if (focusedChoice >= 0) choices[index].focus();
  });
  cases.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    gesture = { id:event.pointerId, x:event.clientX, y:event.clientY };
  });
  cases.addEventListener("pointercancel", () => { gesture = undefined; });
  cases.addEventListener("pointerup", event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)*1.5) select(index + (dx < 0 ? 1 : -1));
  });

  select(0, false);
  carousel.setAttribute("data-ready", "");
  picker.hidden = controls.hidden = false;
})();
