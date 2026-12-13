import { useEffect, useRef } from "react";

export function HeroMist() {
  const pointerMist = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mist = pointerMist.current;
    const hero = mist?.closest(".cinema-hero");
    if (!mist || !hero) return;

    const motion = window.matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;

    function clear() {
      cancelAnimationFrame(frame);
      mist?.removeAttribute("data-active");
    }

    function follow(event: Event) {
      if (!(event instanceof PointerEvent) || event.pointerType !== "mouse" || !motion.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!mist || !hero) return;
        const bounds = hero.getBoundingClientRect();
        mist.style.setProperty("--mist-x", `${event.clientX - bounds.left}px`);
        mist.style.setProperty("--mist-y", `${event.clientY - bounds.top}px`);
        mist.dataset.active = "";
      });
    }

    hero.addEventListener("pointermove", follow, { passive: true });
    hero.addEventListener("pointerleave", clear);
    window.addEventListener("blur", clear);
    motion.addEventListener("change", clear);
    return () => {
      clear();
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerleave", clear);
      window.removeEventListener("blur", clear);
      motion.removeEventListener("change", clear);
    };
  }, []);

  return (
    <div className="cinema-hero-mist">
      <span className="cinema-hero-mist-pointer" ref={pointerMist} />
    </div>
  );
}
