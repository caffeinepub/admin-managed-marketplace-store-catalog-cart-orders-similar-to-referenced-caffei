import { useNavigate } from '@tanstack/react-router';
import { useCart } from '../state/cart/useCart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { EmptyState } from '../components/feedback/QueryState';
import { calculateSubtotal, formatCurrency } from '../state/cart/cartTypes';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const { items, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              title="Your cart is empty"
              description="Add some products to get started"
              action={{
                label: 'Browse Products',
                onClick: () => navigate({ to: '/' }),
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const subtotal = calculateSubtotal(items);
  const currency = items[0].product.currency;

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.product.id.toString()}>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded overflow-hidden bg-muted flex-shrink-0">
                    <img
                      src={item.product.images[0] || '/assets/generated/store-hero.dim_1600x600.png'}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1 truncate">{item.product.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {formatCurrency(Number(item.product.price), item.product.currency)}
                    </p>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center border rounded">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (!isNaN(val) && val > 0) {
                              updateQuantity(item.product.id, val);
                            }
                          }}
                          className="h-8 w-16 text-center border-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.product.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-right font-semibold">
                    {formatCurrency(Number(item.product.price) * item.quantity, item.product.currency)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-lg">
                <span>Subtotal</span>
                <span className="font-semibold">{formatCurrency(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-2xl font-bold pt-4 border-t">
                <span>Total</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button size="lg" className="w-full" onClick={() => navigate({ to: '/checkout' })}>
                <ShoppingBag className="mr-2 h-5 w-5" />
                Proceed to Checkout
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
