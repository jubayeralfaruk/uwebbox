import { permanentRedirect } from 'next/navigation';

export default function LegacyCommerceIntelligenceRedirect() {
  permanentRedirect('/services/fraud-tracking');
}
