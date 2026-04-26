import { Link } from "wouter";
import { useAdminGetStats, useAdminGetLowStock } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, ShoppingCart, Users, Package, AlertTriangle, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats();
  const { data: lowStock } = useAdminGetLowStock();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold">Overview</h1>
      </div>

      {lowStock && lowStock.length > 0 && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <div className="font-medium text-orange-900">
              {lowStock.length} product{lowStock.length === 1 ? "" : "s"} need restocking
            </div>
            <div className="text-sm text-orange-800 mt-0.5">
              {lowStock.slice(0, 3).map(p => p.name).join(", ")}
              {lowStock.length > 3 ? ` and ${lowStock.length - 3} more` : ""}.
            </div>
          </div>
          <Link href="/admin/products">
            <Button variant="outline" size="sm" className="border-orange-300 bg-white hover:bg-orange-100">
              Manage stock
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
              All time earnings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
              <span className="text-yellow-600 font-medium">{stats.pendingOrders} pending</span>
              <span className="text-blue-600 font-medium">{stats.shippedOrders} shipped</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            {stats.lowStockProducts > 0 && (
              <p className="text-xs text-orange-600 font-medium mt-1 flex items-center">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {stats.lowStockProducts} low in stock
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered accounts
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Order Fulfillment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-yellow-500 h-2.5 rounded-full"
                    style={{ width: `${(stats.pendingOrders / Math.max(stats.totalOrders, 1)) * 100}%` }}
                  ></div>
                </div>
                <span className="ml-4 w-20 text-sm font-medium text-right">{stats.pendingOrders} Pending</span>
              </div>
              <div className="flex items-center">
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-blue-500 h-2.5 rounded-full"
                    style={{ width: `${(stats.shippedOrders / Math.max(stats.totalOrders, 1)) * 100}%` }}
                  ></div>
                </div>
                <span className="ml-4 w-20 text-sm font-medium text-right">{stats.shippedOrders} Shipped</span>
              </div>
              <div className="flex items-center">
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-green-500 h-2.5 rounded-full"
                    style={{ width: `${(stats.deliveredOrders / Math.max(stats.totalOrders, 1)) * 100}%` }}
                  ></div>
                </div>
                <span className="ml-4 w-20 text-sm font-medium text-right">{stats.deliveredOrders} Delivered</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              Low Stock Alerts
            </CardTitle>
            {lowStock && lowStock.length > 0 && (
              <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
                {lowStock.length}
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {!lowStock || lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">All products are above their low-stock thresholds. Nothing to worry about.</p>
            ) : (
              <ul className="divide-y">
                {lowStock.slice(0, 6).map(p => (
                  <li key={p.id} className="flex items-center gap-3 py-3">
                    <div className="w-10 h-10 rounded overflow-hidden bg-muted flex-shrink-0">
                      <img src={p.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{p.category}</div>
                    </div>
                    {p.stock <= 0 ? (
                      <Badge variant="destructive">Out</Badge>
                    ) : (
                      <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
                        {p.stock} / {p.lowStockThreshold}
                      </Badge>
                    )}
                  </li>
                ))}
                {lowStock.length > 6 && (
                  <li className="pt-3">
                    <Link href="/admin/products" className="text-xs text-primary hover:underline">
                      + {lowStock.length - 6} more — view all products →
                    </Link>
                  </li>
                )}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
