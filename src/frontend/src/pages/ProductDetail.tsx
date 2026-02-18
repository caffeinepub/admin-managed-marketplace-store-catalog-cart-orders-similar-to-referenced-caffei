import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProductById } from '../hooks/queries/useProducts';
import { useCart } from '../state/cart/useCart';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingState, ErrorState } from '../components/feedback/QueryState';
import { formatCurrency } from '../state/cart/cartTypes';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function ProductDetail() {
  const { productId } = useParams({ from: '/product/$productId' });
  const { data: product, isLoading } = useGetProductById(productId);
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(0);

  if (isLoading) {
    return (
      <div className="container py-8">
        <LoadingState message="Loading product..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-8">
        <ErrorState
          title="Product not found"
          message="The product you're looking for doesn't exist or has been removed."
        />
        <div className="flex justify-center mt-6">
          <Button onClick={() => navigate({ to: '/' })}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Store
          </Button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(product);
    toast.success('Added to cart');
  };

  const allImages = [
    ...product.imageBlobs.map(blob => blob.getDirectURL()),
    ...product.images
  ];
  
  const images = allImages.length > 0 
    ? allImages 
    : ['/assets/generated/store-hero.dim_1600x600.png'];

  return (
    <div className="container py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/' })}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Store
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Card className="overflow-hidden border-border/50">
            <div className="aspect-square bg-muted">
              <img
                src={images[selectedImage]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          </Card>
          
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded border-2 overflow-hidden transition-all ${
                    selectedImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-border'
                  }`}
                >
                  <img src={img} alt={`${product.title} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-3 tracking-tight">{product.title}</h1>
            <div className="flex items-center gap-2 mb-4">
              {product.categories.map((cat) => (
                <Badge key={cat} variant="secondary">{cat}</Badge>
              ))}
            </div>
            <p className="text-4xl font-bold text-primary">
              {formatCurrency(Number(product.price), product.currency)}
            </p>
          </div>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <h2 className="font-semibold text-lg mb-3">Description</h2>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{product.description}</p>
            </CardContent>
          </Card>

          <Button size="lg" className="w-full h-12 text-base" onClick={handleAddToCart}>
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
