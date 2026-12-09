"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@shobdeal.bd");
  const [password, setPassword] = useState("ShobDeal@2026");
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
    <div className="min-h-screen bg-[#f6f5f2] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#e6e4df] shadow-sm p-8 sm:p-10">
        <div className="flex items-center justify-between mb-8">
          <BrandLogo variant="dark" size="md" showSubtitle />
          <span className="inline-flex items-center gap-1 bg-[#173530] text-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
            <ShieldCheck className="h-3 w-3" /> Admin
          </span>
        </div>

        <h1 className="font-serif text-3xl text-[#0a0a0a]">
          Studio Management Portal
        </h1>
        <p className="mt-1.5 text-xs text-[#6d6b66]">
          Sign in to manage ShobDeal products, orders, gift customizations, and
          corporate inquiries.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#0a0a0a] mb-1.5">
              Admin Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0a0a0a] mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
            />
          </div>

          <div className="bg-[#f5f0e8] border border-[#e5dccb] px-3.5 py-2.5 text-[11px] text-[#173530]">
            Default Studio Demo: <strong>admin@shobdeal.bd</strong> /{" "}
            <strong>ShobDeal@2026</strong>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#173530] hover:bg-[#102723] text-white py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#efede8] text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#5c5c58] hover:text-[#0a0a0a]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
