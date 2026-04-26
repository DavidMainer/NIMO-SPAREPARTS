import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetPublicSettings } from "@workspace/api-client-react";
import { Phone, Facebook, Instagram, Twitter, MessageCircle } from "lucide-react";

const ALPH_THRESHOLD = 4;
const ALPH_RESET_MS = 1500;

export function Footer() {
  const { data: settings } = useGetPublicSettings();
  const [, setLocation] = useLocation();
  const [clicks, setClicks] = useState(0);
  const [resetTimer, setResetTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleAlphClick = () => {
    if (resetTimer) clearTimeout(resetTimer);
    const next = clicks + 1;
    if (next >= ALPH_THRESHOLD) {
      setClicks(0);
      setLocation("/admin/login");
      return;
    }
    setClicks(next);
    setResetTimer(setTimeout(() => setClicks(0), ALPH_RESET_MS));
  };

  const phone1 = settings?.contactPhone1 || "0725218828";
  const phone2 = settings?.contactPhone2 || "0722886402";
  const email = settings?.contactEmail || "support@nimoautomotives.com";

  const socials: Array<{ url: string; label: string; Icon: typeof Facebook }> = [];
  if (settings?.socialFacebook) socials.push({ url: settings.socialFacebook, label: "Facebook", Icon: Facebook });
  if (settings?.socialInstagram) socials.push({ url: settings.socialInstagram, label: "Instagram", Icon: Instagram });
  if (settings?.socialTwitter) socials.push({ url: settings.socialTwitter, label: "X", Icon: Twitter });
  if (settings?.socialWhatsapp) socials.push({ url: settings.socialWhatsapp, label: "WhatsApp", Icon: MessageCircle });

  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-primary uppercase">
              NIMO Spareparts &amp; Automotives
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Quality automotive spare parts and accessories. Trusted by drivers, mechanics, and workshops.
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                {socials.map(({ url, label, Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-full border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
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
            <h4 className="font-medium mb-4">Contact &amp; Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href={`tel:${phone1}`} className="inline-flex items-center gap-2 hover:text-foreground transition-colors">
                  <Phone className="w-3.5 h-3.5" />
                  {phone1}
                </a>
              </li>
              <li>
                <a href={`tel:${phone2}`} className="inline-flex items-center gap-2 hover:text-foreground transition-colors">
                  <Phone className="w-3.5 h-3.5" />
                  {phone2}
                </a>
              </li>
              <li>
                <a href={`mailto:${email}`} className="hover:text-foreground transition-colors break-all">
                  {email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()}{" "}
            <span
              onClick={handleAlphClick}
              className="cursor-default select-none"
              aria-hidden="true"
              title=""
            >
              ALPH
            </span>{" "}
            — NIMO Spareparts &amp; Automotives. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
