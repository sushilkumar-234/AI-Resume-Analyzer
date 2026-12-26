import { useEffect } from "react";

export default function SectionAnimations() {
  useEffect(() => {
    const sectionSelector = "section, article, aside";
    const cardSelector = [
      "[class*='card' i]",
      "[class*='panel' i]",
      "[class*='widget' i]",
      "[class*='feature' i]",
      "[class*='stat' i]"
    ].join(",");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;

        if (entry.isIntersecting) {
          el.classList.add("scrollfx-visible");
        } else {
          el.classList.remove("scrollfx-visible");
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: "0px 0px -7% 0px"
    });

    const observed = new WeakSet();

    const scan = () => {
      document.querySelectorAll(sectionSelector + "," + cardSelector).forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);

        const isCard = el.matches(cardSelector);
        el.classList.add(isCard ? "scrollfx-card" : "scrollfx-section");

        if (isCard) {
          const siblings = Array.from(el.parentElement?.children || [])
            .filter((item) => item.matches(cardSelector));
          const index = siblings.indexOf(el);
          el.style.setProperty("--scrollfx-delay", `${Math.min(index, 5) * 75}ms`);
        }

        observer.observe(el);
      });
    };

    scan();

    const mutation = new MutationObserver(scan);
    mutation.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);

  return null;
}
