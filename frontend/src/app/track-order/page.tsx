"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Search, Truck } from "lucide-react";
import { api, formatBDT } from "@/lib/api";
import type { Order } from "@/types";

const STEPS = [
  { key: "pending", label: "Order Received" },
  { key: "confirmed", label: "Confirmed" },
  { key: "crafting", label: "Framing & Packaging" },
  { key: "shipped", label: "In Transit" },
  { key: "delivered", label: "Delivered" },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = async (orderCode: string) => {
    if (!orderCode.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.trackOrder(orderCode.trim());
      setOrder(res);
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof Error
          ? err.message
          : "No order found with that reference code."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      lookup(initialCode);
    }
  }, [initialCode]);

  const currentIdx = order
    ? STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-8 py-14">
      <div className="text-center mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
          ShobDeal Dispatch
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#0a0a0a] mt-2">
          Track Your Order
        </h1>
        <p className="mt-2 text-xs text-[#6d6b66]">
          Enter your order code (e.g.,{" "}
          <button
            type="button"
            onClick={() => {
              setCode("SD-2612-1042");
              lookup("SD-2612-1042");
            }}
            className="underline font-mono text-[#173530] cursor-pointer"
          >
            SD-2612-1042
          </button>
          ) to inspect live framing and delivery progress.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(code);
        }}
        className="flex gap-2 mb-10"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#7c7972] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Order Reference (e.g., SD-2612-1042)"
            className="w-full border border-[#dcdad4] pl-10 pr-4 py-3 text-sm focus:border-[#173530] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#173530] hover:bg-[#102723] text-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
        >
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="border border-red-200 bg-red-50 p-4 text-xs text-red-700 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="border border-[#e6e4df] bg-white p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efede8] pb-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6d6b66]">
                Order Reference
              </p>
              <p className="font-mono text-lg font-bold text-[#0a0a0a]">
                {order.orderCode}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6d6b66]">
                Current Status
              </p>
              <span className="inline-block mt-1 bg-[#173530] text-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">
                {order.status}
              </span>
            </div>
          </div>

          {order.status === "cancelled" ? (
            <p className="text-xs text-red-700 bg-red-50 p-4">
              This order has been cancelled. Contact info.shobdeal@gmail.com for
              assistance.
            </p>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((st, idx) => {
                const done = currentIdx >= idx;
                return (
                  <div key={st.key} className="text-center">
                    <div
                      className={`mx-auto h-8 w-8 rounded-full flex items-center justify-center mb-2 ${
                        done
                          ? "bg-[#173530] text-white"
                          : "bg-[#f3f1ec] text-[#9b9890]"
                      }`}
                    >
                      {idx === 3 ? (
                        <Truck className="h-4 w-4" />
                      ) : idx === 4 ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Package className="h-4 w-4" />
                      )}
                    </div>
                    <p
                      className={`text-[10px] sm:text-[11px] font-medium ${
                        done ? "text-[#0a0a0a]" : "text-[#9b9890]"
                      }`}
                    >
                      {st.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3 border-t border-[#efede8] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0a0a0a]">
              Items in Order
            </h3>
            {order.items.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between text-xs py-2 border-b border-[#f6f5f2]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={it.imageUrl || "/images/shobdeal/cover-gallery.jpg"}
                    alt={it.title}
                    className="h-12 w-10 object-cover bg-[#f6f5f2]"
                  />
                  <div>
                    <p className="font-medium text-[#0a0a0a]">{it.title}</p>
                    <p className="text-[#6d6b66]">
                      {it.finish} · {it.sizeLabel} × {it.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold">
                  {formatBDT(it.unitPrice * it.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-semibold pt-2">
              <span>Total Paid / Payable</span>
              <span className="text-[#173530]">{formatBDT(order.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-8 py-16 text-xs text-[#6d6b66]">
          Loading tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
