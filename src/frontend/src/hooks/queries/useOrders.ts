import { useQuery } from '@tanstack/react-query';
import { useActor } from '../useActor';
import type { Order } from '../../backend';

export function useGetOrderHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['orderHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOrderHistory();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['allOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetOrderById(orderId: string | undefined) {
  const { data: orders } = useGetOrderHistory();
  const { data: allOrders } = useGetAllOrders();
  
  const allAvailableOrders = [...(orders || []), ...(allOrders || [])];
  const order = allAvailableOrders.find(o => o.id.toString() === orderId);
  
  return { data: order };
}
