import { permanentRedirect } from "next/navigation";

export default function OdissaToursPage() {
  permanentRedirect("/packages?search=odisha");
}
