import React from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  UserCog,
  BarChart3,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/settings", label: "Site Settings", icon: Settings },
    { href: "/admin/profile", label: "My Profile", icon: UserCog },
  ];

  return (
    <div className="flex min-h-[100dvh]">
      <div className="w-64 border-r bg-sidebar text-sidebar-foreground flex flex-col hidden md:flex">
        <div className="p-6">
          <h2 className="font-serif text-2xl font-bold text-sidebar-primary uppercase">
            NIMO Admin
          </h2>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              location === link.href ||
              (link.href !== "/admin" && location.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}>
                <span
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "hover:bg-sidebar-accent/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Shop
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log out
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden h-16 border-b flex items-center px-4 bg-background">
          <h2 className="font-serif text-xl font-bold text-primary uppercase">NIMO Admin</h2>
        </header>
        <main className="flex-1 p-6 md:p-8 overflow-auto bg-muted/20">{children}</main>
      </div>
    </div>
  );
}
