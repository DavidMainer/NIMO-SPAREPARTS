import { useParams, Link } from "wouter";
import { format, addDays } from "date-fns";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Package,
  Truck,
  Home,
  Mail,
  ChevronRight,
} from "lucide-react";

const STAGES = ["pending", "processing", "shipped", "delivered"] as const;
type Stage = (typeof STAGES)[number];

const STAGE_META: Record<Stage, { label: string; description: string; icon: typeof Package }> = {
  pending: {
    label: "Order Confirmed",
    description: "We've received your order.",
    icon: CheckCircle2,
  },
  processing: {
    label: "Processing",
    description: "We're preparing your items.",
    icon: Package,
  },
  shipped: {
    label: "Shipped",
    description: "Your parts are on the way.",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    description: "Order has reached you.",
    icon: Home,
  },
};

export default function OrderConfirmation() {
  const { id } = useParams();
  const orderId = parseInt(id || "0", 10);

  const { data: order, isLoading, error } = useGetOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId) },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="h-8 bg-muted animate-pulse w-1/3 mb-8 rounded" />
        <div className="h-64 bg-muted animate-pulse w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif font-bold mb-4">Order not found</h2>
        <Link href="/account">
          <Button variant="outline">Return to Account</Button>
        </Link>
      </div>
    );
  }

  const placedAt = new Date(order.createdAt);
  const eta = addDays(placedAt, 5);
  const trackingNumber = `NIMO-${String(order.id).padStart(6, "0")}-${placedAt.getFullYear()}`;
  const currentIdx = STAGES.indexOf(order.status as Stage);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="bg-muted/10 min-h-screen">
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        {/* Email-style envelope */}
        <Card className="overflow-hidden border-2">
          {/* Header band */}
          <div className="bg-primary text-primary-foreground p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-primary-foreground/15 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div className="text-xs uppercase tracking-wider opacity-80">
                Order Confirmation
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold">
              Thank you, {order.userName.split(" ")[0]}!
            </h1>
            <p className="text-sm sm:text-base opacity-90 mt-1">
              Your order has been received and is being processed.
            </p>
          </div>

          <CardContent className="p-6 sm:p-8 space-y-8">
            {/* Order info grid */}
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground text-xs uppercase tracking-wide mb-1">
                  Order Number
                </div>
                <div className="font-mono font-semibold text-base">#{order.id}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs uppercase tracking-wide mb-1">
                  Tracking Number
                </div>
                <div className="font-mono font-semibold text-base break-all">
                  {trackingNumber}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs uppercase tracking-wide mb-1">
                  Estimated Delivery
                </div>
                <div className="font-semibold text-base">
                  {format(eta, "EEE, MMM d, yyyy")}
                </div>
              </div>
            </div>

            <Separator />

            {/* Tracking timeline */}
            <div>
              <h2 className="text-lg font-medium mb-6">Order Tracking</h2>

              {isCancelled ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">
                  This order was cancelled.
                </div>
              ) : (
                <div className="space-y-6">
                  {STAGES.map((stage, idx) => {
                    const meta = STAGE_META[stage];
                    const Icon = meta.icon;
                    const reached = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;
                    return (
                      <div key={stage} className="flex items-start gap-4 relative">
                        {idx < STAGES.length - 1 && (
                          <div
                            className={`absolute left-5 top-10 bottom-0 w-0.5 -mb-6 ${
                              idx < currentIdx ? "bg-primary" : "bg-muted"
                            }`}
                          />
                        )}
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 border-2 ${
                            reached
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background text-muted-foreground border-muted"
                          } ${isCurrent ? "ring-4 ring-primary/20" : ""}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 pt-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-medium ${
                                reached ? "text-foreground" : "text-muted-foreground"
                              }`}
                            >
                              {meta.label}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {meta.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <Separator />

            {/* Items summary */}
            <div>
              <h2 className="text-lg font-medium mb-4">What you ordered</h2>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 rounded-md overflow-hidden bg-muted shrink-0">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-medium line-clamp-2">{item.productName}</p>
                      <p className="text-muted-foreground mt-1">
                        Qty {item.quantity} · ${item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-sm font-medium">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between items-center">
                <span className="font-medium">Order Total</span>
                <span className="text-xl font-serif font-bold">
                  ${order.totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <Separator />

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-sm mb-2">Shipping to</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                  {order.shippingAddress}
                </p>
              </div>
              <div>
                <h3 className="font-medium text-sm mb-2">Contact</h3>
                <p className="text-sm text-muted-foreground">{order.userEmail}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link href={`/orders/${order.id}`} className="flex-1">
                <Button variant="default" className="w-full rounded-full h-12">
                  View order details
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full rounded-full h-12">
                  Continue shopping
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          A copy of this confirmation will be sent to {order.userEmail}.
        </p>
      </div>
    </div>
  );
}
