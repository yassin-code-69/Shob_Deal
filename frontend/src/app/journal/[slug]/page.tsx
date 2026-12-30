"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Share2 } from "lucide-react";
import { api } from "@/lib/api";
import { FormattedRichText } from "@/components/FormattedRichText";
import { JOURNAL_ARTICLES, type JournalArticle } from "@/data/journal";

export default function JournalArticlePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";

  const fallbackArticle =
    JOURNAL_ARTICLES.find((a) => a.slug === slug) || null;
  const fallbackRelated = JOURNAL_ARTICLES.filter((a) => a.slug !== slug).slice(
    0,
    3
  );

  const [article, setArticle] = useState<JournalArticle | null>(
    fallbackArticle
  );
  const [related, setRelated] = useState<JournalArticle[]>(fallbackRelated);
  const [loading, setLoading] = useState(!fallbackArticle);
  const [hasValidProduct, setHasValidProduct] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api
      .getJournalBySlug(slug)
      .then((res) => {
        setArticle(res.article as JournalArticle);
        setRelated((res.related || []) as JournalArticle[]);
      })
      .catch(() => {
        // fallback already set if present in static defaults
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!article?.relatedProductSlug) {
      setHasValidProduct(false);
      return;
    }
    api
      .getProductBySlug(article.relatedProductSlug)
      .then(() => setHasValidProduct(true))
      .catch(() => setHasValidProduct(false));
  }, [article?.relatedProductSlug]);

  if (loading && !article) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-[#57544f]">
        Loading Article...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#242321]">
          Article Not Found
        </h1>
        <Link
          href="/journal"
          className="mt-6 inline-block bg-[#29453F] text-[#F2EEE6] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
        >
          Back to The Journal
        </Link>
      </div>
    );
  }

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator
        .share({ title: article.title, url: window.location.href })
        .catch(() => {});
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  return (
    <article className="bg-[#F2EEE6] text-[#242321] py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#29453F] hover:underline mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> The Journal
        </Link>

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
          {article.category} · {article.date} · {article.readTime}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#242321] mt-2 leading-tight">
          {article.title}
        </h1>
        <p className="mt-4 text-base text-[#57544f] leading-relaxed">
          {article.excerpt}
        </p>

        <div className="mt-6 flex items-center justify-between border-y border-[#242321]/14 py-3 text-xs">
          <span className="text-[#57544f]">ShobDeal Editorial Desk</span>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-[#29453F] font-medium hover:underline cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" /> Share Article
          </button>
        </div>

        <div className="mt-8 aspect-[16/10] w-full overflow-hidden bg-[#EAE4D8]">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-8">
          {article.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#242321]">
                {sec.heading}
              </h2>
              <FormattedRichText text={sec.body} className="mt-3" />
            </section>
          ))}
        </div>

        {article.relatedProductSlug && hasValidProduct && (
          <div className="mt-12 bg-[#EAE4D8] border border-[#242321]/14 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                Featured Piece
              </p>
              <p className="font-serif text-2xl text-[#242321] mt-1">
                Explore the Featured ShobDeal Edition
              </p>
            </div>
            <Link
              href={`/products/${article.relatedProductSlug}`}
              className="inline-flex items-center gap-2 bg-[#29453F] text-[#F2EEE6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] shrink-0"
            >
              View Edition <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Related Stories */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 mt-20 pt-12 border-t border-[#242321]/14">
        <h2 className="font-serif text-3xl text-[#242321] mb-8">
          Related Stories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {related.map((r) => (
            <Link
              key={r.slug}
              href={`/journal/${r.slug}`}
              className="group block"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EAE4D8]">
                <img
                  src={r.imageUrl}
                  alt={r.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-[#643940] font-semibold">
                {r.category}
              </p>
              <h3 className="font-serif text-xl text-[#242321] mt-1 group-hover:text-[#29453F]">
                {r.title}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
