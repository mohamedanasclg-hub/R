import { useState } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { KitchenLogin } from '@/components/kitchen/KitchenLogin';
import { OrderCard } from '@/components/kitchen/OrderCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, RefreshCw, ChefHat, AlertCircle, Check, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Order } from '@/types/order';

const KitchenDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { orders, loading, updateOrderStatus, refetch } = useOrders();

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const completedOrders = orders.filter(o => o.status === 'completed');

  if (!isAuthenticated) {
    return <KitchenLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  const OrderGrid = ({ orderList, emptyMessage }: { orderList: Order[]; emptyMessage: string }) => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {orderList.length === 0 ? (
        <div className="col-span-full text-center py-12">
          <p className="text-kitchen-muted">{emptyMessage}</p>
        </div>
      ) : (
        orderList.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onUpdateStatus={updateOrderStatus}
          />
        ))
      )}
    </div>
  );

  return (
    <div className="min-h-screen kitchen-bg">
      {/* Header */}
      <header className="bg-kitchen-card border-b border-kitchen-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/20">
                <ChefHat className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-kitchen-text">Kitchen Dashboard</h1>
                <p className="text-sm text-kitchen-muted">Sumaiya Inn</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={refetch}
                className="border-kitchen-border text-kitchen-text hover:bg-kitchen-card"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Link to="/analytics">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-kitchen-border text-kitchen-text hover:bg-kitchen-card"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAuthenticated(false)}
                className="border-kitchen-border text-kitchen-text hover:bg-kitchen-card"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="order-card flex items-center gap-3">
            <div className="p-3 rounded-xl bg-pending/20">
              <AlertCircle className="w-5 h-5 text-pending" />
            </div>
            <div>
              <p className="text-2xl font-bold text-kitchen-text">{pendingOrders.length}</p>
              <p className="text-sm text-kitchen-muted">New Orders</p>
            </div>
          </div>
          <div className="order-card flex items-center gap-3">
            <div className="p-3 rounded-xl bg-warning/20">
              <ChefHat className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-kitchen-text">{preparingOrders.length}</p>
              <p className="text-sm text-kitchen-muted">Preparing</p>
            </div>
          </div>
          <div className="order-card flex items-center gap-3">
            <div className="p-3 rounded-xl bg-success/20">
              <Check className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-kitchen-text">{completedOrders.length}</p>
              <p className="text-sm text-kitchen-muted">Completed</p>
            </div>
          </div>
        </div>

        {/* Order Tabs */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-kitchen-muted">Loading orders...</p>
          </div>
        ) : (
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="w-full bg-kitchen-card border border-kitchen-border mb-6">
              <TabsTrigger value="pending" className="flex-1 data-[state=active]:bg-pending data-[state=active]:text-white">
                New ({pendingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="preparing" className="flex-1 data-[state=active]:bg-warning data-[state=active]:text-foreground">
                Preparing ({preparingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="flex-1 data-[state=active]:bg-success data-[state=active]:text-white">
                Completed ({completedOrders.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              <OrderGrid orderList={pendingOrders} emptyMessage="No new orders" />
            </TabsContent>
            <TabsContent value="preparing">
              <OrderGrid orderList={preparingOrders} emptyMessage="No orders being prepared" />
            </TabsContent>
            <TabsContent value="completed">
              <OrderGrid orderList={completedOrders} emptyMessage="No completed orders today" />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default KitchenDashboard;
