import handFan from "@/assets/services/hand-fan.jpg";
import weddingInvitation from "@/assets/services/wedding-invitation.jpg";
import programCard from "@/assets/services/program-card.jpg";
import idCardPvc from "@/assets/services/id-card-pvc.jpg";
import lanyard from "@/assets/services/lanyard.jpg";
import certificateFrame from "@/assets/services/certificate-frame.jpg";
import schoolProgram from "@/assets/services/school-program.jpg";
import mug from "@/assets/services/mug.jpg";
import tshirt from "@/assets/services/tshirt.jpg";
import keychain from "@/assets/services/keychain.jpg";
import crest from "@/assets/services/crest.jpg";
import trophy from "@/assets/services/trophy.jpg";
import shopPromo from "@/assets/services/shop-promo.jpg";
import hero from "@/assets/services/hero.jpg";

export const heroImage = hero;

export const serviceImages: Record<string, string> = {
  "printed-hand-fan": handFan,
  "wedding-invitation": weddingInvitation,
  "program-card": programCard,
  "id-card-pvc": idCardPvc,
  "id-card-ribbon": lanyard,
  "certificate-frame": certificateFrame,
  "school-madrasa-printing": schoolProgram,
  "mug-printing": mug,
  "tshirt-printing": tshirt,
  "keychain-printing": keychain,
  "crest-design": crest,
  "trophy": trophy,
  "shop-promotion-print": shopPromo,
};

// Map gallery category labels to images
export const galleryImages: Record<string, string> = {
  "Wedding Card": weddingInvitation,
  "Hand Fan": handFan,
  "ID Card": idCardPvc,
  "Certificate": certificateFrame,
  "Trophy": trophy,
  "Crest": crest,
  "Mug": mug,
  "T-shirt": tshirt,
  "Keychain": keychain,
  "Shop Promotion": shopPromo,
};
