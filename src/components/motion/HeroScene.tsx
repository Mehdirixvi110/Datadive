"use client";

import dynamic from "next/dynamic";

/**
 * Client-only loader for the Three.js hero scene. Code-split so three.js never
 * blocks the first paint of the headline and CTAs.
 */
export const HeroScene = dynamic(
  () => import("./DataOcean").then((m) => m.DataOcean),
  { ssr: false, loading: () => null },
);
