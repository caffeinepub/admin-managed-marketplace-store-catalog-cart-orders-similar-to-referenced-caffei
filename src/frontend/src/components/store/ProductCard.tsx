import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import type { Product } from '../../backend';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '../../state/cart/cartTypes';
import { useHoverAudio } from './useHoverAudio';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  useHoverAudio(product, isHovering);

  const imageUrl = product.imageBlobs.length > 0 
    ? product.imageBlobs[0].getDirectURL()
    : product.images.length > 0 
    ? product.images[0] 
    : '/assets/generated/store-hero.dim_1600x600.png';

  return (
    <Link to="/product/$productId" params={{ productId: product.id.toString() }}>
      <Card 
        className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full border-border/50"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-5">
          <h3 className="font-semibold text-lg line-clamp-2 mb-2">{product.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        </CardContent>
        <CardFooter className="p-5 pt-0 flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            {formatCurrency(Number(product.price), product.currency)}
          </span>
          {product.categories.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              {product.categories[0]}
            </Badge>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
