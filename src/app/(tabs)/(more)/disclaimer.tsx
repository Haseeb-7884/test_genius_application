import { LegalPage } from '@/components/legal-page';
import { DISCLAIMER } from '@/content/legal';

export default function DisclaimerScreen() {
  return <LegalPage doc={DISCLAIMER} />;
}
