import { reviews } from "@/data/rcContent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";

export default function RcAdminReviews() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Reviews</h2>
        <p className="text-sm text-muted-foreground">
          {reviews.length} customer reviews. Edit <code className="text-xs">src/data/rcContent.ts</code> to manage.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {reviews.map((r, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span>{r.name}</span>
                <span className="flex">{Array.from({ length: r.rating }).map((_, j) => <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</span>
              </CardTitle>
              <div className="text-xs text-muted-foreground">{r.service} · {r.location}</div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{r.text}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
