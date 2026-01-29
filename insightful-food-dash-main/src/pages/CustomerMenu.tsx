import { useState, useMemo, useRef } from 'react';
import { menuCategories } from '@/data/menuData';
import { useCart } from '@/hooks/useCart';
import { useOrders } from '@/hooks/useOrders';
import { CategoryNav } from '@/components/menu/CategoryNav';
import { MenuItemCard } from '@/components/menu/MenuItemCard';
import { CartDrawer } from '@/components/menu/CartDrawer';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

const CustomerMenu = () => {
  const [activeCategory, setActiveCategory] = useState(menuCategories[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { items, addItem, removeItem, updateQuantity, clearCart, totalAmount, totalItems } = useCart();
  const { createOrder } = useOrders();

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return menuCategories;

    const query = searchQuery.toLowerCase();
    return menuCategories
      .map(category => ({
        ...category,
        items: category.items.filter(item =>
          item.name.toLowerCase().includes(query)
        ),
      }))
      .filter(category => category.items.length > 0);
  }, [searchQuery]);

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    categoryRefs.current[categoryId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getItemQuantity = (itemId: string, variant?: string) => {
    return items.filter(i => i.id === itemId && i.variant === variant)
      .reduce((sum, i) => sum + i.quantity, 0);
  };

  const handlePlaceOrder = async (customerName?: string, tableNumber?: string, notes?: string) => {
    setIsPlacingOrder(true);
    try {
      await createOrder(items, totalAmount, customerName, tableNumber, notes);
      clearCart();
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-display font-bold text-primary">Sumaiya Inn</h1>
              <p className="text-sm text-muted-foreground">Multi Cuisine Family Restaurant</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </header>

      {/* Category Navigation */}
      <CategoryNav
        categories={menuCategories}
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
      />

      {/* Menu Items */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            ref={(el) => { categoryRefs.current[category.id] = el; }}
            className="mb-8 scroll-mt-32"
          >
            <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
              <span className="text-2xl">{category.icon}</span>
              {category.name}
            </h2>
            <div className="grid gap-3">
              {category.items.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  quantity={getItemQuantity(item.id, item.priceVariants?.[0]?.label)}
                  onAdd={(variant) => {
                    const price = variant && item.priceVariants
                      ? item.priceVariants.find(v => v.label === variant)?.price || item.price
                      : item.price;
                    addItem({
                      id: item.id,
                      name: item.name,
                      price,
                      variant,
                      isVeg: item.isVeg,
                    });
                  }}
                  onRemove={(variant) => {
                    const cartItem = items.find(i => i.id === item.id && i.variant === variant);
                    if (cartItem && cartItem.quantity > 1) {
                      updateQuantity(item.id, cartItem.quantity - 1, variant);
                    } else {
                      removeItem(item.id, variant);
                    }
                  }}
                />
              ))}
            </div>
          </div>
        ))}

        {filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No dishes found for "{searchQuery}"</p>
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        items={items}
        totalAmount={totalAmount}
        totalItems={totalItems}
        onUpdateQuantity={updateQuantity}
        onRemove={removeItem}
        onPlaceOrder={handlePlaceOrder}
        isPlacingOrder={isPlacingOrder}
      />
    </div>
  );
};

export default CustomerMenu;
