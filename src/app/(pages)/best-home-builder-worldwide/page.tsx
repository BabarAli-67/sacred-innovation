import GuidePage from "@/components/pages/guide/GuidePage";
import { guideMetadata } from "@/components/pages/guide/content";

export const metadata = guideMetadata("builder");

export default function BestHomeBuilderWorldwidePage() {
  return <GuidePage id="builder" />;
}
