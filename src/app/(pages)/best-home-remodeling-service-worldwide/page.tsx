import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("home");

export default function HomeRemodelingPage() {
  return <ServiceDetailPage id="home" />;
}
