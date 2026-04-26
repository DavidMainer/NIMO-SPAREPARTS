import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  useAdminListOrders,
  useAdminUpdateOrderStatus,
  getAdminListOrdersQueryKey,
  UpdateOrderStatusBodyStatus,
} from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { OrderChat } from "@/components/OrderChat";
import { MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

export default function AdminOrders() {
  const { data: orders, isLoading } = useAdminListOrders();
  const updateStatusMutation = useAdminUpdateOrderStatus();
  const queryClient = useQueryClient();
  const [chatOrderId, setChatOrderId] = useState<number | null>(null);

  const handleStatusChange = async (id: number, status: UpdateOrderStatusBodyStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id, data: { status } });
      toast.success(`Order #${id} marked as ${status}`);
      queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
    } catch (error: any) {
      toast.error("Failed to update status", { description: error.message });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "processing": return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Processing</Badge>;
      case "shipped": return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Shipped</Badge>;
      case "delivered": return <Badge variant="secondary" className="bg-green-100 text-green-800">Delivered</Badge>;
      case "cancelled": return <Badge variant="secondary" className="bg-red-100 text-red-800">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold">Orders</h1>
      </div>

      <div className="bg-background rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-20">ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[160px]">Status</TableHead>
              <TableHead className="w-[100px] text-right">Chat</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">Loading...</TableCell>
              </TableRow>
            ) : orders?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No orders yet.</TableCell>
              </TableRow>
            ) : (
              orders?.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">#{order.id}</TableCell>
                  <TableCell>{format(new Date(order.createdAt), "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.userName}</div>
                      <div className="text-xs text-muted-foreground">{order.userEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{order.items.reduce((acc, item) => acc + item.quantity, 0)} items</span>
                      <span className="hidden lg:inline">{getStatusBadge(order.status)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(order.totalPrice)}</TableCell>
                  <TableCell>
                    <Select
                      defaultValue={order.status}
                      onValueChange={(val) => handleStatusChange(order.id, val as UpdateOrderStatusBodyStatus)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setChatOrderId(order.id)}
                    >
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={chatOrderId !== null} onOpenChange={(o) => !o && setChatOrderId(null)}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-2">
            <DialogTitle>
              Initiate Transfer of Order #{chatOrderId}
            </DialogTitle>
          </DialogHeader>
          {chatOrderId !== null && (
            <div className="px-5 pb-5">
              <OrderChat orderId={chatOrderId} title="Conversation with customer" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
