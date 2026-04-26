import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCart } from "@/lib/cart";
import { useCreateOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, Lock } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [, setLocation] = useLocation();
  const createOrder = useCreateOrder();

  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to cart if empty
  if (items.length === 0) {
    setLocation("/cart");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error("Please provide a shipping address");
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await createOrder.mutateAsync({
        data: {
          items: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          })),
          shippingAddress: address
        }
      });

      clear();
      toast.success("Order placed successfully!");
      setLocation(`/order-confirmation/${order.id}`);
    } catch (error: any) {
      toast.error("Failed to place order", {
        description: error?.message || "Please try again"
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-muted/10 min-h-screen">
      <div className="container mx-auto px-4 py-8 lg:py-12 max-w-6xl">
        <Link href="/cart" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Return to Cart
        </Link>

        <h1 className="text-3xl font-serif font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-10">
              {/* Shipping section */}
              <section className="space-y-6">
                <h2 className="text-xl font-medium border-b pb-2">Shipping Information</h2>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Full Shipping Address</Label>
                    <Textarea
                      id="address"
                      required
                      rows={4}
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="123 Main St&#10;Apt 4B&#10;City, State, Zip"
                      className="resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* Payment section (dummy) */}
              <section className="space-y-6">
                <h2 className="text-xl font-medium border-b pb-2 flex items-center justify-between">
                  Payment Details
                  <Lock className="w-4 h-4 text-muted-foreground" />
                </h2>
                <div className="space-y-4 bg-muted/30 p-6 rounded-xl border border-dashed">
                  <p className="text-sm text-muted-foreground mb-4">
                    This is a demo store. No real payment is processed. Enter any details to proceed.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="card">Card Number</Label>
                    <Input id="card" placeholder="0000 0000 0000 0000" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Expiry (MM/YY)</Label>
                      <Input id="expiry" placeholder="12/25" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvc">CVC</Label>
                      <Input id="cvc" placeholder="123" />
                    </div>
                  </div>
                </div>
              </section>

              <Button
                type="submit"
                size="lg"
                className="w-full rounded-full h-14 text-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Processing..." : `Pay ${formatCurrency(subtotal)}`}
              </Button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-background rounded-2xl p-6 sm:p-8 border shadow-sm sticky top-24">
              <h3 className="text-lg font-medium mb-6">Order Summary</h3>

              <div className="space-y-4 mb-6">
                {items.map(item => (
                  <div key={item.productId} className="flex gap-4">
                    <div className="w-16 h-16 rounded-md overflow-hidden bg-muted shrink-0 relative">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-medium shadow-sm">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-medium line-clamp-2">{item.name}</p>
                      <p className="text-muted-foreground mt-1">{formatCurrency(item.price)}</p>
                    </div>
                    <div className="text-sm font-medium">
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="mb-4" />

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
              </div>

              <Separator className="mb-4" />

              <div className="flex justify-between items-center">
                <span className="font-medium text-lg">Total</span>
                <span className="text-2xl font-serif font-bold">{formatCurrency(subtotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
