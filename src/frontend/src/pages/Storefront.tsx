import { useState, useMemo } from 'react';
import { useGetActiveProducts } from '../hooks/queries/useProducts';
import ProductCard from '../components/store/ProductCard';
import ProductFilters from '../components/store/ProductFilters';
import { LoadingState, EmptyState, ErrorState } from '../components/feedback/QueryState';

export default function Storefront() {
  const { data: products, isLoading, error, refetch } = useGetActiveProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    if (!products) return [];
    const cats = new Set<string>();
    products.forEach(p => p.categories.forEach(c => cats.add(c)));
    return Array.from(cats).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    
    return products.filter(product => {
      const matchesSearch = 
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        selectedCategory === 'all' || 
        product.categories.includes(selectedCategory);
      
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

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

  return (
    <div className="min-h-screen">
      <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden bg-gradient-to-br from-primary/5 to-accent/10">
        <img
          src="/assets/generated/store-hero.dim_1600x600.png"
          alt="Store Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent flex items-end">
          <div className="container pb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-3 tracking-tight">Welcome to Our Store</h1>
            <p className="text-xl text-muted-foreground">Discover quality products at great prices</p>
          </div>
        </div>
      </div>

      <div className="container py-12">
        <ProductFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categories={categories}
        />

        {filteredProducts.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Try adjusting your search or filters"
            action={{
              label: 'Clear Filters',
              onClick: () => {
                setSearchQuery('');
                setSelectedCategory('all');
              },
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id.toString()} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
