"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Heart,
  LogOut,
  Mail,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBDT } from "@/lib/api";

const HOW_DID_YOU_FIND_US = [
  "Facebook",
  "Instagram",
  "TikTok",
  "Google Search",
  "Friend or Family Referral",
  "Corporate Gift Received",
  "Other",
];

export function GlobalModals() {
  const {
    activeModal,
    setActiveModal,
    userAccount,
    signInAccount,
    signOutAccount,
    wishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  // Sign In state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register / Club state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regSource, setRegSource] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);

  // Newsletter state
  const [newsEmail, setNewsEmail] = useState("");
  const [newsSource, setNewsSource] = useState("");
  const [newsDone, setNewsDone] = useState(false);

  const closeAll = () => {
    setActiveModal(null);
    setRegSuccess(false);
    setNewsDone(false);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    signInAccount({
      name: loginEmail.split("@")[0] || "ShobDeal Member",
      email: loginEmail.trim(),
      isClubMember: true,
    });
    closeAll();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;
    signInAccount({
      name: regName.trim(),
      email: regEmail.trim(),
      isClubMember: true,
    });
    setRegSuccess(true);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;
    setNewsDone(true);
  };

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAll}
            className="fixed inset-0 bg-[#242321]/55 backdrop-blur-[2px]"
          />

          {/* SIGN IN MODAL */}
          {activeModal === "signin" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative z-10 w-full max-w-md bg-[#F2EEE6] border border-[#242321]/15 p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeAll}
                className="absolute top-5 right-5 text-[#242321]/60 hover:text-[#242321] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              {userAccount ? (
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#29453F] text-[#F2EEE6] flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-serif text-2xl text-[#242321]">
                        {userAccount.name}
                      </p>
                      <p className="text-xs text-[#57544f]">
                        {userAccount.email} · ShobDeal Club Member
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#242321]/15 pt-4 space-y-2.5 text-xs">
                    <Link
                      href="/track-order"
                      onClick={closeAll}
                      className="block py-2 text-[#242321] hover:text-[#29453F] underline underline-offset-4"
                    >
                      Track Existing Orders
                    </Link>
                    <Link
                      href="/admin"
                      onClick={closeAll}
                      className="block py-2 text-[#242321] hover:text-[#29453F] underline underline-offset-4"
                    >
                      Studio Admin Portal
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      signOutAccount();
                      closeAll();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 border border-[#242321] text-[#242321] hover:bg-[#242321] hover:text-[#F2EEE6] py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
                    Account
                  </p>
                  <h2 className="font-serif text-3xl text-[#242321] mt-1">
                    Sign In to ShobDeal
                  </h2>
                  <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1.5">
                        Email Address
                      </label>
                      <input
                        required
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm text-[#242321] focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1.5">
                        Password
                      </label>
                      <input
                        required
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm text-[#242321] focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
                    >
                      Sign In
                    </button>
                  </form>
                  <div className="mt-5 pt-4 border-t border-[#242321]/15 flex items-center justify-between text-xs text-[#57544f]">
                    <span>New to ShobDeal?</span>
                    <button
                      type="button"
                      onClick={() => setActiveModal("register")}
                      className="font-semibold text-[#29453F] underline underline-offset-4 cursor-pointer"
                    >
                      Create Account / Join Club
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* REGISTER / SHOBDEAL CLUB MODAL */}
          {activeModal === "register" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative z-10 w-full max-w-md bg-[#F2EEE6] border border-[#242321]/15 p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeAll}
                className="absolute top-5 right-5 text-[#242321]/60 hover:text-[#242321] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              {regSuccess ? (
                <div className="text-center py-4 space-y-4">
                  <Sparkles className="h-8 w-8 text-[#29453F] mx-auto" />
                  <h2 className="font-serif text-3xl text-[#242321]">
                    Welcome to ShobDeal Club
                  </h2>
                  <p className="text-xs text-[#57544f] leading-relaxed">
                    Your account is active. Enjoy early access to seasonal frame
                    releases, gifting edits, and saved wishlists.
                  </p>
                  <button
                    type="button"
                    onClick={closeAll}
                    className="bg-[#29453F] text-[#F2EEE6] px-7 py-3 text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
                    ShobDeal Club
                  </p>
                  <h2 className="font-serif text-3xl text-[#242321] mt-1">
                    Create Your Account
                  </h2>
                  <p className="mt-1.5 text-xs text-[#57544f]">
                    Join ShobDeal Club for early seasonal editions, curated
                    gifting notes, and saved wishlists.
                  </p>
                  <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        Password *
                      </label>
                      <input
                        required
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        How Did You Find Us?
                      </label>
                      <select
                        value={regSource}
                        onChange={(e) => setRegSource(e.target.value)}
                        className="w-full bg-white border border-[#242321]/20 px-3 py-2.5 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
                      >
                        <option value="">Select an option</option>
                        {HOW_DID_YOU_FIND_US.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[11px] text-[#57544f]">
                      By joining, you agree to our{" "}
                      <Link
                        href="/privacy-policy"
                        onClick={closeAll}
                        className="underline text-[#29453F]"
                      >
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/terms-conditions"
                        onClick={closeAll}
                        className="underline text-[#29453F]"
                      >
                        Terms &amp; Conditions
                      </Link>
                      .
                    </p>
                    <button
                      type="submit"
                      className="w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
                    >
                      Join ShobDeal Club
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          )}

          {/* NEWSLETTER MODAL ("The ShobDeal Edit") */}
          {activeModal === "newsletter" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative z-10 w-full max-w-md bg-[#F2EEE6] border border-[#242321]/15 p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeAll}
                className="absolute top-5 right-5 text-[#242321]/60 hover:text-[#242321] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              {newsDone ? (
                <div className="text-center py-4 space-y-4">
                  <CheckCircle2 className="h-8 w-8 text-[#29453F] mx-auto" />
                  <h2 className="font-serif text-3xl text-[#242321]">
                    You&apos;re on The List
                  </h2>
                  <p className="text-xs text-[#57544f]">
                    Welcome to The ShobDeal Edit. Watch your inbox for our next
                    journal letter and seasonal collection release.
                  </p>
                  <button
                    type="button"
                    onClick={closeAll}
                    className="bg-[#29453F] text-[#F2EEE6] px-7 py-3 text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
                    <Mail className="h-3.5 w-3.5" />
                    Newsletter
                  </div>
                  <h2 className="font-serif text-3xl text-[#242321] mt-1">
                    The ShobDeal Edit
                  </h2>
                  <p className="mt-2 text-xs text-[#57544f] leading-relaxed">
                    Receive seasonal interior notes, new frame launches, and
                    curated occasion gifting guides directly in your inbox.
                  </p>
                  <form onSubmit={handleNewsletter} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={newsEmail}
                        onChange={(e) => setNewsEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm focus:border-[#29453F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57544f] mb-1">
                        How Did You Find Us?
                      </label>
                      <select
                        value={newsSource}
                        onChange={(e) => setNewsSource(e.target.value)}
                        className="w-full bg-white border border-[#242321]/20 px-3 py-2.5 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
                      >
                        <option value="">Select an option</option>
                        {HOW_DID_YOU_FIND_US.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          )}

          {/* WISHLIST DRAWER / MODAL */}
          {activeModal === "wishlist" && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="fixed inset-y-0 right-0 z-10 flex h-dvh w-full max-w-md flex-col bg-[#F2EEE6] shadow-2xl border-l border-[#242321]/15"
            >
              <div className="flex items-center justify-between border-b border-[#242321]/15 px-6 py-5 bg-[#F2EEE6]">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#643940]" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#242321]">
                    Saved Wishlist ({wishlist.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeAll}
                  className="p-1 text-[#242321]/60 hover:text-[#242321] cursor-pointer"
                  aria-label="Close wishlist"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {wishlist.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center py-12">
                    <Heart className="h-8 w-8 text-[#29453F] mb-3" />
                    <p className="font-serif text-2xl text-[#242321]">
                      Your wishlist is empty
                    </p>
                    <p className="mt-2 max-w-xs text-xs text-[#57544f]">
                      Save your favourite frames and hampers as you browse to
                      revisit them anytime.
                    </p>
                    <Link
                      href="/shop"
                      onClick={closeAll}
                      className="mt-6 bg-[#29453F] text-[#F2EEE6] px-6 py-3 text-xs uppercase tracking-[0.18em] font-semibold"
                    >
                      Browse Shop
                    </Link>
                  </div>
                ) : (
                  wishlist.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex gap-4 bg-white/70 border border-[#242321]/10 p-3.5"
                    >
                      <Link
                        href={`/products/${prod.slug}`}
                        onClick={closeAll}
                        className="h-24 w-20 shrink-0 overflow-hidden bg-[#EAE4D8]"
                      >
                        <img
                          src={
                            prod.images?.[0] ||
                            "/images/shobdeal/cover-gallery.jpg"
                          }
                          alt={prod.title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${prod.slug}`}
                              onClick={closeAll}
                              className="text-sm font-medium text-[#242321] hover:text-[#29453F] truncate"
                            >
                              {prod.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(prod)}
                              className="text-[#57544f] hover:text-[#643940] cursor-pointer"
                              aria-label="Remove from wishlist"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-xs font-semibold text-[#29453F] mt-1">
                            {formatBDT(prod.basePrice)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            addToCart({
                              productId: prod.id,
                              slug: prod.slug,
                              title: prod.title,
                              imageUrl:
                                prod.images?.[0] ||
                                "/images/shobdeal/cover-gallery.jpg",
                              finish: prod.finishes?.[0] || "Natural Wood",
                              sizeLabel: prod.sizes?.[0]?.label || "Standard",
                              unitPrice:
                                prod.sizes?.[0]?.price || prod.basePrice,
                              quantity: 1,
                              customNote: "",
                            });
                            closeAll();
                          }}
                          className="mt-2 inline-flex items-center justify-center gap-1.5 bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] cursor-pointer"
                        >
                          <ShoppingBag className="h-3 w-3" /> Move to Bag
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
