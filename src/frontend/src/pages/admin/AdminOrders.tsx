import { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllOrders } from '../../hooks/queries/useOrders';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { LoadingState, EmptyState, ErrorState } from '../../components/feedback/QueryState';
import OrderStatusBadge from '../../components/orders/OrderStatusBadge';
import { formatCurrency } from '../../state/cart/cartTypes';
import { ChevronRight } from 'lucide-react';
import { OrderStatus } from '../../backend';

export default function AdminOrders() {
  const { data: orders, isLoading, error, refetch } = useGetAllOrders();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    
    if (statusFilter === 'all') return orders;
    
    return orders.filter(order => order.status === statusFilter);
  }, [orders, statusFilter]);

  const sortedOrders = useMemo(() => {
    return [...filteredOrders].sort((a, b) => Number(b.timestamp - a.timestamp));
  }, [filteredOrders]);

  if (isLoading) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading orders..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <ErrorState
          message="Failed to load orders. Please try again."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">All Orders</h1>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value={OrderStatus.pending}>Pending</SelectItem>
            <SelectItem value={OrderStatus.paid}>Paid</SelectItem>
            <SelectItem value={OrderStatus.completed}>Completed</SelectItem>
            <SelectItem value={OrderStatus.cancelled}>Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {sortedOrders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              title="No orders found"
              description={statusFilter === 'all' ? 'No orders have been placed yet' : `No ${statusFilter} orders`}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedOrders.map((order) => (
            <Card key={order.id.toString()} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Order #{order.id.toString()}</CardTitle>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {new Date(Number(order.timestamp) / 1000000).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xl font-bold">
                      {formatCurrency(Number(order.total), order.currency)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => navigate({ to: '/orders/$orderId', params: { orderId: order.id.toString() } })}
                  >
                    View Details
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
