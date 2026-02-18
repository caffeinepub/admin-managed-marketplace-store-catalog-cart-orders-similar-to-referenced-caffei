import { useQuery } from '@tanstack/react-query';
import { useActor } from '../useActor';
import type { Product } from '../../backend';

export function useGetProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetActiveProducts() {
  const { data: products, ...rest } = useGetProducts();
  
  return {
    ...rest,
    data: products?.filter(p => p.active) || [],
  };
}

export function useGetProductById(productId: string | undefined) {
  const { data: products, ...rest } = useGetProducts();
  
  return {
    ...rest,
    data: products?.find(p => p.id.toString() === productId),
  };
}
