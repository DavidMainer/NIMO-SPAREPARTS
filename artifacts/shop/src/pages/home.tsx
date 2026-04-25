import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListProducts, useListFeaturedProducts } from "@workspace/api-client-react";
import { Search, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);
  const [, setLocation] = useLocation();

  const { data: featuredProducts, isLoading: featuredLoading } = useListFeaturedProducts();
  const { data: searchResults, isLoading: searchLoading } = useListProducts({ search: search || undefined });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const url = new URL(window.location.href);
    if (search) {
      url.searchParams.set("search", search);
    } else {
      url.searchParams.delete("search");
    }
    setLocation(url.pathname + url.search);
  };

  const isSearching = search.length > 0;
  const displayProducts = isSearching ? searchResults : searchResults?.slice(0, 12);

  return (
    <div className="flex flex-col min-h-screen">
      {!isSearching && (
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
                Genuine spare parts. <br/>Built to keep you moving.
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
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl relative bg-background grid grid-cols-2 grid-rows-2 gap-2 p-2">
                <img src="/products/wheel-tire.png" alt="Alloy wheel" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                <img src="/products/car-battery.png" alt="Car battery" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                <img src="/products/engine-oil.png" alt="Engine oil" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
                <img src="/products/brake-pads.png" alt="Brake pads" className="w-full h-full object-contain bg-muted/40 rounded-xl" />
              </div>
            </motion.div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h2 className="text-3xl font-serif font-bold mb-2">
              {isSearching ? `Search Results for "${search}"` : "Shop the Catalog"}
            </h2>
            <p className="text-muted-foreground">
              {isSearching ? `Found ${searchResults?.length || 0} products` : "Quality parts for every make and model."}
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

        {searchLoading || featuredLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
            <p className="text-muted-foreground mb-6">We couldn't find anything matching your search.</p>
            <Button variant="outline" onClick={() => { setSearch(""); setLocation("/"); }}>
              Clear Search
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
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
                        <Badge variant="secondary" className="bg-background text-foreground uppercase tracking-widest">Out of Stock</Badge>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors leading-tight">
                        {product.name}
                      </h3>
                      <span className="font-medium text-foreground whitespace-nowrap">
                        ${product.price.toFixed(2)}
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
  );
}
