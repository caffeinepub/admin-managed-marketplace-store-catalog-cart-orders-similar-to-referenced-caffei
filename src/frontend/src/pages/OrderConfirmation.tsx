import { useNavigate, useSearch } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Package } from 'lucide-react';

export default function OrderConfirmation() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/order-confirmation' }) as { orderId?: string };

  return (
    <div className="container py-16 max-w-2xl">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl">Order Placed Successfully!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          {search.orderId && (
            <div>
              <p className="text-muted-foreground mb-2">Order ID</p>
              <p className="text-xl font-mono font-semibold">#{search.orderId}</p>
            </div>
          )}
          
          <p className="text-muted-foreground">
            Thank you for your order. You will receive a confirmation email shortly.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Button onClick={() => navigate({ to: '/orders' })}>
              <Package className="mr-2 h-4 w-4" />
              View Orders
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: '/' })}>
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
