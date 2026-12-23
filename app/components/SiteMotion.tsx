"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Marketing-site motion. [data-magnetic] buttons lean toward a mouse; [data-wipe] boxes uncover their photo the first
 * time they scroll into view. The hiding is added here, so without JavaScript or under Reduce Motion everything just shows.
 */
export function SiteMotion() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stop = new AbortController();
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        let x = 0, y = 0;
        el.addEventListener("pointermove", (e) => {
          const r = el.getBoundingClientRect();
          x = (e.clientX - (r.left - x + r.width / 2)) * 0.15;
          y = (e.clientY - (r.top - y + r.height / 2)) * 0.25;
          el.style.translate = `${x}px ${y}px`;
        }, { signal: stop.signal });
        el.addEventListener("pointerleave", () => {
          el.style.translate = "";
          el.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], { duration: 380, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
          x = y = 0;
        }, { signal: stop.signal });
      });
    }
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.remove("wipe-wait");
      seen.unobserve(e.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll<HTMLElement>("[data-wipe]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("wipe-wait");
      seen.observe(el);
    });
    return () => { stop.abort(); seen.disconnect(); };
  }, [path]);
  return null;
}
