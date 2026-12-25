"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.adminLogin(email, password);
      localStorage.setItem("shobdeal_admin_token", res.token);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2EEE6] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#242321]/14 shadow-sm p-8 sm:p-10">
        <div className="flex items-center justify-between mb-8">
          <BrandLogo variant="dark" size="md" showSubtitle />
          <span className="inline-flex items-center gap-1 bg-[#29453F] text-[#F2EEE6] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
            <ShieldCheck className="h-3 w-3" /> Admin
          </span>
        </div>

        <h1 className="font-serif text-3xl text-[#242321]">
          Studio Management Portal
        </h1>
        <p className="mt-1.5 text-xs text-[#57544f]">
          Sign in to manage ShobDeal products, orders, gift customizations, and
          corporate inquiries.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#242321] mb-1.5">
              Admin Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shobdeal.bd"
              autoComplete="email"
              className="w-full border border-[#242321]/20 px-3.5 py-2.5 text-sm text-[#242321] focus:border-[#29453F] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#242321] mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              className="w-full border border-[#242321]/20 px-3.5 py-2.5 text-sm text-[#242321] focus:border-[#29453F] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-[#643940] bg-[#643940]/10 border border-[#643940]/25 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#242321]/12 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#57544f] hover:text-[#242321]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
