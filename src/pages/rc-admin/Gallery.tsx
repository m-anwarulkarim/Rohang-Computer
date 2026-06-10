import { gallery, galleryCategories } from "@/data/rcContent";
import { galleryImages } from "@/data/rcImages";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function RcAdminGallery() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <p className="text-sm text-muted-foreground">
          {gallery.length} items · {galleryCategories.length - 1} categories. Edit <code className="text-xs">src/data/rcContent.ts</code> and <code className="text-xs">rcImages.ts</code>.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {gallery.map((g) => {
          const img = galleryImages[g.category];
          return (
            <Card key={g.id} className="overflow-hidden">
              <div className="aspect-square bg-muted flex items-center justify-center">
                {img ? <img src={img} alt={g.title} className="h-full w-full object-cover" /> : <span className="text-5xl">{g.emoji}</span>}
              </div>
              <CardContent className="p-2 space-y-1">
                <Badge variant="secondary" className="text-[10px]">{g.category}</Badge>
                <div className="text-xs font-medium line-clamp-1">{g.title}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
