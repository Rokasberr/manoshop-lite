import { copy } from "../lib/language";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { MoveHorizontal } from "lucide-react";

const cycleDuration = 7600;
const initialSplit = 50;

export default function ProjectComparison({ name, image, fullFrame = false }: { name: string; image: string; fullFrame?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(initialSplit);
  const [split, setSplit] = useState(initialSplit);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const updateSplit = (value: number) => {
    position.current = value;
    setSplit(value);
  };

  const moveSlider = (event: PointerEvent<HTMLInputElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const percentage = Math.round(((event.clientX - left) / width) * 100);
    updateSplit(Math.max(0, Math.min(100, percentage)));
  };

  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .35), { threshold: .35 });
    observer.observe(element);

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotionPreference = (event: MediaQueryListEvent) => {
      if (event.matches) setPlaying(false);
    };
    motionPreference.addEventListener("change", respectMotionPreference);

    return () => {
      observer.disconnect();
      motionPreference.removeEventListener("change", respectMotionPreference);
    };
  }, []);

  useEffect(() => {
    if (!visible || !ready || !playing) return;

    const initialAngle = Math.acos(1 - position.current / 50);
    let started: number | undefined;
    let frame: number;

    const animate = (time: number) => {
      started ??= time;
      const angle = initialAngle + ((time - started) / cycleDuration) * Math.PI * 2;
      updateSplit(Math.round(50 - 50 * Math.cos(angle)));
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [visible, ready, playing]);

  return (
    <div className="cinema-comparison" role="group" aria-label={copy(`Palyginti „${name}“ svetainės versijas`, `Compare versions of the ${name} website`)}>
      <div className={fullFrame ? "cinema-comparison-stage cinema-comparison-stage-full" : "cinema-comparison-stage"} ref={stage}
        style={{ "--comparison-fraction": split / 100 } as CSSProperties}>
        <img src={`/${image}-devices.webp`}
          alt={copy(`Nauja „${name}“ svetainės versija`, `New ${name} website design`)}
          width="1240" height="827" loading="lazy" decoding="async" />
        <img className="cinema-comparison-before" src={`/${image}-devices-before.webp`}
          alt={copy(`Ankstesnė „${name}“ svetainės versija`, `Previous ${name} website design`)}
          width="1240" height="827" loading="lazy" decoding="async" onLoad={() => setReady(true)} />
        {ready && (
          <>
            <span className="cinema-comparison-divider" aria-hidden="true">
              <span><MoveHorizontal size={13} /></span>
            </span>
            <input className="cinema-comparison-slider" type="range" min="0" max="100" step="1"
              value={split} aria-label={copy("Senos ir naujos versijų palyginimo slankiklis", "Slider for comparing the previous and new designs")}
              aria-description={copy("Tarpas pristabdo arba paleidžia automatinį palyginimą.", "Press Space to pause or resume the automatic comparison.")}
              aria-keyshortcuts="Space"
              aria-valuetext={copy(`Sena versija ${split} procentų, nauja versija ${100 - split} procentų`, `Previous version ${split} percent, new version ${100 - split} percent`)}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                event.preventDefault();
                setPlaying(false);
                event.currentTarget.focus({ preventScroll: true });
                event.currentTarget.setPointerCapture(event.pointerId);
                moveSlider(event);
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) moveSlider(event);
              }}
              onKeyDown={(event) => {
                if (event.key === " ") {
                  event.preventDefault();
                  if (!event.repeat) setPlaying((current) => !current);
                  return;
                }
                if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) {
                  setPlaying(false);
                }
              }}
              onChange={(event) => {
                setPlaying(false);
                updateSplit(event.currentTarget.valueAsNumber);
              }} />
          </>
        )}
        {ready && (
          <div className="cinema-comparison-labels">
            <span>{copy("Sena versija", "Previous design")}</span>
            <span>{copy("Nauja versija", "New design")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
