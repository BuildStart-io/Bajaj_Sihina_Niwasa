import { describe, it, expect } from "vitest";
import { normalizePricingDetails } from "@/components/products/PricingDetailsEditor";

describe("normalizePricingDetails", () => {
  it("returns empty leasing_tiers for null or invalid input", () => {
    expect(normalizePricingDetails(null)).toEqual({ leasing_tiers: [] });
    expect(normalizePricingDetails([])).toEqual({ leasing_tiers: [] });
    expect(normalizePricingDetails("invalid")).toEqual({ leasing_tiers: [] });
  });

  it("normalizes fees, notes, and tier rows properly", () => {
    const result = normalizePricingDetails({
      cash_reg_transport_fee: "20960",
      leasing_reg_fee: 12660,
      leasing_transport_fee: 12300,
      min_downpayment: 500000,
      tier_b_min_downpayment: 1134000,
      tier_a_note: "60% note",
      leasing_tiers: [
        {
          tier_type: "below_60",
          downpayment: 500000,
          deducted_from_price: 400000,
          loan_amount: 1489000,
          year_3: 64850,
          year_4: "55350",
          year_5: 50000,
        },
        {
          tier_type: "above_60",
          downpayment: 1134000,
          deducted_from_price: null,
          loan_amount: 820000,
          year_3: 30300,
          year_4: 24700,
          year_5: 21500,
        },
      ],
    });

    expect(result.cash_reg_transport_fee).toBe(20960);
    expect(result.leasing_reg_fee).toBe(12660);
    expect(result.leasing_transport_fee).toBe(12300);
    expect(result.tier_a_note).toBe("60% note");
    expect(result.leasing_tiers).toHaveLength(2);
    expect(result.leasing_tiers?.[0]).toMatchObject({
      tier_type: "below_60",
      downpayment: 500000,
      deducted_from_price: 400000,
      loan_amount: 1489000,
      year_3: 64850,
      year_4: 55350,
      year_5: 50000,
    });
    expect(result.leasing_tiers?.[1].deducted_from_price).toBeNull();
  });
});
