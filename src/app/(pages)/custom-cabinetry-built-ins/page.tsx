import ServiceDetailPage from "@/components/pages/service/ServiceDetailPage";
import { serviceMetadata } from "@/components/pages/service/content";

export const metadata = serviceMetadata("cabinet");

export default function CabinetInstallationPage() {
  return <ServiceDetailPage id="cabinet" />;
}
