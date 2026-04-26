import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CheckCircle2, Package, Truck, XCircle, Loader2 } from "lucide-react";
import { OrderChat } from "@/components/OrderChat";
import { formatCurrency } from "@/lib/utils";

export default function OrderDetail() {
  const { id } = useParams();
  const orderId = parseInt(id || "0", 10);

  const { data: order, isLoading, error } = useGetOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="h-8 bg-muted animate-pulse w-1/4 mb-8 rounded" />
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Package className="w-8 h-8 text-yellow-600 mb-2" />;
      case "processing": return <Loader2 className="w-8 h-8 text-orange-600 mb-2" />;
      case "shipped": return <Truck className="w-8 h-8 text-blue-600 mb-2" />;
      case "delivered": return <CheckCircle2 className="w-8 h-8 text-green-600 mb-2" />;
      case "cancelled": return <XCircle className="w-8 h-8 text-red-600 mb-2" />;
      default: return <Package className="w-8 h-8 text-muted-foreground mb-2" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Order Received";
      case "processing": return "Processing your order";
      case "shipped": return "Order on the way";
      case "delivered": return "Order Delivered";
      case "cancelled": return "Order Cancelled";
      default: return status;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link href="/account" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Account
      </Link>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold mb-2">Order #{order.id}</h1>
          <p className="text-muted-foreground">
            Placed on {format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardContent className="p-6 md:p-8">
              <h2 className="text-xl font-medium mb-6">Items</h2>
              <div className="space-y-6">
                {order.items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <Link href={`/products/${item.productId}`} className="shrink-0">
                      <div className="w-20 h-20 rounded-md overflow-hidden bg-muted shrink-0 relative">
                        <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-medium shadow-sm">
                          {item.quantity}
                        </span>
                      </div>
                    </Link>
                    <div className="flex-1 text-sm pt-1">
                      <Link href={`/products/${item.productId}`} className="font-medium hover:text-primary transition-colors line-clamp-1">
                        {item.productName}
                      </Link>
                      <p className="text-muted-foreground mt-1">{formatCurrency(item.unitPrice)}</p>
                    </div>
                    <div className="text-sm font-medium pt-1">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-6" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.totalPrice)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between font-medium text-base pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(order.totalPrice)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-muted/30">
            <CardContent className="p-6 text-center">
              <div className="flex justify-center">
                {getStatusIcon(order.status)}
              </div>
              <h3 className="font-medium">{getStatusText(order.status)}</h3>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-medium mb-4">Shipping Information</h3>
              <p className="text-sm font-medium mb-1">{order.userName}</p>
              <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                {order.shippingAddress}
              </p>

              <h3 className="font-medium mb-2 mt-6">Contact</h3>
              <p className="text-sm text-muted-foreground">{order.userEmail}</p>
            </CardContent>
          </Card>

          <OrderChat
            orderId={order.id}
            title="Initiate Transfer of Order"
          />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "pending":
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 px-3 py-1 text-sm border-none">Pending</Badge>;
    case "processing":
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-3 py-1 text-sm border-none">Processing</Badge>;
    case "shipped":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-3 py-1 text-sm border-none">Shipped</Badge>;
    case "delivered":
      return <Badge variant="secondary" className="bg-green-100 text-green-800 px-3 py-1 text-sm border-none">Delivered</Badge>;
    case "cancelled":
      return <Badge variant="secondary" className="bg-red-100 text-red-800 px-3 py-1 text-sm border-none">Cancelled</Badge>;
    default:
      return <Badge variant="outline" className="px-3 py-1 text-sm">{status}</Badge>;
  }
}

import { Button } from "@/components/ui/button";