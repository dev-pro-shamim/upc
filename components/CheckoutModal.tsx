"use client";

import React, { useState } from "react";
import { X, ShieldCheck, CheckCircle2, FileDown } from "lucide-react";
import { PACKAGE_LIST, PackageId, UPC_PACKAGES } from "@/lib/packages";
import { buildOrderReceiptPdfBytes, OrderReceiptData } from "@/lib/pdfReceipt";

interface CheckoutModalProps {
  isOpen: boolean;
  selectedPackageId: PackageId;
  onSelectPackage: (id: PackageId) => void;
  onClose: () => void;
  onOrderCreated: (order: OrderReceiptData) => void;
}

export function CheckoutModal({
  isOpen,
  selectedPackageId,
  onSelectPackage,
  onClose,
  onOrderCreated,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [brandName, setBrandName] = useState("");
  const [amazonLink, setAmazonLink] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<OrderReceiptData | null>(null);

  if (!isOpen) return null;

  const pkg = UPC_PACKAGES[selectedPackageId];

  const handleDownloadPdf = (order: OrderReceiptData) => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim() || !brandName.trim() || !amazonLink.trim()) {
      setError("Please complete all required fields.");
      return;
    }
    if (!confirmed) {
      setError("Please confirm that the information provided is accurate.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          brandName,
          amazonLink,
          packageId: selectedPackageId,
          confirmed: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit order request.");
        setSubmitting(false);
        return;
      }

      const order: OrderReceiptData = {
        orderNumber: data.order.order_number,
        fullName: data.order.full_name,
        phone: data.order.phone,
        email: data.order.email,
        brandName: data.order.brand_name,
        amazonLink: data.order.amazon_link,
        packageName: data.order.package_name,
        productPrice: data.order.product_price,
        taxAmount: data.order.tax_amount,
        totalAmount: data.order.total_amount,
        orderStatus: data.order.order_status,
        createdAt: data.order.created_at,
      };

      setSubmittedOrder(order);
      onOrderCreated(order);
    } catch {
      setError("Network error while submitting your order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDone = () => {
    setSubmittedOrder(null);
    setFullName("");
    setPhone("");
    setEmail("");
    setBrandName("");
    setAmazonLink("");
    setConfirmed(false);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8">
        <button
          type="button"
          onClick={handleDone}
          aria-label="Close modal"
          className="absolute right-5 top-5 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
        >
          <X className="h-5 w-5" />
        </button>

        {submittedOrder ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-navy-900">Thank You for Your Order!</h2>
                <p className="text-sm text-slate-600">
                  Your UPC Code order request has been successfully submitted. Our team will review
                  your information and contact you shortly.
                </p>
              </div>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Order Reference</span>
                <p className="font-semibold text-navy-900">{submittedOrder.orderNumber}</p>
              </div>
              <div>
                <span className="text-slate-500">Selected Package</span>
                <p className="font-semibold text-navy-900">{submittedOrder.packageName} (LIFETIME)</p>
              </div>
              <div>
                <span className="text-slate-500">Full Name</span>
                <p className="font-semibold text-navy-900">{submittedOrder.fullName}</p>
              </div>
              <div>
                <span className="text-slate-500">Phone Number</span>
                <p className="font-semibold text-navy-900">{submittedOrder.phone}</p>
              </div>
              <div>
                <span className="text-slate-500">Email Address</span>
                <p className="font-semibold text-navy-900">{submittedOrder.email}</p>
              </div>
              <div>
                <span className="text-slate-500">Brand Name</span>
                <p className="font-semibold text-navy-900">{submittedOrder.brandName}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500">Amazon Product / Seller Link</span>
                <p className="break-all font-medium text-navy-800">{submittedOrder.amazonLink}</p>
              </div>
              <div className="sm:col-span-2 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="font-medium text-slate-700">
                  Total Amount (includes ${submittedOrder.taxAmount} tax)
                </span>
                <span className="text-lg font-bold text-navy-900">
                  ${submittedOrder.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => handleDownloadPdf(submittedOrder)}
                className="inline-flex items-center gap-2 rounded-xl border border-navy-900 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4" />
                Download PDF Receipt
              </button>
              <button
                type="button"
                onClick={handleDone}
                className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-navy-800">
                <ShieldCheck className="h-4 w-4" />
                Offline Order Request • No Payment Gateway
              </span>
              <h2 className="mt-2 text-2xl font-bold text-navy-900">Submit UPC Order Request</h2>
              <p className="text-sm text-slate-600">
                Settlement is coordinated manually after verification. No card, crypto, or external
                redirect occurs.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {PACKAGE_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPackage(item.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    selectedPackageId === item.id
                      ? "border-navy-900 bg-blue-50/70 ring-1 ring-navy-900"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="text-xs font-semibold uppercase text-navy-700">
                    {item.validity}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-navy-900">{item.name}</div>
                  <div className="text-xs text-slate-600">
                    ${item.priceUsd} + ${item.taxUsd} tax
                  </div>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@brand.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Northstar Goods"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-navy-900">
                  Amazon Product / Seller Link *
                </label>
                <input
                  type="url"
                  required
                  value={amazonLink}
                  onChange={(e) => setAmazonLink(e.target.value)}
                  placeholder="https://www.amazon.com/dp/..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>Selected Package</span>
                <span className="font-semibold text-navy-900">{pkg.name}</span>
              </div>
              <div className="mt-1 flex justify-between text-slate-700">
                <span>Product Price</span>
                <span>${pkg.priceUsd.toLocaleString()}</span>
              </div>
              <div className="mt-1 flex justify-between text-slate-700">
                <span>Fixed Tax</span>
                <span>${pkg.taxUsd}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-navy-900">
                <span>Final Total</span>
                <span>${pkg.totalUsd.toLocaleString()}</span>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-900"
              />
              <span>I confirm that the information provided is accurate.</span>
            </label>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-navy-900 to-navy-700 py-3.5 text-sm font-bold tracking-wide text-white shadow-md hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? "SUBMITTING ORDER..." : "SUBMIT ORDER"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
