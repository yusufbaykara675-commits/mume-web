import { LegalPageView, legalPageMetadata } from "@/components/site/LegalPage";

export const generateMetadata = legalPageMetadata("mesafeli-satis-sozlesmesi");

export default function Page() {
  return <LegalPageView slug="mesafeli-satis-sozlesmesi" />;
}
