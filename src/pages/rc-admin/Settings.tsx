import { settings } from "@/data/rcContent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RcAdminSettings() {
  const entries = Object.entries(settings);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Site Settings</h2>
        <p className="text-sm text-muted-foreground">Business info shown across the site. Edit <code className="text-xs">src/data/rcContent.ts</code>.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Business</CardTitle></CardHeader>
        <CardContent>
          <dl className="divide-y text-sm">
            {entries.map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-2 py-2">
                <dt className="text-muted-foreground capitalize">{k}</dt>
                <dd className="col-span-2 break-all">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
