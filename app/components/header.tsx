import { useEffect, useState } from "react";

const SCROLL_DISTANCE = 150;

const BLUR_CLASSES = [
  "backdrop-blur-none",
  "backdrop-blur-[2px]",
  "backdrop-blur",
  "backdrop-blur-md",
  "backdrop-blur-lg",
];

const BACKGROUND_OPACITY_CLASSES = [
  "bg-opacity-100",
  "bg-opacity-95",
  "bg-opacity-90",
  "bg-opacity-85",
  "bg-opacity-80",
];

const SHADOW_CLASSES = [
  "shadow-none",
  "shadow-sm",
  "shadow",
  "shadow-md",
  "shadow-lg",
];

export function Header() {
  const [scrollStage, setScrollStage] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleMotionPreferenceChange = (event: MediaQueryListEvent | MediaQueryList) => {
      setPrefersReducedMotion(event.matches);
    };

    handleMotionPreferenceChange(mediaQuery);

    const supportsEventListener = typeof mediaQuery.addEventListener === "function";
    if (supportsEventListener) {
      mediaQuery.addEventListener("change", handleMotionPreferenceChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleMotionPreferenceChange);
    }

    return () => {
      if (supportsEventListener) {
        mediaQuery.removeEventListener("change", handleMotionPreferenceChange);
      } else if (typeof mediaQuery.removeListener === "function") {
        mediaQuery.removeListener(handleMotionPreferenceChange);
      }
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") {
      setScrollStage(0);
      return;
    }

    const schedule =
      typeof window.requestAnimationFrame === "function"
        ? window.requestAnimationFrame.bind(window)
        : ((callback: FrameRequestCallback) =>
            window.setTimeout(() => callback(Date.now()), 16)) as typeof window.requestAnimationFrame;

    const cancel =
      typeof window.cancelAnimationFrame === "function"
        ? window.cancelAnimationFrame.bind(window)
        : ((handle: number) => window.clearTimeout(handle)) as typeof window.cancelAnimationFrame;

    const totalStages = BLUR_CLASSES.length;
    let frameHandle: number | null = null;

    const updateStage = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const progress = Math.min(scrollY / SCROLL_DISTANCE, 1);
      const nextStage = Math.min(Math.floor(progress * totalStages), totalStages - 1);

      setScrollStage((previous) => (previous === nextStage ? previous : nextStage));
    };

    const handleScroll = () => {
      if (frameHandle !== null) {
        return;
      }

      frameHandle = schedule(() => {
        updateStage();
        frameHandle = null;
      });
    };

    updateStage();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (frameHandle !== null) {
        cancel(frameHandle);
      }
      window.removeEventListener("scroll", handleScroll);
    };
  }, [prefersReducedMotion]);

  const blurClass = BLUR_CLASSES[scrollStage] ?? BLUR_CLASSES[0];
  const backgroundOpacityClass = BACKGROUND_OPACITY_CLASSES[scrollStage] ?? BACKGROUND_OPACITY_CLASSES[0];
  const shadowClass = SHADOW_CLASSES[scrollStage] ?? SHADOW_CLASSES[0];

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 flex h-16 w-full items-center justify-between px-4 text-base font-medium text-white transition-all duration-300 ease-in-out motion-reduce:transition-none sm:px-6 md:h-20 md:text-lg bg-[#001041] ${blurClass} ${backgroundOpacityClass} ${shadowClass}`}
    >
      <h1 className="text-xl font-semibold tracking-tight md:text-2xl">KM Shop</h1>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="transition-transform duration-300 ease-in-out motion-reduce:transition-none"
      >
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
    </header>
  );
}
