import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const [, setLocation] = useLocation();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center max-w-lg">
        <div className="bg-muted w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
          <ShoppingCartIcon className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-serif font-bold mb-4">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">
          Looks like you haven't added anything yet. Discover our collection of thoughtfully designed objects.
        </p>
        <Link href="/">
          <Button size="lg" className="rounded-full px-8">
            Continue Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-6xl">
      <h1 className="text-4xl font-serif font-bold mb-12">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-12 lg:gap-16">
        <div className="lg:col-span-2 space-y-8">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-6 sm:gap-8 group">
              <Link href={`/products/${item.productId}`} className="shrink-0">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-muted">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link href={`/products/${item.productId}`} className="font-medium text-lg hover:text-primary transition-colors line-clamp-2">
                      {item.name}
                    </Link>
                    <p className="text-muted-foreground mt-1">{formatCurrency(item.price)}</p>
                  </div>
                  <p className="font-medium whitespace-nowrap">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border rounded-full overflow-hidden p-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => updateQty(item.productId, item.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <div className="w-10 text-center text-sm font-medium">
                      {item.quantity}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => updateQty(item.productId, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-muted/30 rounded-2xl p-6 sm:p-8 border sticky top-24">
            <h3 className="text-xl font-medium mb-6">Order Summary</h3>

            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <Separator className="mb-6" />

            <div className="flex justify-between items-center mb-8">
              <span className="font-medium">Total</span>
              <span className="text-2xl font-serif font-bold">{formatCurrency(subtotal)}</span>
            </div>

            <Button
              size="lg"
              className="w-full rounded-full h-14 text-base"
              onClick={() => setLocation("/checkout")}
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShoppingCartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}
