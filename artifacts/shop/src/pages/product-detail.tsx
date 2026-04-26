import { useState } from "react";
import { useParams } from "wouter";
import { Minus, Plus, ShoppingCart, Check, ShieldCheck, Box } from "lucide-react";
import { useGetProduct, useListProducts, getGetProductQueryKey, getListProductsQueryKey } from "@workspace/api-client-react";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Product3DViewer } from "@/components/Product3DViewer";
import { toast } from "sonner";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/utils";

export default function ProductDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [qty, setQty] = useState(1);
  const [viewer3DOpen, setViewer3DOpen] = useState(false);
  const { addItem } = useCart();

  const { data: product, isLoading, error } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) }
  });

  const { data: relatedProducts } = useListProducts(undefined, {
    query: { enabled: !!product, queryKey: getListProductsQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square bg-muted animate-pulse rounded-2xl" />
          <div className="space-y-6 pt-8">
            <div className="h-8 bg-muted animate-pulse w-2/3 rounded" />
            <div className="h-6 bg-muted animate-pulse w-1/4 rounded" />
            <div className="h-24 bg-muted animate-pulse w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif font-bold mb-4">Product not found</h2>
        <Link href="/">
          <Button variant="outline">Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: qty
    });
    toast.success("Added to cart", {
      description: `${qty} × ${product.name}`,
    });
    setQty(1);
  };

  const isOutOfStock = product.stock <= 0;
  const suggestedItems = relatedProducts?.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4) || [];

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="grid md:grid-cols-2 gap-12 lg:gap-24 mb-24">
        {/* Images */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setViewer3DOpen(true)}
            className="group aspect-square w-full rounded-2xl overflow-hidden bg-muted relative block"
            aria-label="Open 3D viewer"
          >
            <img
              src={product.image}
              alt={product.name}
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors" />
            <div className="absolute bottom-4 right-4 bg-background/95 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium flex items-center gap-2 shadow-lg opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all">
              <Box className="w-4 h-4" />
              View in 3D
            </div>
          </button>

          <Product3DViewer
            image={product.image}
            name={product.name}
            open={viewer3DOpen}
            onOpenChange={setViewer3DOpen}
          />
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center">
          <div className="space-y-2 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                {product.category}
              </span>
              {isOutOfStock ? (
                <Badge variant="destructive" className="bg-destructive/10 text-destructive border-none">Out of Stock</Badge>
              ) : product.stock < 10 ? (
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-none">Low Stock</Badge>
              ) : (
                <Badge variant="secondary" className="bg-green-100 text-green-800 border-none">In Stock</Badge>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground leading-tight">
              {product.name}
            </h1>
            <p className="text-2xl text-muted-foreground">{formatCurrency(product.price)}</p>
          </div>

          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            {product.description}
          </p>

          <Separator className="mb-8" />

          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="flex items-center border rounded-full overflow-hidden p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-10 w-10 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  disabled={isOutOfStock}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <div className="w-12 text-center font-medium">
                  {qty}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-10 w-10 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  disabled={isOutOfStock || qty >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <Button
                size="lg"
                className="flex-1 rounded-full h-14 text-base"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {isOutOfStock ? "Unavailable" : "Add to Cart"}
              </Button>
            </div>

            <ul className="space-y-3 pt-6 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-green-600" />
                Free shipping on orders over $150
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                30-day thoughtful returns
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Suggested Items */}
      {suggestedItems.length > 0 && (
        <div className="pt-16 border-t">
          <h2 className="text-2xl font-serif font-bold mb-8">You might also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {suggestedItems.map(item => (
              <Link key={item.id} href={`/products/${item.id}`} className="group block">
                <div className="aspect-square rounded-xl overflow-hidden bg-muted mb-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-medium text-foreground leading-tight line-clamp-1">{item.name}</h3>
                  <span className="text-muted-foreground whitespace-nowrap">${item.price.toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
