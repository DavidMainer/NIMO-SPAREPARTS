import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-primary uppercase">NIMO Spareparts &amp; Automotives</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Quality automotive spare parts and accessories. Trusted by drivers, mechanics, and workshops.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-foreground transition-colors">All Products</Link></li>
              <li><Link href="/" className="hover:text-foreground transition-colors">New Arrivals</Link></li>
              <li><Link href="/" className="hover:text-foreground transition-colors">Featured</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-foreground transition-colors">FAQ</Link></li>
              <li><Link href="/" className="hover:text-foreground transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/" className="hover:text-foreground transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} NIMO Spareparts &amp; Automotives. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
