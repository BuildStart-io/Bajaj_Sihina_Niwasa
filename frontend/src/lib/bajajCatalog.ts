import type { LeasingMatrixVariation, LeasingTier } from "@/components/products/LeasingPlanEditor";
import type { Variation } from "@/components/products/VariationEditor";

export interface BajajProductPreset {
  name: string;
  price: number;
  description: string;
  product_type: "physical";
  delivery_price: number;
  leasing_tiers: LeasingTier[];
}

export function isLeasingMatrix(v: unknown): v is LeasingMatrixVariation {
  return (
    typeof v === "object" &&
    v !== null &&
    (v as { type?: string }).type === "leasing_matrix" &&
    Array.isArray((v as { tiers?: unknown }).tiers)
  );
}

export function splitProductVariations(rawVariations: unknown): {
  leasingTiers: LeasingTier[];
  otherVariations: Variation[];
} {
  if (!Array.isArray(rawVariations)) {
    return { leasingTiers: [], otherVariations: [] };
  }

  let leasingTiers: LeasingTier[] = [];
  const otherVariations: Variation[] = [];

  for (const item of rawVariations) {
    if (isLeasingMatrix(item)) {
      leasingTiers = item.tiers;
    } else if (item && typeof item === "object" && "name" in item && Array.isArray((item as Variation).options)) {
      otherVariations.push(item as Variation);
    }
  }

  return { leasingTiers, otherVariations };
}

export function mergeProductVariations(
  leasingTiers: LeasingTier[],
  otherVariations: Variation[]
): unknown[] {
  const result: unknown[] = [];

  if (leasingTiers.length > 0) {
    const matrix: LeasingMatrixVariation = {
      name: "Leasing Plans",
      type: "leasing_matrix",
      tiers: leasingTiers,
    };
    result.push(matrix);
  }

  for (const v of otherVariations) {
    result.push(v);
  }

  return result;
}

export const BAJAJ_DEFAULT_PRODUCTS: BajajProductPreset[] = [
  {
    name: "Bajaj EFI",
    price: 2075000,
    description:
      "Bajaj EFI Three-Wheeler. Available for Cash purchase (LKR 2,075,000/-) or Leasing (3, 4, or 5 years).",
    product_type: "physical",
    delivery_price: 0,
    leasing_tiers: [
      { downpayment: 600000, year_3: 68500, year_4: 58500, year_5: 52900 },
      { downpayment: 700000, year_3: 64250, year_4: 54850, year_5: 49550 },
      { downpayment: 800000, year_3: 59850, year_4: 51150, year_5: 46200 },
      { downpayment: 900000, year_3: 55500, year_4: 47400, year_5: 42850 },
    ],
  },
  {
    name: "Bajaj Carburettor",
    price: 1889000,
    description:
      "Bajaj Carburettor Three-Wheeler. Available for Cash purchase (LKR 1,889,000/-) or Leasing (3, 4, or 5 years).",
    product_type: "physical",
    delivery_price: 0,
    leasing_tiers: [
      { downpayment: 600000, year_3: 60450, year_4: 51650, year_5: 46600 },
      { downpayment: 700000, year_3: 56200, year_4: 47900, year_5: 43300 },
      { downpayment: 800000, year_3: 51750, year_4: 44200, year_5: 39950 },
      { downpayment: 900000, year_3: 43100, year_4: 36750, year_5: 33200 },
    ],
  },
  {
    name: "Bajaj WeGo Electric Three-Wheeler",
    price: 2149000,
    description: [
      "Bajaj WeGo Electric Three-Wheeler. Cash Selling Price: LKR 2,149,000/-.",
      "Minimum Downpayment: LKR 1,175,000/-.",
      "Note for >60% Downpayment: Only 1 guarantor is required and no income proof is needed from the applicant.",
      "Finance Department contact for unconfirmed WeGo tiers: 0706 333 456 / 0760 123 432.",
    ].join("\n"),
    product_type: "physical",
    delivery_price: 0,
    leasing_tiers: [
      {
        downpayment: 1175000,
        year_3: "Call Finance Dept",
        year_4: "Call Finance Dept",
        year_5: "Call Finance Dept",
      },
      {
        downpayment: 1500000,
        year_3: "Call Finance Dept",
        year_4: "Call Finance Dept",
        year_5: 23050,
      },
      {
        downpayment: 1600000,
        year_3: "Call Finance Dept",
        year_4: "Call Finance Dept",
        year_5: 20400,
      },
    ],
  },
];
