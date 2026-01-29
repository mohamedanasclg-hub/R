import { useState, useMemo } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { KitchenLogin } from '@/components/kitchen/KitchenLogin';
import { StatCard } from '@/components/analytics/StatCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LogOut, ChefHat, DollarSign, ShoppingBag, TrendingUp, 
  Users, Clock, BarChart3, ArrowLeft 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { format, subDays, isToday, isThisWeek, isThisMonth, startOfDay } from 'date-fns';

const COLORS = ['#dc2626', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

const AnalyticsDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { orders, loading } = useOrders();

  const analytics = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'completed');
    
    // Total stats
    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    const totalOrders = completedOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Today's stats
    const todayOrders = completedOrders.filter(o => isToday(new Date(o.created_at)));
    const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);

    // Weekly stats
    const weekOrders = completedOrders.filter(o => isThisWeek(new Date(o.created_at)));
    const weekRevenue = weekOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);

    // Monthly stats
    const monthOrders = completedOrders.filter(o => isThisMonth(new Date(o.created_at)));
    const monthRevenue = monthOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);

    // Daily revenue for last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayOrders = completedOrders.filter(
        o => startOfDay(new Date(o.created_at)).getTime() === startOfDay(date).getTime()
      );
      return {
        date: format(date, 'EEE'),
        revenue: dayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0),
        orders: dayOrders.length,
      };
    });

    // Popular items
    const itemCounts: Record<string, { name: string; count: number; revenue: number }> = {};
    completedOrders.forEach(order => {
      order.items.forEach(item => {
        if (!itemCounts[item.name]) {
          itemCounts[item.name] = { name: item.name, count: 0, revenue: 0 };
        }
        itemCounts[item.name].count += item.quantity;
        itemCounts[item.name].revenue += item.price * item.quantity;
      });
    });
    const popularItems = Object.values(itemCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Order status distribution
    const statusCounts = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const statusData = [
      { name: 'Completed', value: statusCounts.completed || 0, color: '#10b981' },
      { name: 'Preparing', value: statusCounts.preparing || 0, color: '#f59e0b' },
      { name: 'Pending', value: statusCounts.pending || 0, color: '#3b82f6' },
      { name: 'Cancelled', value: statusCounts.cancelled || 0, color: '#dc2626' },
    ].filter(s => s.value > 0);

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      todayOrders: todayOrders.length,
      todayRevenue,
      weekOrders: weekOrders.length,
      weekRevenue,
      monthOrders: monthOrders.length,
      monthRevenue,
      last7Days,
      popularItems,
      statusData,
    };
  }, [orders]);

  if (!isAuthenticated) {
    return <KitchenLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen kitchen-bg">
      {/* Header */}
      <header className="bg-kitchen-card border-b border-kitchen-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/kitchen">
                <Button variant="ghost" size="icon" className="text-kitchen-muted hover:text-kitchen-text">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="p-2 rounded-xl bg-primary/20">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-kitchen-text">Business Analytics</h1>
                <p className="text-sm text-kitchen-muted">Sumaiya Inn Performance</p>
              </div>
            </div>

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
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-kitchen-muted">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard
                title="Today's Revenue"
                value={`₹${analytics.todayRevenue.toLocaleString()}`}
                subtitle={`${analytics.todayOrders} orders`}
                icon={DollarSign}
              />
              <StatCard
                title="This Week"
                value={`₹${analytics.weekRevenue.toLocaleString()}`}
                subtitle={`${analytics.weekOrders} orders`}
                icon={TrendingUp}
              />
              <StatCard
                title="This Month"
                value={`₹${analytics.monthRevenue.toLocaleString()}`}
                subtitle={`${analytics.monthOrders} orders`}
                icon={ShoppingBag}
              />
              <StatCard
                title="Avg Order Value"
                value={`₹${analytics.avgOrderValue.toFixed(0)}`}
                subtitle={`${analytics.totalOrders} total orders`}
                icon={Users}
              />
            </div>

            {/* Charts */}
            <Tabs defaultValue="revenue" className="w-full">
              <TabsList className="w-full bg-kitchen-card border border-kitchen-border mb-6">
                <TabsTrigger value="revenue" className="flex-1">Revenue Trend</TabsTrigger>
                <TabsTrigger value="popular" className="flex-1">Popular Items</TabsTrigger>
                <TabsTrigger value="orders" className="flex-1">Order Status</TabsTrigger>
              </TabsList>

              <TabsContent value="revenue">
                <div className="order-card">
                  <h3 className="text-lg font-semibold text-kitchen-text mb-4">Last 7 Days Revenue</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analytics.last7Days}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1f2937',
                            border: '1px solid #374151',
                            borderRadius: '8px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#dc2626"
                          strokeWidth={3}
                          dot={{ fill: '#dc2626', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="popular">
                <div className="order-card">
                  <h3 className="text-lg font-semibold text-kitchen-text mb-4">Top Selling Items</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.popularItems} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis type="number" stroke="#9ca3af" />
                        <YAxis dataKey="name" type="category" width={120} stroke="#9ca3af" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1f2937',
                            border: '1px solid #374151',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="orders">
                <div className="order-card">
                  <h3 className="text-lg font-semibold text-kitchen-text mb-4">Order Status Distribution</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.statusData}
                          cx="50%"
                          cy="50%"
                          outerRadius={120}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics.statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1f2937',
                            border: '1px solid #374151',
                            borderRadius: '8px',
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Popular Items Table */}
            <div className="order-card mt-6">
              <h3 className="text-lg font-semibold text-kitchen-text mb-4">Product Performance</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-kitchen-border">
                      <th className="text-left py-3 px-4 text-kitchen-muted text-sm">Item</th>
                      <th className="text-center py-3 px-4 text-kitchen-muted text-sm">Qty Sold</th>
                      <th className="text-right py-3 px-4 text-kitchen-muted text-sm">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.popularItems.map((item, index) => (
                      <tr key={item.name} className="border-b border-kitchen-border/50">
                        <td className="py-3 px-4 text-kitchen-text">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                              {index + 1}
                            </span>
                            {item.name}
                          </span>
                        </td>
                        <td className="text-center py-3 px-4 text-kitchen-text font-semibold">
                          {item.count}
                        </td>
                        <td className="text-right py-3 px-4 text-secondary font-bold">
                          ₹{item.revenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AnalyticsDashboard;
