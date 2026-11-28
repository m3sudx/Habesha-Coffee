import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import highlands from "@/assets/highlands.jpg";
import { btnPrimary } from "@/components/ui/styles";

export function Highlands() {
  return (
    <section className="bg-sand">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-14">
        <div className="relative aspect-3/2 overflow-hidden rounded-3xl shadow-md">
          <Image
            src={highlands}
            alt="Coffee trees with ripe red cherries on a misty Ethiopian hillside"
            fill
            sizes="(min-width: 768px) 560px, 100vw"
            placeholder="blur"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-center gap-4 text-center md:items-start md:text-left">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            <span className="h-px w-8 bg-terracotta" aria-hidden="true" />
            Our Origin
          </p>
          <h2 className="text-3xl font-medium sm:text-4xl">From Ethiopia&apos;s Rich Highlands</h2>
          <p className="max-w-xl text-lg">
            We source our beans from the finest coffee-growing regions, supporting local farmers and
            communities.
          </p>
          <Link href="/our-story" className={btnPrimary}>
            Our Story
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
