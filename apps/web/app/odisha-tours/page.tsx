import { permanentRedirect } from "next/navigation";

export default function OdishaToursPage() {
  permanentRedirect("/packages?search=odisha");
}
