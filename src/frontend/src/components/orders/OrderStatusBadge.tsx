import { Badge } from '@/components/ui/badge';
import { OrderStatus } from '../../backend';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const getVariant = () => {
    if (status === OrderStatus.completed || status === OrderStatus.paid) return 'default';
    if (status === OrderStatus.cancelled) return 'destructive';
    return 'secondary';
  };

  const getLabel = () => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <Badge variant={getVariant()}>
      {getLabel()}
    </Badge>
  );
}
