import { useState } from 'react';
import { MenuItem } from '@/data/menuData';
import { Plus, Minus, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MenuItemCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: (variant?: string) => void;
  onRemove: (variant?: string) => void;
}

export const MenuItemCard = ({ item, quantity, onAdd, onRemove }: MenuItemCardProps) => {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    item.priceVariants?.[0]?.label
  );

  const currentPrice = item.priceVariants
    ? item.priceVariants.find(v => v.label === selectedVariant)?.price || item.price
    : item.price;

  return (
    <div className="menu-card p-4 animate-slide-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {item.isVeg && (
              <span className="flex items-center justify-center w-4 h-4 border border-accent rounded-sm">
                <Leaf className="w-3 h-3 text-accent" />
              </span>
            )}
            <h3 className="font-semibold text-foreground truncate">{item.name}</h3>
          </div>
          
          {item.priceVariants ? (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {item.priceVariants.map((variant) => (
                <button
                  key={variant.label}
                  onClick={() => setSelectedVariant(variant.label)}
                  className={cn(
                    "px-2 py-0.5 text-xs rounded-md transition-colors",
                    selectedVariant === variant.label
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {variant.label} ₹{variant.price}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-lg font-bold text-primary">₹{item.price}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-primary rounded-full px-2 py-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => onRemove(selectedVariant)}
              >
                <Minus className="w-3 h-3" />
              </Button>
              <span className="text-sm font-semibold text-primary-foreground min-w-[20px] text-center">
                {quantity}
              </span>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => onAdd(selectedVariant)}
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => onAdd(selectedVariant)}
              className="btn-primary-gradient rounded-full"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
