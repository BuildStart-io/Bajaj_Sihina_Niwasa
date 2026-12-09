import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

export type LeasingTierType = "below_60" | "above_60";

export interface LeasingTierRow {
  tier_type: LeasingTierType;
  downpayment: number;
  deducted_from_price: number | null;
  loan_amount: number;
  year_3: number | string | null;
  year_4: number | string | null;
  year_5: number | string | null;
}

export interface ProductPricingDetails {
  cash_reg_transport_fee?: number | null;
  leasing_reg_fee?: number | null;
  leasing_transport_fee?: number | null;
  min_downpayment?: number | null;
  tier_b_min_downpayment?: number | null;
  personal_loan_threshold?: number | null;
  tier_a_note?: string;
  tier_b_note?: string;
  personal_loan_note?: string;
  downpayment_deduction_note?: string;
  leasing_tiers?: LeasingTierRow[];
}

export function normalizePricingDetails(raw: unknown): ProductPricingDetails {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { leasing_tiers: [] };
  }
  const obj = raw as Record<string, unknown>;
  const tiers = Array.isArray(obj.leasing_tiers)
    ? obj.leasing_tiers
        .filter((t): t is Record<string, unknown> => !!t && typeof t === "object")
        .map((t) => ({
          tier_type: (t.tier_type === "above_60" ? "above_60" : "below_60") as LeasingTierType,
          downpayment: Number(t.downpayment) || 0,
          deducted_from_price:
            t.deducted_from_price === null || t.deducted_from_price === undefined || t.deducted_from_price === ""
              ? null
              : Number(t.deducted_from_price) || 0,
          loan_amount: Number(t.loan_amount) || 0,
          year_3: parseInstallment(t.year_3),
          year_4: parseInstallment(t.year_4),
          year_5: parseInstallment(t.year_5),
        }))
    : [];

  return {
    cash_reg_transport_fee: toNullableNumber(obj.cash_reg_transport_fee),
    leasing_reg_fee: toNullableNumber(obj.leasing_reg_fee),
    leasing_transport_fee: toNullableNumber(obj.leasing_transport_fee),
    min_downpayment: toNullableNumber(obj.min_downpayment),
    tier_b_min_downpayment: toNullableNumber(obj.tier_b_min_downpayment),
    personal_loan_threshold: toNullableNumber(obj.personal_loan_threshold),
    tier_a_note: typeof obj.tier_a_note === "string" ? obj.tier_a_note : "",
    tier_b_note: typeof obj.tier_b_note === "string" ? obj.tier_b_note : "",
    personal_loan_note: typeof obj.personal_loan_note === "string" ? obj.personal_loan_note : "",
    downpayment_deduction_note: typeof obj.downpayment_deduction_note === "string" ? obj.downpayment_deduction_note : "",
    leasing_tiers: tiers,
  };
}

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function parseInstallment(val: unknown): number | string | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : trimmed;
  }
  return null;
}

interface PricingDetailsEditorProps {
  pricingDetails: ProductPricingDetails;
  onChange: (next: ProductPricingDetails) => void;
  basePrice?: number;
}

export default function PricingDetailsEditor({
  pricingDetails,
  onChange,
  basePrice = 0,
}: PricingDetailsEditorProps) {
  const [showNotes, setShowNotes] = useState(false);
  const tiers = pricingDetails.leasing_tiers || [];

  const updateField = <K extends keyof ProductPricingDetails>(key: K, value: ProductPricingDetails[K]) => {
    onChange({ ...pricingDetails, [key]: value });
  };

  const addTierRow = (tierType: LeasingTierType) => {
    const newRow: LeasingTierRow = {
      tier_type: tierType,
      downpayment: 0,
      deducted_from_price: tierType === "below_60" ? 0 : null,
      loan_amount: 0,
      year_3: 0,
      year_4: 0,
      year_5: 0,
    };
    updateField("leasing_tiers", [...tiers, newRow]);
  };

  const removeTierRow = (index: number) => {
    updateField(
      "leasing_tiers",
      tiers.filter((_, i) => i !== index)
    );
  };

  const updateTierRow = (index: number, patch: Partial<LeasingTierRow>) => {
    updateField(
      "leasing_tiers",
      tiers.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  };

  const cashFee = pricingDetails.cash_reg_transport_fee || 0;
  const totalCash = basePrice > 0 ? basePrice + cashFee : 0;
  const leasingTotalFee = (pricingDetails.leasing_reg_fee || 0) + (pricingDetails.leasing_transport_fee || 0);

  return (
    <div className="space-y-4 rounded-lg border p-4 bg-muted/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <Label className="text-base font-semibold">Pricing &amp; Leasing Table</Label>
          <p className="text-xs text-muted-foreground">
            Registration/transport fees and 3/4/5-year leasing installment schedule
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => addTierRow("below_60")}>
            <Plus className="mr-1 h-3 w-3" />
            Add Tier A (&lt;60%)
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => addTierRow("above_60")}>
            <Plus className="mr-1 h-3 w-3" />
            Add Tier B (60%+)
          </Button>
        </div>
      </div>

      {/* Registration & Transport Fees + Thresholds */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Cash Reg. &amp; Transport (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.cash_reg_transport_fee ?? ""}
            onChange={(e) => updateField("cash_reg_transport_fee", toNullableNumber(e.target.value))}
            placeholder="20960"
            className="h-8 text-sm"
          />
          {totalCash > 0 && (
            <p className="text-[11px] text-muted-foreground">
              Total Cash: LKR {totalCash.toLocaleString()}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Leasing Reg. Fee (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.leasing_reg_fee ?? ""}
            onChange={(e) => updateField("leasing_reg_fee", toNullableNumber(e.target.value))}
            placeholder="12660"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Leasing Transport Fee (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.leasing_transport_fee ?? ""}
            onChange={(e) => updateField("leasing_transport_fee", toNullableNumber(e.target.value))}
            placeholder="12300"
            className="h-8 text-sm"
          />
          {leasingTotalFee > 0 && (
            <p className="text-[11px] text-muted-foreground">
              Total Leasing Fees: LKR {leasingTotalFee.toLocaleString()}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Min Down Payment (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.min_downpayment ?? ""}
            onChange={(e) => updateField("min_downpayment", toNullableNumber(e.target.value))}
            placeholder="500000"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">60%+ Tier B Min DP (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.tier_b_min_downpayment ?? ""}
            onChange={(e) => updateField("tier_b_min_downpayment", toNullableNumber(e.target.value))}
            placeholder="1134000"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Personal Loan Threshold (LKR)</Label>
          <Input
            type="number"
            step="1"
            value={pricingDetails.personal_loan_threshold ?? ""}
            onChange={(e) => updateField("personal_loan_threshold", toNullableNumber(e.target.value))}
            placeholder="550000"
            className="h-8 text-sm"
          />
        </div>
      </div>

      {/* Editable Leasing Schedule Table */}
      {tiers.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">
          No leasing tiers configured. Click &ldquo;Add Tier A&rdquo; or &ldquo;Add Tier B&rdquo; to build a leasing table.
        </p>
      ) : (
        <div className="border rounded-md overflow-x-auto bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[115px]">Tier</TableHead>
                <TableHead className="min-w-[110px]">Down Payment</TableHead>
                <TableHead className="min-w-[105px]">Reduces Price</TableHead>
                <TableHead className="min-w-[110px]">Loan Amount</TableHead>
                <TableHead className="min-w-[95px]">3 Yrs / mo</TableHead>
                <TableHead className="min-w-[95px]">4 Yrs / mo</TableHead>
                <TableHead className="min-w-[95px]">5 Yrs / mo</TableHead>
                <TableHead className="w-[44px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tiers.map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="p-1.5">
                    <Select
                      value={row.tier_type}
                      onValueChange={(val: LeasingTierType) =>
                        updateTierRow(index, {
                          tier_type: val,
                          deducted_from_price: val === "above_60" ? null : row.deducted_from_price ?? 0,
                        })
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="below_60">Tier A (&lt;60%)</SelectItem>
                        <SelectItem value="above_60">Tier B (60%+)</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      type="number"
                      step="1"
                      value={row.downpayment || ""}
                      onChange={(e) => updateTierRow(index, { downpayment: Number(e.target.value) || 0 })}
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      type="number"
                      step="1"
                      disabled={row.tier_type === "above_60"}
                      placeholder={row.tier_type === "above_60" ? "—" : "0"}
                      value={row.deducted_from_price ?? ""}
                      onChange={(e) =>
                        updateTierRow(index, { deducted_from_price: toNullableNumber(e.target.value) })
                      }
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      type="number"
                      step="1"
                      value={row.loan_amount || ""}
                      onChange={(e) => updateTierRow(index, { loan_amount: Number(e.target.value) || 0 })}
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      value={row.year_3 ?? ""}
                      onChange={(e) => updateTierRow(index, { year_3: parseInstallment(e.target.value) })}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      value={row.year_4 ?? ""}
                      onChange={(e) => updateTierRow(index, { year_4: parseInstallment(e.target.value) })}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5">
                    <Input
                      value={row.year_5 ?? ""}
                      onChange={(e) => updateTierRow(index, { year_5: parseInstallment(e.target.value) })}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="p-1.5 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => removeTierRow(index)}
                      title="Remove row"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Optional Quoting Notes */}
      <div>
        <button
          type="button"
          onClick={() => setShowNotes((prev) => !prev)}
          className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          {showNotes ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          Quoting Policy Notes (used by AI chatbot)
        </button>
        {showNotes && (
          <div className="mt-3 space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Tier A (&lt;60% DP) Mandatory Note</Label>
              <Textarea
                rows={2}
                value={pricingDetails.tier_a_note || ""}
                onChange={(e) => updateField("tier_a_note", e.target.value)}
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Tier B (60%+ DP) Note</Label>
              <Input
                value={pricingDetails.tier_b_note || ""}
                onChange={(e) => updateField("tier_b_note", e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Personal Loan Threshold Note (&gt; Rs. 550,000)</Label>
              <Textarea
                rows={2}
                value={pricingDetails.personal_loan_note || ""}
                onChange={(e) => updateField("personal_loan_note", e.target.value)}
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Down Payment Deduction Note</Label>
              <Textarea
                rows={2}
                value={pricingDetails.downpayment_deduction_note || ""}
                onChange={(e) => updateField("downpayment_deduction_note", e.target.value)}
                className="text-xs"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
