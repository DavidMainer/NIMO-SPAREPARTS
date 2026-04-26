import { Link } from "wouter";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth";
import { useListMyOrders, useGetCurrentUser } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, User } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Account() {
  const { user } = useAuth();
  const { data: currentUser } = useGetCurrentUser();
  const { data: orders, isLoading } = useListMyOrders();

  const displayUser = currentUser || user;

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-5xl">
      <h1 className="text-3xl md:text-4xl font-serif font-bold mb-10">My Account</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <User className="w-5 h-5 mr-2" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Name</p>
                <p className="font-medium">{displayUser?.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="font-medium">{displayUser?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Role</p>
                <Badge variant="outline" className="mt-1 capitalize">{displayUser?.role}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-2xl font-serif font-bold mb-6 flex items-center">
            <Package className="w-6 h-6 mr-3 text-muted-foreground" />
            Order History
          </h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : orders?.length === 0 ? (
            <div className="text-center py-16 bg-muted/30 rounded-xl border border-dashed">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-6">When you place orders, they will appear here.</p>
              <Link href="/">
                <Button>Start Shopping</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders?.map(order => (
                <Link key={order.id} href={`/orders/${order.id}`} className="block">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div>
                          <p className="font-medium group-hover:text-primary transition-colors">
                            Order #{order.id}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(order.createdAt), "MMMM d, yyyy")}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-medium">{formatCurrency(order.totalPrice)}</span>
                          <StatusBadge status={order.status} />
                        </div>
                      </div>

                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {order.items.slice(0, 5).map(item => (
                          <div key={item.id} className="w-16 h-16 shrink-0 rounded-md bg-muted overflow-hidden">
                            <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {order.items.length > 5 && (
                          <div className="w-16 h-16 shrink-0 rounded-md bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground">
                            +{order.items.length - 5}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "pending":
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80">Pending</Badge>;
    case "shipped":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100/80">Shipped</Badge>;
    case "delivered":
      return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100/80">Delivered</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
