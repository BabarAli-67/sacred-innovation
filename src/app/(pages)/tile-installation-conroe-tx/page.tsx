import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("tile");

export default function TileInstallationPage() {
  return <ServiceDetailPage id="tile" />;
}
