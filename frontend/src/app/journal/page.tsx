"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { api } from "@/lib/api";
import { JOURNAL_ARTICLES, type JournalArticle } from "@/data/journal";

const JOURNAL_CATS = [
  "All",
  "Home Décor & Styling",
  "Gifting Guides",
  "Art & Meaning",
  "Customer Stories",
] as const;

export default function JournalPage() {
  const [articles, setArticles] = useState<JournalArticle[]>(JOURNAL_ARTICLES);
  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    api
      .getJournal()
      .then((res) => {
        if (res && res.length > 0) {
          setArticles(res as JournalArticle[]);
        }
      })
      .catch(() => {});
  }, []);

  const featured = articles.find((a) => a.featured) || articles[0];
  const latest = articles.slice(0, 4);
  const living = articles.filter((a) => a.category === "Home Décor & Styling");
  const gifting = articles.filter((a) => a.category === "Gifting Guides");
  const guides = articles.filter(
    (a) =>
      a.category === "Gifting Guides" ||
      a.subcategoryLabel.toLowerCase().includes("guide")
  );
  const inspiration = articles.filter((a) => a.category === "Art & Meaning");
  const stories = articles.filter((a) => a.category === "Customer Stories");
  const mostRead = articles.filter((a) => a.mostRead);

  const filteredAll = useMemo(() => {
    return articles.filter((a) => {
      const catMatch = selectedCat === "All" || a.category === selectedCat;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.subcategoryLabel.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [articles, selectedCat, query]);

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      {/* Publication Masthead */}
      <section className="border-b border-[#242321]/14 py-12 sm:py-16 px-4 sm:px-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
          ShobDeal Editorial Publication
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-[#242321] mt-2">
          The Journal
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-sm text-[#57544f] leading-relaxed">
          Notes on architectural framing, sacred calligraphy, thoughtful gifting,
          and living with quiet craft in Bangladesh.
        </p>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12 space-y-16">
        {/* 1. Featured Story */}
        <section>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold mb-4">
            01 · Featured Story
          </p>
          <Link
            href={`/journal/${featured.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 bg-[#EAE4D8] border border-[#242321]/12 overflow-hidden"
          >
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden">
              <img
                src={featured.imageUrl}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                {featured.category} · {featured.date}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2 group-hover:text-[#29453F] transition-colors">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm text-[#57544f] leading-relaxed">
                {featured.excerpt}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#29453F]">
                Read Featured Story <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </section>

        {/* 2. Latest Articles */}
        <ArticleRow
          eyebrow="02 · Latest Articles"
          title="Recent Dispatches"
          articles={latest}
        />

        {/* 3. Living & Styling */}
        <ArticleRow
          eyebrow="03 · Living & Styling"
          title="Interiors, Frames & Gallery Proportions"
          articles={living}
        />

        {/* 4. The Art of Gifting */}
        <ArticleRow
          eyebrow="04 · The Art of Gifting"
          title="Presentation, Hampers & Occasion Notes"
          articles={gifting.slice(0, 4)}
        />

        {/* 5. Buying Guides */}
        <ArticleRow
          eyebrow="05 · Buying Guides"
          title="Practical Guides for Frames, Pantry & Books"
          articles={guides.slice(0, 4)}
        />

        {/* 6. Stories & Inspiration */}
        <ArticleRow
          eyebrow="06 · Stories & Inspiration"
          title="Art, Calligraphy & Meaning"
          articles={inspiration}
        />

        {/* 7. Customer Stories & 8. Most Read (Clean Editorial Split) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#242321]/14 pt-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
              07 · Customer Stories
            </p>
            <h2 className="font-serif text-3xl text-[#242321] mt-1 mb-5">
              Homes &amp; Teams Styled with ShobDeal
            </h2>
            {stories.map((st) => (
              <Link
                key={st.slug}
                href={`/journal/${st.slug}`}
                className="group block bg-[#EAE4D8] border border-[#242321]/12 overflow-hidden"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={st.imageUrl}
                    alt={st.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#643940] font-semibold">
                    {st.date} · {st.readTime}
                  </p>
                  <h3 className="font-serif text-2xl text-[#242321] mt-1 group-hover:text-[#29453F]">
                    {st.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#57544f] leading-relaxed">
                    {st.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              08 · Most Read
            </p>
            <h2 className="font-serif text-3xl text-[#242321] mt-1 mb-5">
              Reader Favourites
            </h2>
            <div className="divide-y divide-[#242321]/14 border-t border-b border-[#242321]/14">
              {mostRead.map((art, i) => (
                <Link
                  key={art.slug}
                  href={`/journal/${art.slug}`}
                  className="group flex items-start gap-5 py-5"
                >
                  <span className="font-serif text-2xl text-[#29453F] shrink-0 w-8">
                    0{i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#57544f]">
                      {art.category} · {art.readTime}
                    </p>
                    <h3 className="font-serif text-xl text-[#242321] mt-1 group-hover:text-[#29453F] transition-colors">
                      {art.title}
                    </h3>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#29453F] shrink-0 mt-2 opacity-60 group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Explore All Articles (Search + Category Filter) */}
        <section className="border-t border-[#242321]/14 pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
                09 · Explore All Articles
              </p>
              <h2 className="font-serif text-3xl text-[#242321] mt-1">
                Complete Archive ({filteredAll.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-[#57544f] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="border border-[#242321]/20 bg-white pl-9 pr-3 py-2 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {JOURNAL_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                  selectedCat === cat
                    ? "bg-[#29453F] text-[#F2EEE6]"
                    : "bg-[#EAE4D8] text-[#242321] hover:bg-[#29453F]/15"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredAll.length === 0 ? (
            <div className="py-14 text-center bg-[#EAE4D8]/60 border border-[#242321]/12">
              <BookOpen className="h-6 w-6 text-[#29453F] mx-auto mb-2" />
              <p className="font-serif text-2xl">No articles matched</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredAll.map((art) => (
                <ArticleCard key={art.slug} article={art} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ArticleRow({
  eyebrow,
  title,
  articles,
}: {
  eyebrow: string;
  title: string;
  articles: JournalArticle[];
}) {
  return (
    <section className="border-t border-[#242321]/14 pt-12">
      <div className="mb-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
          {eyebrow}
        </p>
        <h2 className="font-serif text-3xl text-[#242321] mt-1">{title}</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((art) => (
          <ArticleCard key={art.slug} article={art} />
        ))}
      </div>
    </section>
  );
}

function ArticleCard({ article }: { article: JournalArticle }) {
  return (
    <Link href={`/journal/${article.slug}`} className="group block">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
        <img
          src={article.imageUrl}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-[#643940] font-semibold">
        {article.subcategoryLabel} · {article.readTime}
      </p>
      <h3 className="font-serif text-xl text-[#242321] mt-1 group-hover:text-[#29453F] leading-snug">
        {article.title}
      </h3>
      <p className="mt-1.5 text-xs text-[#57544f] line-clamp-2 leading-relaxed">
        {article.excerpt}
      </p>
    </Link>
  );
}
