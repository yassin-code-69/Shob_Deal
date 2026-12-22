import React from "react";
import Link from "next/link";

interface InfoSection {
  heading: string;
  body: string;
}

interface InfoPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  sections: InfoSection[];
}

export function InfoPageShell({
  eyebrow,
  title,
  subtitle,
  sections,
}: InfoPageShellProps) {
  return (
    <div className="bg-[#F2EEE6] text-[#242321] py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
          {eyebrow}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#242321] mt-2">
          {title}
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#57544f] leading-relaxed border-b border-[#242321]/14 pb-8">
          {subtitle}
        </p>

        <div className="mt-10 space-y-8">
          {sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-serif text-2xl text-[#242321]">
                {sec.heading}
              </h2>
              <p className="mt-2.5 text-sm text-[#242321]/85 leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[#242321]/14 flex flex-wrap gap-4 text-xs">
          <Link
            href="/shop"
            className="bg-[#29453F] text-[#F2EEE6] px-6 py-3 font-semibold uppercase tracking-[0.16em]"
          >
            Explore Shop
          </Link>
          <Link
            href="/contact"
            className="border border-[#242321]/30 text-[#242321] px-6 py-3 font-semibold uppercase tracking-[0.16em]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
