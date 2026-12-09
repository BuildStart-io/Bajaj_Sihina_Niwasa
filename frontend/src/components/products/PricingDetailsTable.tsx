import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ProductPricingDetails, LeasingTierRow } from "./PricingDetailsEditor";

interface PricingDetailsTableProps {
  productName: string;
  price: number;
  originalPrice?: number | null;
  pricingDetails: ProductPricingDetails;
}

function formatLkr(val: number | string | null | undefined): string {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "number") return `Rs. ${val.toLocaleString()}`;
  const num = Number(val);
  if (Number.isFinite(num)) return `Rs. ${num.toLocaleString()}`;
  return val;
}

function LeasingTierSection({
  title,
  badge,
  rows,
  showDeducted,
  note,
}: {
  title: string;
  badge: string;
  rows: LeasingTierRow[];
  showDeducted: boolean;
  note?: string;
}) {
  if (rows.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
        <Badge variant="outline" className="text-[11px] font-normal">
          {badge}
        </Badge>
      </div>
      <div className="rounded-md border bg-background overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs">Down Payment</TableHead>
              {showDeducted && <TableHead className="text-xs">Deducted from Price</TableHead>}
              <TableHead className="text-xs">Loan Amount</TableHead>
              <TableHead className="text-xs">3 Years / mo</TableHead>
              <TableHead className="text-xs">4 Years / mo</TableHead>
              <TableHead className="text-xs">5 Years / mo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow key={idx}>
                <TableCell className="text-xs font-medium">{formatLkr(row.downpayment)}</TableCell>
                {showDeducted && (
                  <TableCell className="text-xs text-muted-foreground">
                    {formatLkr(row.deducted_from_price)}
                  </TableCell>
                )}
                <TableCell className="text-xs">{formatLkr(row.loan_amount)}</TableCell>
                <TableCell className="text-xs font-medium">{formatLkr(row.year_3)}</TableCell>
                <TableCell className="text-xs font-medium">{formatLkr(row.year_4)}</TableCell>
                <TableCell className="text-xs font-medium">{formatLkr(row.year_5)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {note && <p className="text-xs text-muted-foreground leading-relaxed">{note}</p>}
    </div>
  );
}

export default function PricingDetailsTable({
  productName,
  price,
  originalPrice,
  pricingDetails,
}: PricingDetailsTableProps) {
  const tiers = pricingDetails.leasing_tiers || [];
  const tierARows = tiers.filter((t) => t.tier_type === "below_60");
  const tierBRows = tiers.filter((t) => t.tier_type === "above_60");

  const cashFee = pricingDetails.cash_reg_transport_fee || 0;
  const totalCash = price + cashFee;
  const leasingReg = pricingDetails.leasing_reg_fee || 0;
  const leasingTransport = pricingDetails.leasing_transport_fee || 0;
  const leasingTotalFee = leasingReg + leasingTransport;

  const hasDiscount = typeof originalPrice === "number" && originalPrice > price;

  return (
    <div className="space-y-4 p-4 bg-muted/20 rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <h3 className="text-sm font-semibold">{productName} — Pricing &amp; Leasing Schedule</h3>
          <p className="text-xs text-muted-foreground">
            Cash purchase fees, registration/transport charges, and monthly leasing installments
          </p>
        </div>
      </div>

      {/* Summary metrics grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-md border bg-background p-2.5">
          <span className="text-muted-foreground block">Vehicle Cash Price</span>
          {hasDiscount && (
            <span className="text-muted-foreground line-through mr-1.5">
              {formatLkr(originalPrice)}
            </span>
          )}
          <span className="font-semibold text-sm">{formatLkr(price)}</span>
        </div>
        <div className="rounded-md border bg-background p-2.5">
          <span className="text-muted-foreground block">Cash Reg. &amp; Transport</span>
          <span className="font-semibold text-sm">{formatLkr(cashFee || null)}</span>
          {cashFee > 0 && (
            <span className="block text-[11px] text-muted-foreground">
              Total Cash: {formatLkr(totalCash)}
            </span>
          )}
        </div>
        <div className="rounded-md border bg-background p-2.5">
          <span className="text-muted-foreground block">Leasing Reg. + Transport</span>
          <span className="font-semibold text-sm">{formatLkr(leasingTotalFee || null)}</span>
          {leasingTotalFee > 0 && (
            <span className="block text-[11px] text-muted-foreground">
              Reg {formatLkr(leasingReg)} + Trans {formatLkr(leasingTransport)}
            </span>
          )}
        </div>
        <div className="rounded-md border bg-background p-2.5">
          <span className="text-muted-foreground block">Min Down Payment</span>
          <span className="font-semibold text-sm">{formatLkr(pricingDetails.min_downpayment)}</span>
          {pricingDetails.tier_b_min_downpayment && (
            <span className="block text-[11px] text-muted-foreground">
              60% Tier B: {formatLkr(pricingDetails.tier_b_min_downpayment)}
            </span>
          )}
        </div>
      </div>

      <LeasingTierSection
        title="Tier A — Below 60% Down Payment"
        badge={pricingDetails.downpayment_deduction_note ? "Includes docs/insurance/reg fee" : "Standard"}
        rows={tierARows}
        showDeducted={true}
        note={pricingDetails.tier_a_note}
      />

      <LeasingTierSection
        title="Tier B — 60% or Higher Down Payment"
        badge={pricingDetails.tier_b_note || "Lower Rental"}
        rows={tierBRows}
        showDeducted={false}
        note={pricingDetails.personal_loan_note}
      />

      {tiers.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No leasing tiers configured for this product yet. Click Edit to add rows.
        </p>
      )}
    </div>
  );
}
