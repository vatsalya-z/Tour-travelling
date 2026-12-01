import { permanentRedirect } from "next/navigation";

export default function KashmirToursPage() {
  permanentRedirect("/packages?search=kashmir");
}
