import { useState } from 'react';
import { CartItem } from '@/types/order';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ShoppingCart, Plus, Minus, Trash2, Receipt, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CartDrawerProps {
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  onUpdateQuantity: (id: string, quantity: number, variant?: string) => void;
  onRemove: (id: string, variant?: string) => void;
  onPlaceOrder: (customerName?: string, tableNumber?: string, notes?: string) => Promise<void>;
  isPlacingOrder: boolean;
}

export const CartDrawer = ({
  items,
  totalAmount,
  totalItems,
  onUpdateQuantity,
  onRemove,
  onPlaceOrder,
  isPlacingOrder,
}: CartDrawerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [showBill, setShowBill] = useState(false);

  const handlePlaceOrder = async () => {
    await onPlaceOrder(customerName, tableNumber, notes);
    setShowBill(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowBill(false);
    setCustomerName('');
    setTableNumber('');
    setNotes('');
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          className={cn(
            "fixed bottom-6 right-6 h-16 rounded-full shadow-elevated z-50 gap-3 px-6",
            "btn-primary-gradient animate-pulse-glow"
          )}
          disabled={totalItems === 0}
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="font-semibold">
            {totalItems} items · ₹{totalAmount}
          </span>
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-display text-xl flex items-center gap-2">
            {showBill ? (
              <>
                <Receipt className="w-5 h-5 text-accent" />
                Order Bill
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5 text-primary" />
                Your Cart
              </>
            )}
          </SheetTitle>
        </SheetHeader>

        {showBill ? (
          <div className="flex-1 flex flex-col mt-4">
            <div className="bg-muted rounded-xl p-4 mb-4">
              <div className="text-center mb-4">
                <h3 className="font-display font-bold text-xl text-primary">Sumaiya Inn</h3>
                <p className="text-sm text-muted-foreground">Multi Cuisine Family Restaurant</p>
              </div>
              
              <div className="border-t border-dashed border-border pt-3 space-y-1 text-sm">
                {customerName && <p>Customer: {customerName}</p>}
                {tableNumber && <p>Table: {tableNumber}</p>}
                <p>Date: {new Date().toLocaleDateString()}</p>
                <p>Time: {new Date().toLocaleTimeString()}</p>
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2">Item</th>
                    <th className="text-center py-2">Qty</th>
                    <th className="text-right py-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={`${item.id}-${item.variant}`} className="border-b border-border/50">
                      <td className="py-2">
                        {item.name}
                        {item.variant && <span className="text-muted-foreground"> ({item.variant})</span>}
                      </td>
                      <td className="text-center py-2">{item.quantity}</td>
                      <td className="text-right py-2">₹{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-border pt-4 mt-4 space-y-2">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{totalAmount}</span>
              </div>
              <p className="text-center text-sm text-muted-foreground">Thank you for dining with us!</p>
            </div>

            <Button onClick={handleClose} className="mt-4 btn-primary-gradient">
              Done
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto mt-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Your cart is empty</p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.id}-${item.variant}`}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.name}</p>
                      {item.variant && (
                        <p className="text-sm text-muted-foreground">{item.variant}</p>
                      )}
                      <p className="text-sm font-semibold text-primary">
                        ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1, item.variant)}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-6 text-center font-semibold">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1, item.variant)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="h-8 w-8"
                        onClick={() => onRemove(item.id, item.variant)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border pt-4 mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Your Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <Input
                    placeholder="Table Number"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                  />
                </div>
                <Textarea
                  placeholder="Special instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />

                <div className="flex justify-between items-center py-2">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold text-primary">₹{totalAmount}</span>
                </div>

                <Button
                  className="w-full h-12 btn-primary-gradient text-lg"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                >
                  {isPlacingOrder ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
