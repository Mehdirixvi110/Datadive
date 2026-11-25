"use client";

import dynamic from "next/dynamic";

/** Client-only, code-split loader for the full-page 3D world. */
export const WorldLoader = dynamic(
  () => import("@/components/world/DataWorld").then((m) => m.DataWorld),
  { ssr: false, loading: () => null },
);
