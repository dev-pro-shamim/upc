export type PackageId = "starter" | "growth" | "enterprise";

export interface UpcPackage {
  id: PackageId;
  name: string;
  tierLabel: string;
  priceUsd: number;
  taxUsd: number;
  totalUsd: number;
  validity: "LIFETIME";
  upcCountLabel: string;
  featured?: boolean;
  summary: string;
  features: string[];
  comparison: {
    catalogScale: string;
    amazonSupport: string;
    certificateTurnaround: string;
    accountAdvisory: string;
  };
}

export const FIXED_TAX_USD = 30;

export const UPC_PACKAGES: Record<PackageId, UpcPackage> = {
  starter: {
    id: "starter",
    name: "Starter LIFETIME",
    tierLabel: "Essential Catalog",
    priceUsd: 750,
    taxUsd: FIXED_TAX_USD,
    totalUsd: 780,
    validity: "LIFETIME",
    upcCountLabel: "Up to 100 UPC-A Codes",
    summary: "Ideal for emerging private-label sellers launching core SKUs on Amazon and regional retail.",
    features: [
      "LIFETIME UPC code authorization",
      "Suitable for eligible product listings",
      "Order assistance & verification",
      "Standard digital registry export",
    ],
    comparison: {
      catalogScale: "Lower capacity (up to 100 SKUs)",
      amazonSupport: "Standard listing guidance",
      certificateTurnaround: "24-48 hours",
      accountAdvisory: "Email order desk",
    },
  },
  growth: {
    id: "growth",
    name: "Growth LIFETIME",
    tierLabel: "Most Popular",
    priceUsd: 899,
    taxUsd: FIXED_TAX_USD,
    totalUsd: 929,
    validity: "LIFETIME",
    upcCountLabel: "Up to 1,000 UPC-A Codes",
    featured: true,
    summary: "Balanced multi-variation capacity with priority catalog review for scaling international brands.",
    features: [
      "LIFETIME UPC code authorization",
      "Suitable for eligible product listings",
      "Priority order assistance & QA",
      "Multi-marketplace CSV & PDF pack",
    ],
    comparison: {
      catalogScale: "Higher capacity (up to 1,000 SKUs)",
      amazonSupport: "Priority variation & bundle review",
      certificateTurnaround: "12-24 hours",
      accountAdvisory: "Dedicated specialist",
    },
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise LIFETIME",
    tierLabel: "High Volume",
    priceUsd: 999,
    taxUsd: FIXED_TAX_USD,
    totalUsd: 1029,
    validity: "LIFETIME",
    upcCountLabel: "Up to 10,000 UPC-A Codes",
    summary: "Maximum catalog headroom for multi-brand portfolios, distributors, and omnichannel retail.",
    features: [
      "LIFETIME UPC code authorization",
      "Suitable for eligible product listings",
      "Dedicated onboarding & audit assistance",
      "Custom batch manifests & compliance pack",
    ],
    comparison: {
      catalogScale: "Highest capacity (up to 10,000 SKUs)",
      amazonSupport: "Full catalog & brand-audit support",
      certificateTurnaround: "Same-day priority",
      accountAdvisory: "Direct senior desk",
    },
  },
};

export const PACKAGE_LIST: UpcPackage[] = [
  UPC_PACKAGES.starter,
  UPC_PACKAGES.growth,
  UPC_PACKAGES.enterprise,
];
