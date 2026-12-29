import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, ShoppingCart, LogOut, User as UserIcon, LayoutDashboard, Volume2, VolumeX, MessageCircle, Package, Heart, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useSoundFx } from "@/contexts/SoundContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { openWhatsAppApp } from "@/lib/whatsapp";
import { InstallAppButton } from "@/components/InstallAppButton";
import logo from "@/assets/logo.webp";

const whatsappMessage = "السلام عليكم عاوز استفسر عن طلب";

export function Header() {
  const { theme, toggle } = useTheme();
  const { user, isAdmin, signOut } = useAuth();
  const { count } = useCart();
  const { enabled: soundOn, toggle: toggleSound } = useSoundFx();
  const { count: favCount } = useFavorites();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 max-sm:h-auto max-sm:flex-wrap max-sm:justify-center max-sm:gap-y-1 max-sm:py-2">
        <Link to="/" className="flex items-center gap-2 max-sm:w-full max-sm:justify-center">
          <div className="h-11 w-11 overflow-hidden rounded-full ring-2 ring-primary/40 shadow-[var(--shadow-soft)]">
            <img
              src={logo}
              alt="شعار سوبر ماركت خير زمان"
              width={44}
              height={44}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="text-right leading-tight">
            <div className="text-base font-bold text-foreground">سوبر ماركت خير زمان</div>
            <div className="text-[10px] text-muted-foreground">إدارة: ابو عمر سامح</div>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 max-sm:w-full max-sm:flex-wrap max-sm:justify-center max-sm:gap-1">
          <InstallAppButton />

          <Link
            to="/discounts"
            aria-label="أكبر التخفيضات"
            title="أكبر التخفيضات"
            className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground max-sm:h-8 max-sm:px-1.5"
          >
            <Percent className="h-5 w-5" />
            <span className="hidden lg:inline">التخفيضات</span>
          </Link>

          <Button variant="ghost" size="icon" onClick={toggleSound} aria-label={soundOn ? "كتم الصوت" : "تشغيل الصوت"} className="max-sm:h-8 max-sm:w-8">
            {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5 text-muted-foreground" />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => openWhatsAppApp("201278110854", whatsappMessage)}
            aria-label="تواصل واتساب"
            className="max-sm:h-8 max-sm:w-8"
          >
            <MessageCircle className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon" onClick={toggle} aria-label="تبديل الوضع" className="max-sm:h-8 max-sm:w-8">
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <Link to="/favorites" aria-label="المفضلة">
            <Button variant="ghost" size="icon" className="relative max-sm:h-8 max-sm:w-8">
              <Heart className={`h-5 w-5 ${favCount > 0 ? "fill-destructive text-destructive" : ""}`} />
              {favCount > 0 && (
                <Badge className="absolute -top-1 -end-1 h-5 min-w-5 rounded-full bg-destructive px-1 text-[10px] text-destructive-foreground">
                  {favCount}
                </Badge>
              )}
            </Button>
          </Link>

          <Link to="/cart" data-tour="cart-icon">
            <Button variant="ghost" size="icon" className="relative max-sm:h-8 max-sm:w-8" aria-label="السلة">
              <ShoppingCart className="h-5 w-5" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, y: -4, opacity: 0 }}
                    animate={{ scale: [1.4, 1], y: 0, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                    className="absolute -top-1 -end-1"
                  >
                    <Badge className="h-5 min-w-5 rounded-full bg-accent px-1 text-[10px] text-accent-foreground">
                      {count}
                    </Badge>
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </Link>

          {user && !isAdmin && (
            <Link to="/my-orders">
              <Button variant="ghost" size="icon" aria-label="طلباتي" className="max-sm:h-8 max-sm:w-8">
                <Package className="h-5 w-5" />
              </Button>
            </Link>
          )}

          {isAdmin && (
            <Link to="/admin">
              <Button variant="ghost" size="icon" aria-label="لوحة التحكم" className="max-sm:h-8 max-sm:w-8">
                <LayoutDashboard className="h-5 w-5" />
              </Button>
            </Link>
          )}

          {user ? (
            <Button variant="ghost" size="icon" onClick={signOut} aria-label="تسجيل خروج" className="max-sm:h-8 max-sm:w-8">
              <LogOut className="h-5 w-5" />
            </Button>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" size="icon" aria-label="تسجيل دخول" className="max-sm:h-8 max-sm:w-8">
                <UserIcon className="h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
