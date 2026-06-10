import { faqs } from "@/data/rcContent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

const siteRoutes = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/services", label: "Services" },
  { path: "/gallery", label: "Gallery" },
  { path: "/pricing", label: "Pricing" },
  { path: "/order", label: "Order" },
  { path: "/contact", label: "Contact" },
];

export default function RcAdminPages() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Site pages</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {siteRoutes.map((r) => (
            <Button key={r.path} asChild size="sm" variant="outline">
              <Link to={r.path} target="_blank"><ExternalLink className="h-3.5 w-3.5" /> {r.label}</Link>
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">FAQ ({faqs.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {faqs.map((f, i) => (
            <div key={i} className="border-l-2 border-primary/40 pl-3">
              <div className="font-medium">{f.q}</div>
              <div className="text-muted-foreground">{f.a}</div>
            </div>
          ))}
          <div className="text-xs text-muted-foreground pt-2">Edit <code>src/data/rcContent.ts</code> to update FAQ.</div>
        </CardContent>
      </Card>
    </div>
  );
}
