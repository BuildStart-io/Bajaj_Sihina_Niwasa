import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, PhoneCall } from "lucide-react";

export type LeasingRate = number | string;

export interface LeasingTier {
  downpayment: number;
  year_3: LeasingRate;
  year_4: LeasingRate;
  year_5: LeasingRate;
}

export interface LeasingMatrixVariation {
  name: string;
  type: "leasing_matrix";
  tiers: LeasingTier[];
}

export const CALL_FINANCE_DEPT = "Call Finance Dept";

interface LeasingPlanEditorProps {
  tiers: LeasingTier[];
  onChange: (tiers: LeasingTier[]) => void;
}

export function formatLkr(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "string") {
    const trimmed = value.trim();
    const numeric = Number(trimmed.replace(/,/g, ""));
    if (!Number.isNaN(numeric) && trimmed !== "") {
      return `LKR ${numeric.toLocaleString("en-US")}`;
    }
    return trimmed;
  }
  return `LKR ${value.toLocaleString("en-US")}`;
}

export default function LeasingPlanEditor({ tiers, onChange }: LeasingPlanEditorProps) {
  const addTier = () => {
    onChange([
      ...tiers,
      {
        downpayment: 0,
        year_3: "",
        year_4: "",
        year_5: "",
      },
    ]);
  };

  const removeTier = (index: number) => {
    onChange(tiers.filter((_, i) => i !== index));
  };

  const updateDownpayment = (index: number, raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    const num = cleaned === "" ? 0 : parseFloat(cleaned);
    const updated = [...tiers];
    updated[index] = {
      ...updated[index],
      downpayment: Number.isNaN(num) ? 0 : num,
    };
    onChange(updated);
  };

  const updateRate = (index: number, field: "year_3" | "year_4" | "year_5", raw: string) => {
    const updated = [...tiers];
    const trimmed = raw.trim();
    if (trimmed === "") {
      updated[index] = { ...updated[index], [field]: "" };
    } else if (/^\d+(\.\d+)?$/.test(trimmed.replace(/,/g, ""))) {
      updated[index] = { ...updated[index], [field]: parseFloat(trimmed.replace(/,/g, "")) };
    } else {
      updated[index] = { ...updated[index], [field]: raw };
    }
    onChange(updated);
  };

  const toggleCallDept = (index: number, field: "year_3" | "year_4" | "year_5") => {
    const updated = [...tiers];
    const current = updated[index][field];
    updated[index] = {
      ...updated[index],
      [field]: current === CALL_FINANCE_DEPT ? "" : CALL_FINANCE_DEPT,
    };
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label>Leasing / Finance Plans (LKR)</Label>
          <p className="text-xs text-muted-foreground">
            Enter monthly rentals (LKR/mo) by downpayment and tenure, or mark as &quot;Call Finance Dept&quot;.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addTier}>
          <Plus className="mr-1 h-3 w-3" />
          Add Tier
        </Button>
      </div>

      {tiers.length === 0 ? (
        <p className="text-sm text-muted-foreground rounded-md border border-dashed p-3 text-center">
          No leasing tiers configured. Click &quot;Add Tier&quot; to add downpayment &amp; 3/4/5-year monthly rates.
        </p>
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-xs font-medium text-muted-foreground">
                <th className="p-2 text-left min-w-[125px]">Downpayment (LKR)</th>
                <th className="p-2 text-left min-w-[140px]">3 Years (LKR/mo)</th>
                <th className="p-2 text-left min-w-[140px]">4 Years (LKR/mo)</th>
                <th className="p-2 text-left min-w-[140px]">5 Years (LKR/mo)</th>
                <th className="p-2 w-9" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {tiers.map((tier, idx) => (
                <tr key={idx}>
                  <td className="p-2">
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="600000"
                      value={tier.downpayment || ""}
                      onChange={(e) => updateDownpayment(idx, e.target.value)}
                      className="h-8 text-sm"
                    />
                  </td>
                  {(["year_3", "year_4", "year_5"] as const).map((field) => {
                    const isCallDept = tier[field] === CALL_FINANCE_DEPT;
                    return (
                      <td key={field} className="p-2">
                        <div className="flex items-center gap-1">
                          <Input
                            type="text"
                            placeholder="e.g. 68500"
                            value={tier[field] === 0 ? "0" : tier[field]?.toString() ?? ""}
                            onChange={(e) => updateRate(idx, field, e.target.value)}
                            className={`h-8 text-xs ${isCallDept ? "text-amber-700 bg-amber-50 border-amber-200" : ""}`}
                          />
                          <Button
                            type="button"
                            variant={isCallDept ? "secondary" : "ghost"}
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            title="Toggle Call Finance Dept"
                            onClick={() => toggleCallDept(idx, field)}
                          >
                            <PhoneCall className={`h-3.5 w-3.5 ${isCallDept ? "text-amber-700" : "text-muted-foreground"}`} />
                          </Button>
                        </div>
                      </td>
                    );
                  })}
                  <td className="p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => removeTier(idx)}
                      title="Remove tier"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
