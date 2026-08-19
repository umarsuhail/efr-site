"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Reveal from "./Reveal";
import DownloadCVMenu from "./DownloadCVMenu";
import CriticalIcon from "./CriticalIcon";

const ACCENT_RED = "#E62429";
const ACCENT_BLUE = "#2B6CE8";
const TEXT_PRIMARY = "#F4E9E8";
const TEXT_SECONDARY = "rgba(244,233,232,0.78)";

export default function EarthPortal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const earthRef = useRef<HTMLImageElement>(null);
  const [earthRotation, setEarthRotation] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Scroll-driven animation
  const { scrollY } = useScroll();
  
  // Calculate scroll progress (0 at start, increases with scroll)
  // Trigger animation over ~600px of scroll
  const earthY = useTransform(scrollY, [0, 600], [0, -400]);
  const earthOpacity = useTransform(scrollY, [0, 400, 600], [1, 0.5, 0]);
  const earthScale = useTransform(scrollY, [0, 600], [1, 1.15]);
  const portalGlow = useTransform(scrollY, [0, 600], [1, 0.3]);
  const textOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  // Floating animation on initial load
  useEffect(() => {
    // Small hover-based Earth rotation on mouse move
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      const rotX = (y - 0.5) * 15;
      const rotY = (x - 0.5) * 15;
      
      if (earthRef.current) {
        earthRef.current.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-20 pb-16 overflow-hidden"
    >
      {/* Deep space background with parallax */}
      <div className="fixed inset-0 -z-10">
        {/* Space SVG background */}
        <div className="absolute inset-0 opacity-60">
          <svg
            viewBox="0 0 1462.26 1692.95"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.85) saturate(0.9)" }}
          >
            <defs>
              <linearGradient id="spaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0A0A12" />
                <stop offset="100%" stopColor="#1A1A2E" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#spaceGrad)" />
          </svg>
        </div>

        {/* Starfield effect */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)),
              radial-gradient(2px 2px at 60px 70px, #fff, rgba(0,0,0,0)),
              radial-gradient(1px 1px at 50px 50px, #ddd, rgba(0,0,0,0)),
              radial-gradient(1px 1px at 130px 80px, #fff, rgba(0,0,0,0)),
              radial-gradient(2px 2px at 90px 10px, #eee, rgba(0,0,0,0))
            `,
            backgroundRepeat: "repeat",
            backgroundSize: "200px 200px",
            animation: "twinkle 5s ease-in-out infinite",
          }}
        />

        {/* Gradient vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 60% at 10% 25%, rgba(230,36,41,0.12) 0%, transparent 60%),
              radial-gradient(ellipse 60% 50% at 90% 70%, rgba(43,108,232,0.10) 0%, transparent 55%)
            `,
          }}
        />
      </div>

      {/* Main content container */}
      <motion.div
        className="relative z-10 w-full px-4 sm:px-6 lg:px-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto">
          {/* Portal and text grid */}
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Text content with 3D gate effect */}
            <motion.div
              className="relative order-2 lg:order-1 flex flex-col gap-8"
              style={{ opacity: textOpacity }}
            >
              {/* Status pill */}
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center gap-2.5 self-start px-4 py-2 rounded-full"
                style={{
                  border: `1px solid rgba(230,36,41,0.4)`,
                  background: `rgba(230,36,41,0.12)`,
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                    style={{ background: ACCENT_RED }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ background: ACCENT_RED }}
                  />
                </span>
                <span className="text-sm font-medium" style={{ color: ACCENT_RED }}>
                  Available for opportunities
                </span>
              </motion.div>

              {/* Heading with 3D gate effect */}
              <motion.div variants={itemVariants} className="space-y-4">
                <p
                  className="text-sm font-semibold tracking-[0.18em] uppercase"
                  style={{ color: ACCENT_RED }}
                >
                  Exploring the Frontend Universe
                </p>

                {/* 3D Gate-like name presentation */}
                <div className="relative">
                  {/* Outer 3D frame effect */}
                  <div
                    className="absolute -inset-6 rounded-2xl opacity-40 blur-lg pointer-events-none"
                    style={{
                      background: `linear-gradient(135deg, ${ACCENT_RED}30 0%, ${ACCENT_BLUE}30 100%)`,
                    }}
                  />

                  {/* Inner text with layered shadow for depth */}
                  <h1
                    className="relative text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight"
                    style={{
                      color: TEXT_PRIMARY,
                      textShadow: `
                        0 0 30px ${ACCENT_RED}40,
                        0 0 60px ${ACCENT_BLUE}30,
                        2px 2px 4px rgba(0,0,0,0.8)
                      `,
                    }}
                  >
                    Umar{" "}
                    <span
                      className="block bg-clip-text text-transparent"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${ACCENT_RED} 0%, ${ACCENT_BLUE} 100%)`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        filter: "drop-shadow(0 0 15px rgba(230,36,41,0.3))",
                      }}
                    >
                      Suhail
                    </span>
                  </h1>
                </div>

                <p
                  className="text-lg md:text-xl font-medium leading-relaxed"
                  style={{ color: TEXT_SECONDARY }}
                >
                  Lead Frontend Engineer &amp; Application Developer
                </p>
              </motion.div>

              {/* CTA buttons */}
              <motion.div
                variants={itemVariants}
                className="flex gap-4 pt-4 flex-wrap"
              >
                <DownloadCVMenu />
                <CriticalIcon />
              </motion.div>
            </motion.div>

            {/* Right: 3D Earth Portal */}
            <motion.div
              className="relative order-1 lg:order-2 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              style={{
                opacity: textOpacity,
              }}
            >
              {/* Portal container with perspective */}
              <div
                className="relative"
                style={{
                  perspective: "1200px",
                  width: "360px",
                  height: "360px",
                }}
              >
                {/* Outer portal frame with glow */}
                <motion.div
                  ref={portalRef}
                  className="absolute inset-0 rounded-full border-2"
                  style={{
                    borderColor: ACCENT_RED,
                    boxShadow: `
                      0 0 30px ${ACCENT_RED}60,
                      0 0 60px ${ACCENT_BLUE}40,
                      inset 0 0 30px ${ACCENT_RED}20
                    `,
                    opacity: portalGlow,
                  }}
                />

                {/* Dark glass background inside portal */}
                <div
                  className="absolute inset-2 rounded-full overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, rgba(20,20,30,0.95) 0%, rgba(5,5,15,0.98) 100%)`,
                    boxShadow: "inset 0 0 40px rgba(0,0,0,0.8)",
                  }}
                >
                  {/* Earth inside portal */}
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      y: earthY,
                      scale: earthScale,
                    }}
                  >
                    <motion.img
                      ref={earthRef}
                      src="/images/earth.svg"
                      alt="Earth"
                      width={320}
                      height={320}
                      draggable={false}
                      className="w-full h-full object-contain filter drop-shadow-lg"
                      style={{
                        opacity: earthOpacity,
                        transformStyle: "preserve-3d",
                        transition: "transform 0.1s ease-out",
                      }}
                      onLoad={() => setIsLoaded(true)}
                    />
                  </motion.div>

                  {/* Portal inner light effect */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, rgba(230,36,41,0.1) 0%, transparent 50%)`,
                    }}
                  />
                </div>

                {/* Portal frame accent borders */}
                <div
                  className="absolute -inset-4 rounded-full opacity-30 pointer-events-none"
                  style={{
                    border: `1px solid ${ACCENT_BLUE}`,
                    boxShadow: `0 0 20px ${ACCENT_BLUE}40`,
                  }}
                />
              </div>

              {/* Floating particles around portal */}
              <div className="absolute -inset-20 pointer-events-none">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full"
                    style={{
                      left: `${20 + i * 15}%`,
                      top: `${10 + (i % 3) * 20}%`,
                      background: i % 2 === 0 ? ACCENT_RED : ACCENT_BLUE,
                      boxShadow: `0 0 10px ${i % 2 === 0 ? ACCENT_RED : ACCENT_BLUE}`,
                    }}
                    animate={{
                      y: [0, -30, 0],
                      opacity: [0.3, 0.8, 0.3],
                    }}
                    transition={{
                      duration: 4 + i * 0.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* CSS animations for starfield */}
      <style jsx>{`
        @keyframes twinkle {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.6;
          }
        }
      `}</style>
    </section>
  );
}
