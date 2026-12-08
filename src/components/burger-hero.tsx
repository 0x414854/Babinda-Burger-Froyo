"use client";

import { useEffect, useRef, useState } from "react";

export function BurgerHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = heroRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={heroRef}
      className={`burger-hero absolute inset-0 overflow-hidden bg-ink bg-cover bg-center${isVisible ? " burger-hero--visible" : ""}`}
      style={{ backgroundImage: "url('/images/sunset-wrap.svg')" }}
    >
      <input
        id="pause-burger-motion"
        type="checkbox"
        className="peer sr-only motion-reduce:hidden"
      />
      <label
        htmlFor="pause-burger-motion"
        className="absolute left-4 top-5 z-10 cursor-pointer rounded-full border border-ink bg-paper px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-paper motion-reduce:hidden md:left-6"
      >
        Pause<span className="hidden sm:inline"> animation</span>
      </label>

      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 520 520"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="hero-bun" x2=".3" y2="1">
            <stop stopColor="#ffe18d" />
            <stop offset=".55" stopColor="#f7a135" />
            <stop offset="1" stopColor="#d3611e" />
          </linearGradient>
          <linearGradient id="hero-patty" x2="0" y2="1">
            <stop stopColor="#79432b" />
            <stop offset="1" stopColor="#3c2118" />
          </linearGradient>
          <pattern id="hero-dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#12160e" opacity=".22" />
          </pattern>
        </defs>

        <path d="M57 308c47 105 224 169 341 106 53-28 62-67 36-100" fill="none" stroke="#ffdfad" strokeOpacity=".55" />
        <path d="M77 290c-22-51 43-117 117-148 95-40 203-38 254 6" fill="none" stroke="#ffdfad" strokeOpacity=".55" />
        <circle cx="96" cy="370" r="5" fill="#fffdf6" stroke="#12160e" strokeWidth="2" />
        <circle cx="428" cy="155" r="7" fill="#c9de73" stroke="#12160e" strokeWidth="2" />
        <path d="M75 186q7 20 25 25-18 4-25 26-5-21-24-26 19-5 24-25Z" fill="#fffdf6" stroke="#12160e" strokeWidth="2" />
        <path d="M442 279q5 13 17 16-12 4-17 17-4-13-16-17 12-3 16-16Z" fill="#c9de73" stroke="#12160e" strokeWidth="2" />
        <ellipse className="burger-hero__shadow" cx="260" cy="402" rx="140" ry="13" fill="#171815" opacity=".48" />

        <g className="burger-hero__stack" stroke="#29190e" strokeWidth="3" strokeLinejoin="round">
          <g className="burger-hero__layer burger-hero__layer--base">
            <path d="M110 342c7-16 53-18 150-18 91 0 143 3 150 18 3 10-7 33-28 40-33 11-207 11-244 0-19-6-31-30-28-40Z" fill="url(#hero-bun)" />
            <path d="M117 344c49 12 235 12 286 0M145 375c46 8 181 9 230 0" fill="none" stroke="#ffcd70" strokeLinecap="round" />
          </g>

          <g className="burger-hero__layer burger-hero__layer--greens">
            <path d="M110 322c15-6 39-10 63-6 14-7 38-7 55-3 21-6 39-5 58-1 22-6 48-4 64 0 24-5 51-1 61 9 8 8-4 11-11 13-9 3-8 14-23 12-11-1-14-8-26-6-10 2-14 12-27 10-10-2-14-8-24-7-12 1-17 11-31 11-15 0-21-10-33-10-11 0-17 8-27 8-13 0-20-10-32-10-9 1-14 8-26 7-15-1-17-12-28-13-14-1-25-7-13-14Z" fill="#488340" />
            <path d="M119 325c13-4 19 3 30 5 14 1 19-6 30-5s17 10 29 9c11-1 15-5 27-5 13 0 19 9 32 9 13 0 21-10 34-10 12 0 16 6 27 5 12-1 18-8 28-8s18 7 29 4l14-5" fill="none" stroke="#c9de73" strokeLinecap="round" />
          </g>

          <g className="burger-hero__layer burger-hero__layer--patty">
            <path d="M110 293c9-9 29-14 54-14l180-1c29 0 53 3 64 14 13 15 4 29-17 34-16 5-35 2-55 4-17 3-30 1-45 0-29 4-52-1-77 1-19 1-36 0-49-3-24 2-46-2-56-11-8-7-6-17 1-24Z" fill="url(#hero-patty)" />
            <path d="m131 311 12-4 11 4m18 6 17-4 13 5m24 0 14-5 16 3m37-3 9 4 14-5m24 4 14-4 12 2m12-7 14-4" fill="none" stroke="#a46c48" strokeWidth="2" strokeLinecap="round" />
          </g>

          <g className="burger-hero__layer burger-hero__layer--cheese">
            <path d="m107 286 68-17 178-1 61 17c-15 6-41 8-59 12-12 3-24 21-35 21-10 0-17-17-37-20-22-4-46 15-58 15-10 0-16-15-37-16-33-2-60-3-81-11Z" fill="#ffbe31" />
            <path d="M136 284c54-8 184-11 251 0" fill="none" stroke="#ffe898" strokeLinecap="round" />
          </g>

          <g className="burger-hero__layer burger-hero__layer--tomato">
            <path d="M119 261c17-9 59-12 140-12s126 5 143 12c10 5 10 17-1 22-23 11-245 11-279 0-11-4-14-16-3-22Z" fill="#ce482e" />
            <path d="M125 268c46 10 218 12 270 0" fill="none" stroke="#ff9b6f" strokeLinecap="round" />
          </g>

          <g className="burger-hero__layer burger-hero__layer--crown">
            <path d="M103 253c0-29 21-65 44-84 28-23 64-37 112-37 53 0 90 14 118 39 23 20 41 55 41 81 0 12-14 20-44 21-54 3-169 3-228 0-27-1-43-7-43-20Z" fill="url(#hero-bun)" />
            <path d="M103 253c0-29 21-65 44-84 28-23 64-37 112-37 53 0 90 14 118 39 23 20 41 55 41 81 0 12-14 20-44 21-54 3-169 3-228 0-27-1-43-7-43-20Z" fill="url(#hero-dots)" stroke="none" />
            <path d="M124 244c18 13 91 14 136 14s117-1 136-14M137 206c14-21 41-41 73-47" fill="none" stroke="#ffe6a0" strokeLinecap="round" opacity=".8" />
            <g fill="#fff0bb" stroke="#a75a21" strokeWidth="1.2">
              <ellipse cx="178" cy="195" rx="8" ry="3" transform="rotate(-31 178 195)" />
              <ellipse cx="220" cy="173" rx="8" ry="3" transform="rotate(21 220 173)" />
              <ellipse cx="262" cy="162" rx="7" ry="3" transform="rotate(-18 262 162)" />
              <ellipse cx="304" cy="177" rx="8" ry="3" transform="rotate(30 304 177)" />
              <ellipse cx="349" cy="193" rx="8" ry="3" transform="rotate(33 349 193)" />
              <ellipse cx="220" cy="218" rx="7" ry="3" transform="rotate(-20 220 218)" />
              <ellipse cx="268" cy="203" rx="8" ry="3" transform="rotate(19 268 203)" />
              <ellipse cx="317" cy="222" rx="8" ry="3" transform="rotate(-24 317 222)" />
              <ellipse cx="363" cy="233" rx="7" ry="3" transform="rotate(15 363 233)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
