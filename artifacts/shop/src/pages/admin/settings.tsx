import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAdminGetSettings,
  useAdminUpdateSettings,
  getAdminGetSettingsQueryKey,
  getGetPublicSettingsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Save } from "lucide-react";

const FIELDS: Array<{
  key:
    | "contactPhone1"
    | "contactPhone2"
    | "contactEmail"
    | "socialFacebook"
    | "socialInstagram"
    | "socialTwitter"
    | "socialWhatsapp"
    | "heroImage";
  label: string;
  placeholder: string;
  group: "contact" | "social" | "hero";
  hint?: string;
}> = [
  { key: "contactPhone1", label: "Primary phone", placeholder: "0725218828", group: "contact" },
  { key: "contactPhone2", label: "Secondary phone", placeholder: "0722886402", group: "contact" },
  { key: "contactEmail", label: "Contact email", placeholder: "support@nimoautomotives.com", group: "contact" },
  { key: "socialFacebook", label: "Facebook URL", placeholder: "https://facebook.com/your-page", group: "social" },
  { key: "socialInstagram", label: "Instagram URL", placeholder: "https://instagram.com/your-handle", group: "social" },
  { key: "socialTwitter", label: "X (Twitter) URL", placeholder: "https://x.com/your-handle", group: "social" },
  { key: "socialWhatsapp", label: "WhatsApp number or wa.me link", placeholder: "https://wa.me/254725218828", group: "social" },
  {
    key: "heroImage",
    label: "Homepage hero image URL",
    placeholder: "https://example.com/hero.jpg",
    group: "hero",
    hint: "Leave empty to show the default product collage.",
  },
];

export default function AdminSettings() {
  const { data: settings, isLoading } = useAdminGetSettings();
  const updateMutation = useAdminUpdateSettings();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings) setForm({ ...settings });
  }, [settings]);

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSave = async () => {
    try {
      await updateMutation.mutateAsync({ data: form });
      toast.success("Settings saved");
      queryClient.invalidateQueries({ queryKey: getAdminGetSettingsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetPublicSettingsQueryKey() });
    } catch (e: any) {
      toast.error("Failed to save settings", {
        description: e?.data?.error || e?.message,
      });
    }
  };

  if (isLoading || !settings) {
    return <div className="text-muted-foreground">Loading settings…</div>;
  }

  const groups: Array<{ title: string; subtitle: string; group: "contact" | "social" | "hero" }> = [
    { title: "Contact details", subtitle: "Shown in the footer and on the contact page", group: "contact" },
    { title: "Social links", subtitle: "Leave a field empty to hide that icon", group: "social" },
    { title: "Homepage hero", subtitle: "Replace the default hero collage with a custom image", group: "hero" },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-serif font-bold">Site Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage public contact information, social links, and the homepage hero.
        </p>
      </div>

      {groups.map((g) => (
        <Card key={g.group}>
          <CardContent className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-medium">{g.title}</h2>
              <p className="text-xs text-muted-foreground">{g.subtitle}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {FIELDS.filter((f) => f.group === g.group).map((f) => (
                <div key={f.key} className="space-y-1.5 sm:col-span-2 md:col-span-1">
                  <Label htmlFor={f.key}>{f.label}</Label>
                  <Input
                    id={f.key}
                    placeholder={f.placeholder}
                    value={form[f.key] ?? ""}
                    onChange={(e) => update(f.key, e.target.value)}
                  />
                  {f.hint && (
                    <p className="text-[11px] text-muted-foreground">{f.hint}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button
          onClick={onSave}
          disabled={updateMutation.isPending}
          className="rounded-full"
        >
          <Save className="w-4 h-4 mr-2" />
          {updateMutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
