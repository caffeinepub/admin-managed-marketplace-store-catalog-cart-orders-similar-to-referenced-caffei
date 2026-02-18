import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../useActor';
import type { CartItem, Currency } from '../../backend';
import { toast } from 'sonner';

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ items, total, currency }: { items: CartItem[]; total: bigint; currency: Currency }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(items, total, currency);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orderHistory'] });
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
    },
    onError: (error: Error) => {
      toast.error('Failed to place order: ' + error.message);
    },
  });
}
