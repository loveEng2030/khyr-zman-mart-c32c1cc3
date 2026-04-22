import { Link } from "@tanstack/react-router";
import { Moon, Sun, ShoppingCart, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";

export function Header() {
  const { theme, toggle } = useTheme();
  const { user, isAdmin, signOut } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-glow text-primary-foreground font-bold shadow-[var(--shadow-soft)]">
            خ
          </div>
          <div className="text-right leading-tight">
            <div className="text-base font-bold text-foreground">سوبر ماركت خير زمان</div>
            <div className="text-[10px] text-muted-foreground">إدارة: سامح الليثي</div>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="تبديل الوضع">
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative" aria-label="السلة">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <Badge className="absolute -top-1 -end-1 h-5 min-w-5 rounded-full bg-accent px-1 text-[10px] text-accent-foreground">
                  {count}
                </Badge>
              )}
            </Button>
          </Link>

          {isAdmin && (
            <Link to="/admin">
              <Button variant="ghost" size="icon" aria-label="لوحة التحكم">
                <LayoutDashboard className="h-5 w-5" />
              </Button>
            </Link>
          )}

          {user ? (
            <Button variant="ghost" size="icon" onClick={signOut} aria-label="تسجيل خروج">
              <LogOut className="h-5 w-5" />
            </Button>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" size="icon" aria-label="تسجيل دخول">
                <UserIcon className="h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
