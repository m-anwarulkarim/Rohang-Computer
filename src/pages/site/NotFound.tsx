import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useUi } from "@/components/site/UiContext";

export default function NotFound() {
  const { lang } = useUi();
  const bn = lang === "bn";
  return (
    <div className="container-page py-24 text-center">
      <div className="text-7xl mb-4">🖨️</div>
      <h1 className="font-display text-4xl font-extrabold mb-2">{bn ? "পেজ পাওয়া যায়নি" : "Page Not Found"}</h1>
      <p className="text-muted-foreground mb-6">{bn ? "আপনি যে পেজ খুঁজছেন সেটি নেই।" : "The page you're looking for doesn't exist."}</p>
      <Button asChild><Link to="/">{bn ? "হোমে ফিরে যান" : "Back to Home"}</Link></Button>
    </div>
  );
}
