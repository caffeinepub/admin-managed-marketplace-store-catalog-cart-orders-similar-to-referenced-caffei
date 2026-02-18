import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrderById } from '../hooks/queries/useOrders';
import { useGetProducts } from '../hooks/queries/useProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { LoadingState, ErrorState } from '../components/feedback/QueryState';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import { formatCurrency } from '../state/cart/cartTypes';
import { ArrowLeft } from 'lucide-react';

export default function OrderDetail() {
  const { orderId } = useParams({ from: '/orders/$orderId' });
  const { data: order } = useGetOrderById(orderId);
  const { data: products, isLoading: productsLoading } = useGetProducts();
  const navigate = useNavigate();

  if (productsLoading) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading order details..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-8">
        <ErrorState
          title="Order not found"
          message="The order you're looking for doesn't exist."
        />
        <div className="flex justify-center mt-6">
          <Button onClick={() => navigate({ to: '/orders' })}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Button>
        </div>
      </div>
    );
  }

  const getProductDetails = (productId: bigint) => {
    return products?.find(p => p.id === productId);
  };

  return (
    <div className="container py-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/orders' })}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Orders
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">Order #{order.id.toString()}</CardTitle>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-muted-foreground">
            Placed on {new Date(Number(order.timestamp) / 1000000).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Order Items</h3>
            <div className="space-y-3">
              {order.items.map((item, idx) => {
                const product = getProductDetails(item.productId);
                return (
                  <div key={idx} className="flex items-center justify-between py-3 border-b last:border-0">
                    <div className="flex items-center gap-4">
                      {product && (
                        <div className="w-16 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={product.images[0] || '/assets/generated/store-hero.dim_1600x600.png'}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{product?.title || `Product #${item.productId.toString()}`}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity.toString()}</p>
                      </div>
                    </div>
                    {product && (
                      <p className="font-semibold">
                        {formatCurrency(Number(product.price) * Number(item.quantity), product.currency)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="flex justify-between items-center text-xl font-bold">
            <span>Total</span>
            <span>{formatCurrency(Number(order.total), order.currency)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
