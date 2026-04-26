import { useAdminGetAnalytics } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Activity,
  Users,
  Eye,
  ShoppingBag,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

export default function AdminAnalytics() {
  const { data, isLoading } = useAdminGetAnalytics();

  if (isLoading || !data) {
    return <div className="text-muted-foreground">Loading analytics…</div>;
  }

  const stats = [
    { label: "Active sessions (15m)", value: data.activeSessions, icon: Activity, accent: "text-emerald-600" },
    { label: "Logged-in users (15m)", value: data.loggedInUsers, icon: Users, accent: "text-blue-600" },
    { label: "Visits today", value: data.visitsToday, icon: Eye, accent: "text-violet-600" },
    { label: "Visits last 7 days", value: data.visitsLast7Days, icon: CalendarDays, accent: "text-amber-600" },
    { label: "Orders today", value: data.ordersToday, icon: ShoppingBag, accent: "text-pink-600" },
    { label: "Orders last 7 days", value: data.ordersLast7Days, icon: TrendingUp, accent: "text-cyan-600" },
  ];

  const maxV = Math.max(1, ...data.daily.map((d) => d.visits));
  const maxO = Math.max(1, ...data.daily.map((d) => d.orders));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Visitor activity and orders over the last 7 days. Active sessions
          counts unique visitors in the last 15 minutes.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">
                    {s.label}
                  </div>
                  <Icon className={`w-5 h-5 ${s.accent}`} />
                </div>
                <div className="text-3xl font-serif font-bold">{s.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-medium mb-2">Daily activity</h2>
          <p className="text-xs text-muted-foreground mb-6">Visits vs Orders</p>

          <div className="space-y-4">
            {data.daily.map((d) => {
              const date = new Date(d.date + "T00:00:00");
              const label = date.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              });
              return (
                <div key={d.date} className="text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-xs text-muted-foreground">
                      {d.visits} visits · {d.orders} orders
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-violet-500 transition-all"
                        style={{ width: `${(d.visits / maxV) * 100}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-pink-500 transition-all"
                        style={{ width: `${(d.orders / maxO) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-2 rounded-full bg-violet-500" />
              Visits
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-2 rounded-full bg-pink-500" />
              Orders
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
