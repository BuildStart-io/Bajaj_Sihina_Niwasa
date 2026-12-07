import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useStaffAccess } from "@/hooks/useStaffAccess";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Package, Loader2, AlertTriangle, Download } from "lucide-react";
import VariationEditor, { type Variation } from "@/components/products/VariationEditor";
import LeasingPlanEditor, { type LeasingTier, formatLkr } from "@/components/products/LeasingPlanEditor";
import ProductImageUpload from "@/components/products/ProductImageUpload";
import ProductVideoUpload from "@/components/products/ProductVideoUpload";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import LimitWarningBanner from "@/components/LimitWarningBanner";
import {
  BAJAJ_DEFAULT_PRODUCTS,
  mergeProductVariations,
  splitProductVariations,
} from "@/lib/bajajCatalog";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  delivery_price: number;
  product_type: string;
  variations: unknown;
  images: string[];
  video_url: string | null;
  is_active: boolean;
  created_at: string;
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const { effectiveUserId } = useStaffAccess();
  const { canAddProduct, usage, limits, isPaused } = usePlanLimits();
  const maxImages = limits?.max_images_per_product || 1;

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryPrice, setDeliveryPrice] = useState("0");
  const [productType, setProductType] = useState("physical");
  const [leasingTiers, setLeasingTiers] = useState<LeasingTier[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching products",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setDeliveryPrice("0");
    setProductType("physical");
    setLeasingTiers([]);
    setVariations([]);
    setImages([]);
    setVideoUrl(null);
    setIsActive(true);
    setEditingProduct(null);
  };

  const openEditDialog = (product: Product) => {
    const { leasingTiers: tiers, otherVariations } = splitProductVariations(product.variations);
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description || "");
    setPrice(product.price.toString());
    setDeliveryPrice(product.delivery_price?.toString() || "0");
    setProductType(product.product_type);
    setLeasingTiers(tiers);
    setVariations(otherVariations);
    setImages(Array.isArray(product.images) ? product.images : []);
    setVideoUrl(product.video_url || null);
    setIsActive(product.is_active);
    setDialogOpen(true);
  };

  const handleLoadBajajCatalog = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const existingNames = new Set(products.map((p) => p.name.trim().toLowerCase()));
      const missing = BAJAJ_DEFAULT_PRODUCTS.filter(
        (preset) => !existingNames.has(preset.name.trim().toLowerCase())
      );

      if (missing.length === 0) {
        toast({
          title: "Bajaj models already loaded",
          description: "All 3 Bajaj models are already in your catalog.",
        });
        setSeeding(false);
        return;
      }

      const maxAllowed = limits?.max_products ?? 999;
      const currentCount = usage?.products ?? products.length;
      const availableSlots = Math.max(0, maxAllowed - currentCount);
      const toInsert = missing.slice(0, availableSlots);

      if (toInsert.length === 0) {
        toast({
          title: "Product limit reached",
          description: `Your plan allows ${maxAllowed} products. Upgrade to add more.`,
          variant: "destructive",
        });
        setSeeding(false);
        return;
      }

      const rows = toInsert.map((preset) => ({
        name: preset.name,
        description: preset.description,
        price: preset.price,
        delivery_price: preset.delivery_price,
        product_type: preset.product_type,
        variations: mergeProductVariations(
          preset.leasing_tiers,
          []
        ) as unknown as import("@/integrations/supabase/types").Json,
        images: [],
        video_url: null,
        is_active: true,
        user_id: effectiveUserId || user.id,
      }));

      const { error } = await supabase.from("products").insert(rows as any);
      if (error) throw error;

      toast({
        title: `Loaded ${toInsert.length} Bajaj model${toInsert.length > 1 ? "s" : ""}`,
        description:
          toInsert.length < missing.length
            ? `Added ${toInsert.length} of ${missing.length} due to plan product limit.`
            : "Cash prices, leasing tables, and notes have been added.",
      });
      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Error loading Bajaj models",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const mergedVariations = mergeProductVariations(leasingTiers, variations);
      const productData = {
        name,
        description: description || null,
        price: parseFloat(price),
        delivery_price: productType === "physical" ? parseFloat(deliveryPrice || "0") : 0,
        product_type: productType,
        variations: mergedVariations as unknown as import("@/integrations/supabase/types").Json,
        images,
        video_url: videoUrl,
        is_active: isActive,
        user_id: effectiveUserId || user!.id,
      } as any;

      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingProduct.id);

        if (error) throw error;
        toast({ title: "Product updated successfully" });
      } else {
        if (!canAddProduct) {
          toast({
            title: "Product limit reached",
            description: `Your plan allows ${limits?.max_products} products. Upgrade to add more.`,
            variant: "destructive",
          });
          setSaving(false);
          return;
        }
        const { error } = await supabase.from("products").insert([productData]);

        if (error) throw error;
        toast({ title: "Product created successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Error saving product",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Product deleted successfully" });
      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Error deleting product",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const parsedPrice = parseFloat(price);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <LimitWarningBanner type="products" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Products</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Manage your Bajaj vehicle catalog, cash selling prices, and leasing plans
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPaused || seeding || !canAddProduct}
              onClick={handleLoadBajajCatalog}
              className="w-full sm:w-auto"
            >
              {seeding ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Load Bajaj Models
            </Button>
            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <div className="flex flex-col items-end w-full sm:w-auto">
                <DialogTrigger asChild>
                  <Button
                    disabled={isPaused || (!canAddProduct && !editingProduct)}
                    className="w-full sm:w-auto"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                {!canAddProduct && (
                  <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3 w-3" />
                    Limit reached ({usage?.products}/{limits?.max_products})
                  </p>
                )}
              </div>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
                  <DialogDescription>
                    {editingProduct
                      ? "Update vehicle details, cash price, leasing tiers, and notes"
                      : "Add a vehicle or product with cash selling price and leasing matrix"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Model / Product Name *</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Bajaj EFI"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price">Cash Selling Price (LKR) *</Label>
                      <Input
                        id="price"
                        type="number"
                        step="1"
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g., 2075000"
                        required
                      />
                      {!Number.isNaN(parsedPrice) && parsedPrice > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Formatted: {formatLkr(parsedPrice)}/-
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description &amp; Notes</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Vehicle details, minimum downpayment, guarantor requirements, and Finance Department contact numbers..."
                      rows={4}
                    />
                  </div>

                  <LeasingPlanEditor tiers={leasingTiers} onChange={setLeasingTiers} />

                  <VariationEditor variations={variations} onChange={setVariations} />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Product Type</Label>
                      <Select value={productType} onValueChange={setProductType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="physical">Physical Vehicle / Product</SelectItem>
                          <SelectItem value="digital">Digital Product</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {productType === "physical" && (
                      <div className="space-y-2">
                        <Label htmlFor="delivery-price">Delivery Fee (LKR, Optional)</Label>
                        <Input
                          id="delivery-price"
                          type="number"
                          step="1"
                          min="0"
                          value={deliveryPrice}
                          onChange={(e) => setDeliveryPrice(e.target.value)}
                          placeholder="0"
                        />
                      </div>
                    )}
                    <div className="flex items-center space-x-2 pt-8">
                      <Switch id="active" checked={isActive} onCheckedChange={setIsActive} />
                      <Label htmlFor="active">Active</Label>
                    </div>
                  </div>

                  <ProductImageUpload images={images} onChange={setImages} maxImages={maxImages} />

                  <ProductVideoUpload videoUrl={videoUrl} onChange={setVideoUrl} />

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : editingProduct ? (
                        "Update Product"
                      ) : (
                        "Create Product"
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product Catalog</CardTitle>
            <CardDescription>
              {products.length} product{products.length !== 1 ? "s" : ""} in your catalog
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <Package className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">
                  No products yet. Click &quot;Load Bajaj Models&quot; or add a product to get started.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile: Card layout */}
                <div className="space-y-3 md:hidden">
                  {products.map((product) => {
                    const { leasingTiers: tiers } = splitProductVariations(product.variations);
                    return (
                      <div key={product.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            {product.description && (
                              <p className="text-xs text-muted-foreground whitespace-pre-line mt-1 line-clamp-3">
                                {product.description}
                              </p>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium shrink-0 ${
                              product.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {product.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Cash Selling Price</p>
                            <p className="font-semibold">{formatLkr(product.price)}/-</p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(product)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(product.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>

                        {tiers.length > 0 && (
                          <div className="rounded border overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="bg-muted/50 border-b text-muted-foreground">
                                  <th className="p-1.5 text-left">DP (LKR)</th>
                                  <th className="p-1.5 text-right">3Y/mo</th>
                                  <th className="p-1.5 text-right">4Y/mo</th>
                                  <th className="p-1.5 text-right">5Y/mo</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {tiers.map((t, i) => (
                                  <tr key={i}>
                                    <td className="p-1.5 font-medium">
                                      {Number(t.downpayment).toLocaleString("en-US")}/-
                                    </td>
                                    <td className="p-1.5 text-right">{formatLkr(t.year_3)}</td>
                                    <td className="p-1.5 text-right">{formatLkr(t.year_4)}</td>
                                    <td className="p-1.5 text-right">{formatLkr(t.year_5)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop: Table layout */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Model &amp; Notes</TableHead>
                        <TableHead>Cash Selling Price</TableHead>
                        <TableHead>Leasing Tiers (Downpayment / 3Y / 4Y / 5Y)</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product) => {
                        const { leasingTiers: tiers } = splitProductVariations(product.variations);
                        return (
                          <TableRow key={product.id} className="align-top">
                            <TableCell className="max-w-xs">
                              <p className="font-semibold">{product.name}</p>
                              {product.description && (
                                <p className="text-xs text-muted-foreground whitespace-pre-line mt-1">
                                  {product.description}
                                </p>
                              )}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">
                              {formatLkr(product.price)}/-
                            </TableCell>
                            <TableCell>
                              {tiers.length === 0 ? (
                                <span className="text-xs text-muted-foreground">No leasing tiers</span>
                              ) : (
                                <div className="rounded border overflow-hidden">
                                  <table className="w-full text-xs">
                                    <thead>
                                      <tr className="bg-muted/50 border-b text-muted-foreground">
                                        <th className="px-2 py-1 text-left">Downpayment</th>
                                        <th className="px-2 py-1 text-right">3 Yrs</th>
                                        <th className="px-2 py-1 text-right">4 Yrs</th>
                                        <th className="px-2 py-1 text-right">5 Yrs</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                      {tiers.map((t, i) => (
                                        <tr key={i}>
                                          <td className="px-2 py-1 font-medium whitespace-nowrap">
                                            {Number(t.downpayment).toLocaleString("en-US")}/-
                                          </td>
                                          <td className="px-2 py-1 text-right whitespace-nowrap">
                                            {formatLkr(t.year_3)}
                                          </td>
                                          <td className="px-2 py-1 text-right whitespace-nowrap">
                                            {formatLkr(t.year_4)}
                                          </td>
                                          <td className="px-2 py-1 text-right whitespace-nowrap">
                                            {formatLkr(t.year_5)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  product.is_active
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {product.is_active ? "Active" : "Inactive"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right whitespace-nowrap">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(product)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(product.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
