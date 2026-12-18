"use client";

import React from "react";

export function BrandLogo() {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 text-white shadow-sm">
        <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
          <rect x="2" y="5" width="2" height="18" fill="currentColor" />
          <rect x="6" y="5" width="1" height="18" fill="currentColor" />
          <rect x="9" y="5" width="3" height="18" fill="currentColor" />
          <circle cx="20" cy="14" r="6.5" stroke="currentColor" strokeWidth="2" />
          <ellipse cx="20" cy="14" rx="3" ry="6.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-base font-bold tracking-tight text-navy-900">
          Barcode Global
        </div>
        <div className="text-[11px] font-medium text-slate-500">
          LIFETIME UPC Ordering
        </div>
      </div>
    </div>
  );
}
