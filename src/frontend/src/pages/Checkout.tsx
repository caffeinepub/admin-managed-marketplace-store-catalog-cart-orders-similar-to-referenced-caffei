import { useNavigate } from '@tanstack/react-router';
import { useCart } from '../state/cart/useCart';
import { useGetCallerUserProfile } from '../hooks/queries/useCurrentUser';
import { usePlaceOrder } from '../hooks/mutations/usePlaceOrder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { calculateSubtotal, formatCurrency } from '../state/cart/cartTypes';
import { LoadingState } from '../components/feedback/QueryState';
import { Loader2 } from 'lucide-react';
import type { CartItem as BackendCartItem } from '../backend';

export default function Checkout() {
  const { items, clearCart } = useCart();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const placeOrder = usePlaceOrder();
  const navigate = useNavigate();

  if (profileLoading) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading..." />
      </div>
    );
  }

  if (items.length === 0) {
    navigate({ to: '/cart' });
    return null;
  }

  const subtotal = calculateSubtotal(items);
  const currency = items[0].product.currency;

  const handlePlaceOrder = async () => {
    const backendItems: BackendCartItem[] = items.map(item => ({
      productId: item.product.id,
      quantity: BigInt(item.quantity),
    }));

    try {
      const orderId = await placeOrder.mutateAsync({
        items: backendItems,
        total: BigInt(subtotal),
        currency,
      });
      
      clearCart();
      navigate({ 
        to: '/order-confirmation',
        search: { orderId: orderId.toString() },
      });
    } catch (error) {
      console.error('Order placement failed:', error);
    }
  };

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{userProfile?.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{userProfile?.email}</p>
              </div>
              {userProfile?.shippingAddress && (
                <div>
                  <p className="text-sm text-muted-foreground">Shipping Address</p>
                  <p className="font-medium whitespace-pre-wrap">{userProfile.shippingAddress}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div key={item.product.id.toString()} className="flex justify-between text-sm">
                  <span>
                    {item.product.title} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {formatCurrency(Number(item.product.price) * item.quantity, item.product.currency)}
                  </span>
                </div>
              ))}
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>

              <Button
                size="lg"
                className="w-full mt-4"
                onClick={handlePlaceOrder}
                disabled={placeOrder.isPending}
              >
                {placeOrder.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
