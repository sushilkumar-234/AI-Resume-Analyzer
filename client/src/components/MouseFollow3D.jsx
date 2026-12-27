import { useEffect } from "react";

export default function MouseFollow3D() {
  useEffect(() => {
    const cardSelector =
      "[class*='card' i], [class*='panel' i], [class*='widget' i], " +
      "[class*='stat' i], [class*='feature' i], [class*='tile' i], form";

    const parentSelector =
      "main, section, article, aside, nav, " +
      "[class*='dashboard' i], [class*='container' i], " +
      "[class*='wrapper' i], [class*='content' i], " +
      "[class*='sidebar' i], [class*='section' i]";

    const isDashboard = () =>
      Boolean(document.querySelector(".dashboard"));

    let active = new Set();
    let frame = 0;
    let px = -1, py = -1;

    const reset = el => {
      el.classList.remove("mouse-3d-active", "mouse-parent-3d");
      ["--mx","--my","--ax","--ay","--angle"].forEach(
        k => el.style.removeProperty(k)
      );
    };

    const update = () => {
      frame = 0;

      if (isDashboard()) {
        active.forEach(reset);
        active.clear();
        return;
      }

      const next = new Set();

      if (px >= 0) {
        for (const item of document.elementsFromPoint(px, py)) {
          let el = item;
          let depth = 0;

          while (el && el !== document.body && depth < 8) {
            if (el.matches?.("button.login-btn, button.signup-btn, .login-btn, .signup-btn")) break;
            if (el.matches?.(cardSelector + "," + parentSelector)) {
              const r = el.getBoundingClientRect();
              if (r.width > 100 && r.height > 55) next.add(el);
            }
            el = el.parentElement;
            depth++;
          }
        }
      }

      active.forEach(el => { if (!next.has(el)) reset(el); });

      next.forEach(el => {
        const r = el.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((px-r.left)/r.width-.5)*2));
        const y = Math.max(-1, Math.min(1, ((py-r.top)/r.height-.5)*2));

        const isCard = el.matches(cardSelector);
        const strength = isCard ? 11 : 3;
        const angle = Math.hypot(x,y) * strength;
        const length = Math.hypot(y,x) || 1;

        el.style.setProperty("--mx", `${((px-r.left)/r.width)*100}%`);
        el.style.setProperty("--my", `${((py-r.top)/r.height)*100}%`);
        el.style.setProperty("--ax", `${-y/length}`);
        el.style.setProperty("--ay", `${x/length}`);
        el.style.setProperty("--angle", `${angle}deg`);

        el.classList.toggle("mouse-3d-active", isCard);
        el.classList.toggle("mouse-parent-3d", !isCard);
      });

      active = next;
    };

    const move = e => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    const leave = () => {
      px = py = -1;
      if (!frame) frame = requestAnimationFrame(update);
    };

    document.addEventListener("pointermove", move, {passive:true});
    document.addEventListener("pointerleave", leave);

    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      if (frame) cancelAnimationFrame(frame);
      active.forEach(reset);
    };
  }, []);

  return null;
}



