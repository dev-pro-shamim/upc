"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ShieldCheck,
  Barcode,
  FileDown,
  Search,
  Sparkles,
  Globe2,
  Layers,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { CheckoutModal } from "@/components/CheckoutModal";
import { PACKAGE_LIST, PackageId, UPC_PACKAGES } from "@/lib/packages";
import { computeUpcACheckDigit, isValidUpcA } from "@/lib/barcode";
import { buildOrderReceiptPdfBytes, OrderReceiptData } from "@/lib/pdfReceipt";

type TabKey = "overview" | "compare" | "visibility" | "portal" | "compliance";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [selectedPkg, setSelectedPkg] = useState<PackageId>("growth");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orders, setOrders] = useState<OrderReceiptData[]>([]);
  const [portalQuery, setPortalQuery] = useState("");
  const [skuInput, setSkuInput] = useState(250);
  const [upcSample, setUpcSample] = useState("036000291452");
  const [callbackEmail, setCallbackEmail] = useState("");
  const [callbackSent, setCallbackSent] = useState(false);

  const recommendedPkgId: PackageId =
    skuInput <= 100 ? "starter" : skuInput <= 1000 ? "growth" : "enterprise";

  const checkDigit = useMemo(() => computeUpcACheckDigit(upcSample), [upcSample]);
  const validUpc = useMemo(() => isValidUpcA(upcSample), [upcSample]);

  const filteredOrders = useMemo(() => {
    const q = portalQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.brandName.toLowerCase().includes(q)
    );
  }, [orders, portalQuery]);

  const openCheckoutWith = (pkgId: PackageId) => {
    setSelectedPkg(pkgId);
    setCheckoutOpen(true);
  };

  const downloadPdf = (order: OrderReceiptData) => {
    const bytes = buildOrderReceiptPdfBytes(order);
    const buffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(buffer).set(bytes);
    const blob = new Blob([buffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.orderNumber}-receipt.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-white text-navy-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <BrandLogo />
          <nav className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
            {(
              [
                ["overview", "Overview"],
                ["compare", "Packages & Compare"],
                ["visibility", "Barcode Visibility"],
                ["portal", `Client Portal (${orders.length})`],
                ["compliance", "FAQ & Compliance"],
              ] as [TabKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`rounded-lg px-3.5 py-2 transition ${
                  activeTab === key
                    ? "bg-navy-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => openCheckoutWith(selectedPkg)}
            className="rounded-xl bg-gradient-to-r from-navy-900 to-navy-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
          >
            Order Now
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        {activeTab === "overview" && (
          <div className="space-y-16">
            {/* Hero */}
            <section className="grid items-center gap-10 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 p-8 md:grid-cols-12 md:p-12">
              <div className="space-y-6 md:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-800">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  LIFETIME ACCESS • OFFLINE ORDER REQUEST
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">
                  Get Your UPC Codes for Amazon &amp; Retail
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                  Choose the right UPC package for your business and submit your order in minutes.
                  Every package includes a fixed $30 tax breakdown and manual offline confirmation
                  with zero payment gateways.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openCheckoutWith(selectedPkg)}
                    className="rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-navy-800"
                  >
                    Order Now — {UPC_PACKAGES[selectedPkg].name}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("compare")}
                    className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    Compare All Packages
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>UPC-A RETAIL SPECIFICATION</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">
                      LIFETIME
                    </span>
                  </div>
                  <div className="mt-4 flex h-28 items-center justify-center rounded-xl bg-slate-50 px-4">
                    <svg viewBox="0 0 220 84" className="h-20 w-full text-navy-900" aria-label="UPC barcode illustration">
                      {[2,2,1,3,1,2,1,1,3,2,1,2,3,1,1,2,2,1,3,1,2,1,2,3,1,1,2,3,1,2,1,1,2,2,3,1,2].map(
                        (w, idx) => (
                          <rect
                            key={idx}
                            x={12 + idx * 5.2}
                            y={8}
                            width={w * 1.4}
                            height={54}
                            fill="currentColor"
                          />
                        )
                      )}
                      <text x="110" y="78" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">
                        0 36000 29145 2
                      </text>
                    </svg>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <div className="font-bold text-navy-900">12-Digit</div>
                      <div className="text-slate-500">UPC-A Format</div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <div className="font-bold text-navy-900">$30 Tax</div>
                      <div className="text-slate-500">Flat Breakdown</div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <div className="font-bold text-navy-900">PDF Receipt</div>
                      <div className="text-slate-500">Instant Export</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Pricing Cards */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-navy-900">LIFETIME UPC Packages</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Each package adds a fixed $30 tax and submits an offline order request.
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {PACKAGE_LIST.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col justify-between rounded-2xl border p-7 transition ${
                      pkg.featured
                        ? "border-navy-900 bg-gradient-to-b from-blue-50/70 to-white shadow-xl ring-2 ring-navy-900"
                        : "border-slate-200 bg-white shadow-sm hover:border-navy-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-bold tracking-wide text-white">
                          LIFETIME
                        </span>
                        <span className="text-xs font-semibold text-navy-700">{pkg.tierLabel}</span>
                      </div>
                      <h3 className="mt-4 text-2xl font-bold text-navy-900">{pkg.name}</h3>
                      <p className="mt-2 text-sm text-slate-600">{pkg.summary}</p>

                      <div className="mt-6 rounded-xl bg-slate-50 p-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-3xl font-bold text-navy-900">
                            ${pkg.priceUsd.toLocaleString()}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            + ${pkg.taxUsd} Tax
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-navy-800">
                          Total: ${pkg.totalUsd.toLocaleString()}
                        </div>
                      </div>

                      <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                        {pkg.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openCheckoutWith(pkg.id)}
                      className={`mt-8 w-full rounded-xl py-3 text-sm font-semibold transition ${
                        pkg.featured
                          ? "bg-navy-900 text-white hover:bg-navy-800"
                          : "border border-navy-900 text-navy-900 hover:bg-slate-50"
                      }`}
                    >
                      Order Now
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "compare" && (
          <div className="space-y-10">
            <div>
              <h1 className="text-3xl font-bold text-navy-900">Package Comparison &amp; Capacity Estimator</h1>
              <p className="mt-1 text-sm text-slate-600">
                Compare where each LIFETIME package offers lower or higher SKU capacity, support, and
                total pricing including the $30 tax.
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Interactive SKU Capacity Estimator</h2>
                  <p className="text-sm text-slate-600">
                    Slide your estimated catalog size: <strong>{skuInput.toLocaleString()} SKUs</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openCheckoutWith(recommendedPkgId)}
                  className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Order {UPC_PACKAGES[recommendedPkgId].name}
                </button>
              </div>
              <input
                type="range"
                min={10}
                max={10000}
                step={10}
                value={skuInput}
                onChange={(e) => setSkuInput(Number(e.target.value))}
                className="mt-4 w-full accent-navy-900"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-4">Feature</th>
                    {PACKAGE_LIST.map((p) => (
                      <th key={p.id} className="px-5 py-4 text-navy-900">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-medium">Validity</td>
                    {PACKAGE_LIST.map((p) => (
                      <td key={p.id} className="px-5 py-4 font-semibold text-emerald-700">
                        {p.validity}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-medium">Base + $30 Tax Total</td>
                    {PACKAGE_LIST.map((p) => (
                      <td key={p.id} className="px-5 py-4 font-bold text-navy-900">
                        ${p.priceUsd} + ${p.taxUsd} = ${p.totalUsd.toLocaleString()}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-medium">Catalog Scale</td>
                    {PACKAGE_LIST.map((p) => (
                      <td key={p.id} className="px-5 py-4">
                        {p.comparison.catalogScale}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-medium">Amazon Support</td>
                    {PACKAGE_LIST.map((p) => (
                      <td key={p.id} className="px-5 py-4">
                        {p.comparison.amazonSupport}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-medium">Certificate Turnaround</td>
                    {PACKAGE_LIST.map((p) => (
                      <td key={p.id} className="px-5 py-4">
                        {p.comparison.certificateTurnaround}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "visibility" && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-navy-900">Barcode Visibility &amp; Check-Digit Studio</h1>
              <p className="mt-1 text-sm text-slate-600">
                Verify 12-digit UPC-A check digits, quiet zones, and contrast readiness before retail
                packaging production.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-6 space-y-4">
                <label className="block text-sm font-semibold text-navy-900">
                  Enter 11 or 12 UPC-A Digits
                </label>
                <input
                  type="text"
                  value={upcSample}
                  onChange={(e) => setUpcSample(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-base"
                />
                <div className="rounded-xl bg-slate-50 p-4 text-sm space-y-1">
                  <div>
                    Calculated Check Digit: <strong>{checkDigit ?? "Enter 11-12 digits"}</strong>
                  </div>
                  <div>
                    12-Digit Validation:{" "}
                    <strong className={validUpc ? "text-emerald-700" : "text-amber-700"}>
                      {validUpc ? "Valid UPC-A Checksum" : "Needs valid 12-digit checksum"}
                    </strong>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-6 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-navy-900">
                  <Barcode className="h-5 w-5" />
                  Print Visibility Standards
                </div>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>• Minimum 300 DPI vector export for thermal and offset labels.</li>
                  <li>• Clear left and right quiet zones to prevent scanner truncation.</li>
                  <li>• High dark-on-light contrast (avoid low-contrast metallic foils).</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "portal" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-navy-900">Client Portal</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Displays only the order requests you submit during this session—no pre-loaded or
                  dummy records.
                </p>
              </div>
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={portalQuery}
                  onChange={(e) => setPortalQuery(e.target.value)}
                  placeholder="Search reference, brand, email"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-4 text-sm"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                <p className="text-base font-semibold text-navy-900">No submitted orders yet</p>
                <p className="mt-1 text-sm text-slate-600">
                  Submit a UPC package order request to view your record and download your PDF
                  receipt here.
                </p>
                <button
                  type="button"
                  onClick={() => openCheckoutWith(selectedPkg)}
                  className="mt-5 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Order Now
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-navy-900">{order.orderNumber}</span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {order.orderStatus}
                        </span>
                      </div>
                      <div className="text-slate-700">
                        {order.fullName} • <strong>{order.brandName}</strong> • {order.email}
                      </div>
                      <div className="text-xs text-slate-500">
                        {order.packageName} (LIFETIME) • Total: ${order.totalAmount.toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadPdf(order)}
                      className="inline-flex items-center gap-2 rounded-xl border border-navy-900 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      <FileDown className="h-4 w-4" />
                      Download PDF Receipt
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "compliance" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-navy-900">FAQ &amp; Compliance</h1>
              <p className="mt-1 text-sm text-slate-600">
                Transparent policies for offline order requests, tax calculation, and independence.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-6 space-y-2">
                <div className="flex items-center gap-2 font-bold text-navy-900">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Zero Payment Gateways
                </div>
                <p className="text-sm text-slate-600">
                  Barcode Global does not process credit cards, PayPal, Stripe, RedotPay, or
                  cryptocurrency online. Orders are confirmed manually via offline/cash arrangement.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-6 space-y-2">
                <div className="flex items-center gap-2 font-bold text-navy-900">
                  <Globe2 className="h-5 w-5 text-navy-700" />
                  Independent Service Disclosure
                </div>
                <p className="text-sm text-slate-600">
                  Barcode Global is an independent UPC ordering and catalog-assistance platform and
                  is not affiliated with, endorsed by, or an official portal of GS1.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-6 space-y-2">
                <div className="flex items-center gap-2 font-bold text-navy-900">
                  <Layers className="h-5 w-5 text-navy-700" />
                  Fixed $30 Tax Breakdown
                </div>
                <p className="text-sm text-slate-600">
                  $750 + $30 = $780 (Starter), $899 + $30 = $929 (Growth), and $999 + $30 = $1,029
                  (Enterprise). Server-side pricing enforces totals.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 4-Column Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-xs leading-relaxed text-slate-600">
              Independent international UPC ordering desk with LIFETIME packages and offline
              confirmation.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="font-bold text-navy-900">Packages</div>
            {PACKAGE_LIST.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openCheckoutWith(p.id)}
                className="block text-left text-slate-600 hover:text-navy-900"
              >
                {p.name} — ${p.totalUsd.toLocaleString()}
              </button>
            ))}
          </div>
          <div className="space-y-2 text-sm">
            <div className="font-bold text-navy-900">Navigation</div>
            <button type="button" onClick={() => setActiveTab("compare")} className="block text-slate-600 hover:text-navy-900">
              Compare Tiers
            </button>
            <button type="button" onClick={() => setActiveTab("visibility")} className="block text-slate-600 hover:text-navy-900">
              Barcode Visibility
            </button>
            <button type="button" onClick={() => setActiveTab("portal")} className="block text-slate-600 hover:text-navy-900">
              Client Portal
            </button>
            <button type="button" onClick={() => setActiveTab("compliance")} className="block text-slate-600 hover:text-navy-900">
              Compliance
            </button>
          </div>
          <div className="space-y-3 text-sm">
            <div className="font-bold text-navy-900">Offline Callback</div>
            {callbackSent ? (
              <p className="rounded-lg bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                Callback request noted. Our desk will reach out shortly.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (callbackEmail.trim()) setCallbackSent(true);
                }}
                className="flex gap-2"
              >
                <input
                  type="email"
                  required
                  value={callbackEmail}
                  onChange={(e) => setCallbackEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  Request
                </button>
              </form>
            )}
          </div>
        </div>
      </footer>

      <CheckoutModal
        isOpen={checkoutOpen}
        selectedPackageId={selectedPkg}
        onSelectPackage={setSelectedPkg}
        onClose={() => setCheckoutOpen(false)}
        onOrderCreated={(order) => {
          setOrders((prev) => [order, ...prev]);
        }}
      />
    </div>
  );
}
