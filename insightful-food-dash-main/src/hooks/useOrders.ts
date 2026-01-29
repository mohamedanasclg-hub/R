import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Order, CartItem } from '@/types/order';
import { toast } from 'sonner';
import { Json } from '@/integrations/supabase/types';

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const typedOrders: Order[] = (data || []).map(order => ({
        ...order,
        items: (Array.isArray(order.items) ? order.items : []) as unknown as CartItem[],
        status: order.status as Order['status'],
      }));
      
      setOrders(typedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (
    items: CartItem[],
    totalAmount: number,
    customerName?: string,
    tableNumber?: string,
    notes?: string
  ) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({
          items: items as unknown as Json,
          total_amount: totalAmount,
          customer_name: customerName || null,
          table_number: tableNumber || null,
          notes: notes || null,
          status: 'pending' as const,
        })
        .select()
        .single();

      if (error) throw error;
      
      toast.success('Order placed successfully!');
      return data;
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to place order');
      throw error;
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: Order['status']) => {
    try {
      const updateData: { status: 'pending' | 'preparing' | 'completed' | 'cancelled'; completed_at?: string } = { status };
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', orderId);

      if (error) throw error;
      
      toast.success(`Order ${status}`);
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order');
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  return {
    orders,
    loading,
    createOrder,
    updateOrderStatus,
    refetch: fetchOrders,
  };
};
