import { permanentRedirect } from "next/navigation";

export default function RajasthanToursPage() {
  permanentRedirect("/packages?search=rajasthan");
}
