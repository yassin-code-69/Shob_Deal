"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GIFTING_OCCASIONS } from "@/data/navigation";

export default function OccasionsPage() {
  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      <section className="border-b border-[#242321]/14 py-14 sm:py-20 px-4 sm:px-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
          Festive &amp; Occasion Gifting
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-[#242321] mt-2">
          Gifting Occasions
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-sm text-[#57544f] leading-relaxed">
          From sacred Ramadan nights and Eid mornings to Pohela Boishakh,
          Mother&apos;s Day, and family milestones—browse curated hampers and
          frames tailored to each occasion.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {GIFTING_OCCASIONS.map((occ) => (
            <Link
              key={occ.slug}
              href={occ.href}
              className="group bg-[#EAE4D8] border border-[#242321]/12 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={occ.imageUrl}
                    alt={occ.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                    {occ.seasonNote}
                  </p>
                  <h2 className="font-serif text-2xl text-[#242321] mt-1 group-hover:text-[#29453F]">
                    {occ.name}
                  </h2>
                  <p className="mt-2 text-xs text-[#57544f] leading-relaxed">
                    {occ.description}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#29453F] group-hover:underline">
                  Explore Collection <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
