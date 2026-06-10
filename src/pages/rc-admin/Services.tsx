import { categories, services } from "@/data/rcContent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function RcAdminServices() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Services Catalog</h2>
        <p className="text-sm text-muted-foreground">
          {services.length} services in {categories.length} categories. Edit <code className="text-xs">src/data/rcContent.ts</code> to change.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {services.map((s) => (
          <Card key={s.slug}>
            <CardHeader className="pb-2 flex-row items-start justify-between gap-2 space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="text-xl">{s.emoji}</span> {s.name}
              </CardTitle>
              {s.priceFrom != null && <Badge variant="secondary">from ৳{s.priceFrom}</Badge>}
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Badge>{s.category}</Badge>
              <p className="text-muted-foreground">{s.shortDesc}</p>
              {s.options && <div className="text-xs text-muted-foreground">Options: {s.options.join(", ")}</div>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
