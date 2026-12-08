import {
  BarChart3,
  Bot,
  Box,
  Code2,
  Cpu,
  Eye,
  Globe,
  Layers,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import type { CmsIconName } from '@/lib/cms-content';

export default function CmsIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: CmsIconName;
  className?: string;
}) {
  switch (name) {
    case 'bot':
      return <Bot className={className} />;
    case 'phone':
      return <PhoneCall className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'chart':
      return <BarChart3 className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'globe':
    default:
      return <Globe className={className} />;
  }
}
