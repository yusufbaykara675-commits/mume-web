import { LegalPageView, legalPageMetadata } from "@/components/site/LegalPage";

export const generateMetadata = legalPageMetadata("teslimat-ve-iade");

export default function Page() {
  return <LegalPageView slug="teslimat-ve-iade" />;
}
