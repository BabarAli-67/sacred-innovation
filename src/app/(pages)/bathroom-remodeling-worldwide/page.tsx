import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("bathroom");

export default function BathroomRemodelingPage() {
  return <ServiceDetailPage id="bathroom" />;
}
