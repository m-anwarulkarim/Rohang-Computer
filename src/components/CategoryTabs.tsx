import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryTabs = ({ activeCategory, onCategoryChange }: CategoryTabsProps) => {
  const { data: categories } = useQuery({
    queryKey: ["public-categories"],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("position").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const categoryTabs = [
    { name: "সকল", display: "সকল" },
    ...(categories?.map((c) => ({ name: c.name, display: c.display_name || c.name })) || []),
  ];

  return (
    <div className="sticky top-14 z-40 bg-background border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 py-2.5 overflow-x-auto scrollbar-hide">
          {categoryTabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => onCategoryChange(tab.name)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-all duration-200 ${
                activeCategory === tab.name
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {tab.display}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
