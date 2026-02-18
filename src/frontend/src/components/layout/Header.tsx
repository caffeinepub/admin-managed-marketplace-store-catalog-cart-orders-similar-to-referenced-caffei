import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin } from '../../hooks/queries/useCurrentUser';
import { useCart } from '../../state/cart/useCart';
import LoginButton from '../auth/LoginButton';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Package, Settings } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Header() {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();
  const { getItemCount } = useCart();
  const navigate = useNavigate();

  const cartCount = getItemCount();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="/assets/generated/store-logo.dim_512x512.png" 
              alt="Store Logo" 
              className="h-10 w-10 object-contain"
            />
            <span className="font-semibold text-lg hidden sm:inline">Marketplace</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="sm">Store</Button>
            </Link>
            {identity && (
              <Link to="/orders">
                <Button variant="ghost" size="sm">
                  <Package className="mr-2 h-4 w-4" />
                  Orders
                </Button>
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin/products">
                <Button variant="ghost" size="sm">
                  <Settings className="mr-2 h-4 w-4" />
                  Admin
                </Button>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {identity && userProfile && (
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {userProfile.name}
            </span>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            className="relative"
            onClick={() => navigate({ to: '/cart' })}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {cartCount}
              </Badge>
            )}
          </Button>
          
          <LoginButton />
        </div>
      </div>
    </header>
  );
}
