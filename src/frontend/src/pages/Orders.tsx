import { useNavigate } from '@tanstack/react-router';
import { useGetOrderHistory } from '../hooks/queries/useOrders';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingState, EmptyState, ErrorState } from '../components/feedback/QueryState';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import { formatCurrency } from '../state/cart/cartTypes';
import { ChevronRight } from 'lucide-react';

export default function Orders() {
  const { data: orders, isLoading, error, refetch } = useGetOrderHistory();
  const navigate = useNavigate();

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

  if (!orders || orders.length === 0) {
    return (
      <div className="container py-16">
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              title="No orders yet"
              description="Your order history will appear here"
              action={{
                label: 'Start Shopping',
                onClick: () => navigate({ to: '/' }),
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const sortedOrders = [...orders].sort((a, b) => Number(b.timestamp - a.timestamp));

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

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
    </div>
  );
}
