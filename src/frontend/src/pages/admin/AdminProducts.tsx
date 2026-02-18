import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetProducts } from '../../hooks/queries/useProducts';
import { useArchiveProduct } from '../../hooks/mutations/useAdminProducts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingState, EmptyState, ErrorState } from '../../components/feedback/QueryState';
import ConfirmActionDialog from '../../components/feedback/ConfirmActionDialog';
import { formatCurrency } from '../../state/cart/cartTypes';
import { Plus, Edit, Archive, ArchiveRestore } from 'lucide-react';

export default function AdminProducts() {
  const { data: products, isLoading, error, refetch } = useGetProducts();
  const archiveProduct = useArchiveProduct();
  const navigate = useNavigate();
  const [confirmArchive, setConfirmArchive] = useState<{ open: boolean; productId: bigint | null }>({
    open: false,
    productId: null,
  });

  if (isLoading) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading products..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <ErrorState
          message="Failed to load products. Please try again."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const handleArchive = async () => {
    if (confirmArchive.productId) {
      await archiveProduct.mutateAsync(confirmArchive.productId);
      setConfirmArchive({ open: false, productId: null });
    }
  };

  const activeProducts = products?.filter(p => p.active) || [];
  const archivedProducts = products?.filter(p => !p.active) || [];

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Manage Products</h1>
        <Button onClick={() => navigate({ to: '/admin/products/new' })}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {products?.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              title="No products yet"
              description="Create your first product to get started"
              action={{
                label: 'Add Product',
                onClick: () => navigate({ to: '/admin/products/new' }),
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold mb-4">Active Products ({activeProducts.length})</h2>
            <div className="grid gap-4">
              {activeProducts.map((product) => (
                <Card key={product.id.toString()}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 rounded overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={product.images[0] || '/assets/generated/store-hero.dim_1600x600.png'}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <CardTitle className="mb-2">{product.title}</CardTitle>
                          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="font-bold">
                              {formatCurrency(Number(product.price), product.currency)}
                            </span>
                            {product.categories.map((cat) => (
                              <Badge key={cat} variant="secondary">{cat}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate({ to: '/admin/products/$productId', params: { productId: product.id.toString() } })}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmArchive({ open: true, productId: product.id })}
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          {archivedProducts.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Archived Products ({archivedProducts.length})</h2>
              <div className="grid gap-4">
                {archivedProducts.map((product) => (
                  <Card key={product.id.toString()} className="opacity-60">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="w-20 h-20 rounded overflow-hidden bg-muted flex-shrink-0">
                            <img
                              src={product.images[0] || '/assets/generated/store-hero.dim_1600x600.png'}
                              alt={product.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <CardTitle className="mb-2">{product.title}</CardTitle>
                            <Badge variant="secondary">Archived</Badge>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate({ to: '/admin/products/$productId', params: { productId: product.id.toString() } })}
                        >
                          <ArchiveRestore className="mr-2 h-4 w-4" />
                          Restore
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmActionDialog
        open={confirmArchive.open}
        onOpenChange={(open) => setConfirmArchive({ open, productId: null })}
        title="Archive Product"
        description="Are you sure you want to archive this product? It will be hidden from the storefront but remain in order history."
        onConfirm={handleArchive}
        confirmText="Archive"
      />
    </div>
  );
}
