import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("kitchen");

export default function KitchenRemodelingPage() {
  return <ServiceDetailPage id="kitchen" />;
}
