(() => {
  "use strict";
  const controls = document.getElementById("rehearsal-controls");
  if (!controls) return;
  const targets = [...controls.querySelectorAll("[data-support]")];
  const state = document.getElementById("rehearsal-state");
  const finish = document.getElementById("rehearsal-break");
  const reset = document.getElementById("rehearsal-reset");
  let completed = new Set();
  let released = false;
  function render(message) {
    const n = completed.size;
    const mode = n === 0 ? "Closed Grid" : n < 3 ? "Creeping Web" : "Shattered Boundary";
    targets.forEach(button => {
      const active = completed.has(button.dataset.support);
      button.setAttribute("aria-pressed", String(active));
      button.textContent = "Support " + button.dataset.support + (active ? " · collected" : "");
    });
    finish.setAttribute("aria-disabled", String(n !== 3 || released));
    state.textContent = mode + " · " + n + " of 3 Support targets · " +
      (released ? "Break the Grid rehearsed. The real table would begin short multiball." :
       n === 3 ? "Break the Grid ready." : "Break the Grid locked.") +
      (message ? " " + message : "");
  }
  targets.forEach(button => button.addEventListener("click", () => {
    if (released) return render("Reset to try another route.");
    if (completed.has(button.dataset.support)) return render("That target is already collected. Choose a different target.");
    completed.add(button.dataset.support);
    render();
  }));
  finish.addEventListener("click", () => {
    if (completed.size !== 3 || released) return render("Collect all three different targets first, or reset the rehearsal.");
    released = true;
    render();
  });
  reset.addEventListener("click", () => {
    completed = new Set();
    released = false;
    render("Rehearsal reset.");
  });
  controls.hidden = false;
  render();
})();
