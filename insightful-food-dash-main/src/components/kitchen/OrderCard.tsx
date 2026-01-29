import { Order } from '@/types/order';
import { Button } from '@/components/ui/button';
import { Clock, Check, ChefHat, AlertCircle, Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
}

export const OrderCard = ({ order, onUpdateStatus }: OrderCardProps) => {
  const statusConfig = {
    pending: {
      icon: AlertCircle,
      label: 'New Order',
      color: 'bg-pending text-white',
      cardBorder: 'border-pending',
    },
    preparing: {
      icon: ChefHat,
      label: 'Preparing',
      color: 'bg-warning text-foreground',
      cardBorder: 'border-warning',
    },
    completed: {
      icon: Check,
      label: 'Completed',
      color: 'bg-success text-white',
      cardBorder: 'border-success',
    },
    cancelled: {
      icon: AlertCircle,
      label: 'Cancelled',
      color: 'bg-destructive text-white',
      cardBorder: 'border-destructive',
    },
  };

  const config = statusConfig[order.status];
  const StatusIcon = config.icon;

  return (
    <div
      className={cn(
        "order-card border-l-4 animate-slide-in",
        config.cardBorder
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("status-badge", config.color)}>
              <StatusIcon className="w-3 h-3" />
              {config.label}
            </span>
            {order.table_number && (
              <span className="text-sm text-kitchen-muted">
                Table {order.table_number}
              </span>
            )}
          </div>
          <p className="text-xs text-kitchen-muted flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
          </p>
        </div>
        <span className="text-lg font-bold text-secondary">₹{order.total_amount}</span>
      </div>

      {order.customer_name && (
        <p className="text-sm text-kitchen-text mb-2">
          Customer: <span className="font-medium">{order.customer_name}</span>
        </p>
      )}

      <div className="space-y-2 mb-4">
        {order.items.map((item, index) => (
          <div
            key={`${item.id}-${item.variant}-${index}`}
            className="flex items-center justify-between py-1.5 border-b border-kitchen-border last:border-0"
          >
            <div className="flex items-center gap-2">
              {item.isVeg && <Leaf className="w-3 h-3 text-accent" />}
              <span className="text-kitchen-text">
                {item.name}
                {item.variant && (
                  <span className="text-kitchen-muted"> ({item.variant})</span>
                )}
              </span>
            </div>
            <span className="font-semibold text-kitchen-text">×{item.quantity}</span>
          </div>
        ))}
      </div>

      {order.notes && (
        <div className="bg-kitchen-bg/50 rounded-lg p-2 mb-4">
          <p className="text-xs text-kitchen-muted">Notes:</p>
          <p className="text-sm text-kitchen-text">{order.notes}</p>
        </div>
      )}

      <div className="flex gap-2">
        {order.status === 'pending' && (
          <>
            <Button
              className="flex-1 bg-warning text-foreground hover:bg-warning/90"
              onClick={() => onUpdateStatus(order.id, 'preparing')}
            >
              <ChefHat className="w-4 h-4 mr-2" />
              Start Preparing
            </Button>
            <Button
              variant="destructive"
              onClick={() => onUpdateStatus(order.id, 'cancelled')}
            >
              Cancel
            </Button>
          </>
        )}
        {order.status === 'preparing' && (
          <Button
            className="flex-1 bg-success text-white hover:bg-success/90"
            onClick={() => onUpdateStatus(order.id, 'completed')}
          >
            <Check className="w-4 h-4 mr-2" />
            Mark Complete
          </Button>
        )}
      </div>
    </div>
  );
};
