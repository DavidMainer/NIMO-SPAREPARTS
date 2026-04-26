import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useListProducts,
  useListFeaturedProducts,
  useGetPublicSettings,
} from "@workspace/api-client-react";
import { Search, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

export default function Home() {
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [, setLocation] = useLocation();

  const { data: featuredProducts, isLoading: featuredLoading } = useListFeaturedProducts();
  const { data: settings } = useGetPublicSettings();

  const { data: filteredProducts, isLoading: searchLoading } = useListProducts({
    search: search || undefined,
    category: category || undefined,
  });

  const { data: allProducts } = useListProducts({});

  const categories = useMemo(() => {
    if (!allProducts) return [] as { name: string; count: number }[];
    const counts = new Map<string, number>();
    for (const p of allProducts) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allProducts]);

  const updateUrl = (next: { search?: string; category?: string }) => {
    const url = new URL(window.location.href);
    const nextSearch = next.search ?? search;
    const nextCategory = next.category ?? category;
    if (nextSearch) url.searchParams.set("search", nextSearch);
    else url.searchParams.delete("search");
    if (nextCategory) url.searchParams.set("category", nextCategory);
    else url.searchParams.delete("category");
    setLocation(url.pathname + url.search);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ search });
  };

  const handleSelectCategory = (next: string) => {
    setCategory(next);
    updateUrl({ category: next });
  };

  const isFiltering = search.length > 0 || category.length > 0;
  const displayProducts = isFiltering ? filteredProducts : filteredProducts?.slice(0, 12);

  return (
    <div className="flex flex-col min-h-screen">
      {!isFiltering && (
        <section className="relative bg-muted py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
          <div className="container mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center gap-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 space-y-6"
            >
              <Badge variant="secondary" className="px-3 py-1 text-sm rounded-full bg-primary/10 text-primary border-primary/20">
                Trusted by drivers &amp; workshops
              </Badge>
              <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground leading-tight">
                Genuine spare parts. <br />Built to keep you moving.
              </h1>
              <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                Quality automotive parts and accessories — brakes, batteries, oils, ignition, suspension, and more — shipped fast to your door.
              </p>
              <div className="pt-4">
                <Button size="lg" className="rounded-full px-8 h-12 text-base font-medium">
                  Shop Parts
                </Button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex-1 w-full"
            >
              {settings?.heroImage ? (
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl bg-background">
                  <img
                    src={settings.heroImage}
                    alt="Hero"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl relative bg-background grid grid-cols-2 grid-rows-2 gap-2 p-2">
                  <img src="/products/wheel-tire.png" alt="Alloy wheel" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                  <img src="/products/car-battery.png" alt="Car battery" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                  <img src="/products/engine-oil.png" alt="Engine oil" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                  <img src="/products/brake-pads.png" alt="Brake pads" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {!isFiltering && featuredProducts && featuredProducts.length > 0 && (
        <section className="bg-background border-b">
          <div className="container mx-auto px-4 py-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 text-primary text-sm font-medium uppercase tracking-widest mb-2">
                  <Star className="w-4 h-4 fill-primary" />
                  Best sellers
                </div>
                <h2 className="text-3xl font-serif font-bold">Customer favorites</h2>
              </div>
            </div>

            <div className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory scroll-smooth">
              {featuredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="snap-start shrink-0 w-64 md:w-72"
                >
                  <Link href={`/products/${product.id}`} className="group block">
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted mb-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-none rounded-full">
                        Featured
                      </Badge>
                    </div>
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-medium text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-1">
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground capitalize">{product.category}</p>
                      </div>
                      <span className="font-medium text-foreground whitespace-nowrap">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8">
          <div>
            <h2 className="text-3xl font-serif font-bold mb-2">
              {search
                ? `Search Results for "${search}"`
                : category
                  ? `${category.charAt(0).toUpperCase() + category.slice(1)}`
                  : "Shop the Catalog"}
            </h2>
            <p className="text-muted-foreground">
              {isFiltering
                ? `Found ${filteredProducts?.length ?? 0} product${(filteredProducts?.length ?? 0) === 1 ? "" : "s"}`
                : "Quality parts for every make and model."}
            </p>
          </div>

          <form onSubmit={handleSearch} className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-full bg-muted/50 border-muted focus-visible:ring-primary/20"
            />
          </form>
        </div>

        <div className="flex flex-col md:flex-row gap-10">
          <aside className="md:w-56 shrink-0">
            <div className="md:sticky md:top-24">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Categories
              </h3>
              <nav className="flex md:flex-col flex-wrap gap-2">
                <button
                  onClick={() => handleSelectCategory("")}
                  className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === ""
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                >
                  All products
                  {allProducts && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {allProducts.length}
                    </span>
                  )}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => handleSelectCategory(c.name)}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-colors capitalize ${category === c.name
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                  >
                    {c.name}
                    <span className="ml-2 text-xs text-muted-foreground">{c.count}</span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <div className="flex-1">
            {searchLoading || featuredLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="aspect-square bg-muted rounded-xl" />
                    <div className="h-4 bg-muted rounded w-2/3" />
                    <div className="h-4 bg-muted rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : displayProducts?.length === 0 ? (
              <div className="text-center py-24 bg-muted/30 rounded-2xl border border-dashed">
                <h3 className="text-lg font-medium text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6">
                  We couldn't find anything matching your filters.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setCategory("");
                    setLocation("/");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12">
                {displayProducts?.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                  >
                    <Link href={`/products/${product.id}`} className="group block h-full">
                      <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-muted mb-4">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                        />
                        {product.stock === 0 && (
                          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center">
                            <Badge variant="secondary" className="bg-background text-foreground uppercase tracking-widest">
                              Out of Stock
                            </Badge>
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors leading-tight">
                            {product.name}
                          </h3>
                          <span className="font-medium text-foreground whitespace-nowrap">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground capitalize">{product.category}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
