import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("deck");

export default function DeckAndFencingPage() {
  return <ServiceDetailPage id="deck" />;
}
