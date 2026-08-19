'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger exactly once
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SpaceHero() {
  // Strongly type all refs
  const containerRef = useRef<HTMLElement>(null);
  const earthRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      // Ensure refs exist before animating
      if (!containerRef.current || !earthRef.current || !logoRef.current || !starsRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=150%', // Determines the length of the scroll/pin
          scrub: 1,      // Smooth scrubbing 
          pin: true,
          anticipatePin: 1,
        },
      });

      // 1. Deep Space warp effect (Scale up the background)
      tl.to(
        starsRef.current,
        {
          scale: 1.5,
          opacity: 0.8,
          ease: 'power1.inOut',
        },
        0
      )
      // 2. Earth emerges and scales up towards the viewer
      .fromTo(
        earthRef.current,
        {
          yPercent: 40,
          scale: 0.8,
          opacity: 0.8,
        },
        {
          yPercent: 5,
          scale: 1.15,
          opacity: 1,
          ease: 'power2.out',
        },
        0
      )
      // 3. Logo rises from behind the Earth's horizon
      .fromTo(
        logoRef.current,
        {
          yPercent: 150,
          scale: 0.6,
          opacity: 0,
        },
        {
          yPercent: -40,
          scale: 1,
          opacity: 1,
          ease: 'back.out(1.2)', // Adds a premium slight overshoot effect
        },
        0.2 // Starts slightly after the scroll begins
      );
    }, containerRef);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative flex h-screen w-full flex-col items-center justify-end overflow-hidden bg-[#030712]"
    >
      {/* Layer 0: Deep Space Starfield / Atmosphere */}
      <div
        ref={starsRef}
        className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#030712] to-black opacity-60 will-change-transform"
      />

      {/* Layer 1: Logo (z-10 - Behind Earth) */}
      <div
        ref={logoRef}
        className="absolute top-[35%] z-10 flex flex-col items-center justify-center pointer-events-none will-change-transform"
      >
        <Image
          src="/Asset 1@4x.png"
          alt="Company Logo"
          width={300}
          height={300}
          priority
          className="drop-shadow-[0_0_40px_rgba(59,130,246,0.6)]"
        />
      </div>

      {/* Layer 2: Earth Globe (z-20 - In Front of Logo) */}
      <div
        ref={earthRef}
        className="relative z-20 flex aspect-square w-[180vw] max-w-[1600px] items-start justify-center -mb-[60vw] md:-mb-[45vw] lg:-mb-[35vw] pointer-events-none will-change-transform"
      >
        {/* Atmosphere Glow Behind the SVG */}
        <div className="absolute inset-0 -z-10 rounded-full bg-cyan-500/20 blur-[100px]" />

        <Image
          src="/earth.svg"
          alt="Earth Horizon"
          fill
          priority
          className="object-contain object-top drop-shadow-[0_-15px_40px_rgba(56,189,248,0.25)]"
        />
      </div>
    </section>
  );
}