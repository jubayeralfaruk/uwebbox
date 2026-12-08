import { permanentRedirect } from 'next/navigation';

export default function LegacyWebCommerceRedirect() {
  permanentRedirect('/services/software-engineering');
}
