import Image from "next/image";
import type { Client } from "@/lib/types";

/**
 * Infinite, CSS-only logo marquee of client marks rendered as white
 * silhouettes (from /clients/mono/). Logos without a mono variant fall back
 * to the client's name. Pauses on hover; static under reduced motion.
 */
function monoSrc(client: Client): string | null {
  const url = client.logo?.url ?? "";
  const m = url.match(/^\/clients\/([^/]+\.png)$/);
  return m ? `/clients/mono/${m[1]}` : null;
}

export function LogoMarquee({ clients }: { clients: Client[] }) {
  const items = clients.filter((c) => c.visible !== false);
  if (items.length === 0) return null;
  const loop = [...items, ...items];

  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <ul className="flex w-max animate-marquee items-center gap-14 group-hover:[animation-play-state:paused] motion-reduce:animate-none md:gap-20">
        {loop.map((c, i) => {
          const src = monoSrc(c);
          return (
            <li
              key={`${c.id}-${i}`}
              aria-hidden={i >= items.length ? "true" : undefined}
              className="flex h-12 shrink-0 items-center opacity-60 transition-opacity hover:opacity-100"
            >
              {src ? (
                <Image
                  src={src}
                  alt={i >= items.length ? "" : c.name}
                  width={160}
                  height={56}
                  className="h-9 w-auto object-contain md:h-11"
                />
              ) : (
                <span className="whitespace-nowrap font-display text-h4 font-semibold text-text/80">
                  {c.name}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
