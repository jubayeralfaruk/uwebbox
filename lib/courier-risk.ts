export interface CourierStat {
  provider: 'Steadfast' | 'Pathao' | 'RedX' | 'Paperfly';
  totalParcels: number;
  delivered: number;
  returned: number;
  successRate: number;
}

export interface SampleOrderEvent {
  sampleOrderId: string;
  periodLabel: string;
  courier: CourierStat['provider'];
  zoneLabel: string;
  outcome: 'Delivered' | 'Returned' | 'Unreachable';
  note: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface CourierRiskReport {
  normalizedPhone: string;
  sampleProfileName: string;
  totalOrders: number;
  totalDelivered: number;
  totalReturned: number;
  overallSuccessRate: number;
  riskLevel: RiskLevel;
  riskLabel: string;
  recommendation: string;
  couriers: CourierStat[];
  sampleOrderHistory: SampleOrderEvent[];
  source: 'demo-index' | 'live-api';
  isDemoOnly: true;
  isPredefinedSample: boolean;
  demoBanner: 'DEMO — FICTIONAL SAMPLE DATA';
  demoExplanation: string;
  checkedAt: string;
}

/**
 * Clean future integration boundary for authorized merchant courier APIs.
 * Not activated in Phase 02; live providers remain disabled.
 */
export interface CourierRiskProvider {
  readonly id: string;
  readonly label: string;
  readonly isLive: boolean;
  lookup(normalizedPhone: string): Promise<CourierRiskReport>;
}

export interface DemoSampleMeta {
  phone: string;
  label: string;
  scenario: string;
}

export const DEMO_SAMPLE_NUMBERS: DemoSampleMeta[] = [
  {
    phone: '01711000222',
    label: 'Sample A — Reliable History',
    scenario: 'High completion rate across fictional sample records',
  },
  {
    phone: '01922334455',
    label: 'Sample B — Mixed History',
    scenario: 'Moderate return ratio suggesting pre-dispatch verification',
  },
  {
    phone: '01899555111',
    label: 'Sample C — High Return Risk',
    scenario: 'Repeated fictional returns illustrating risk flagging',
  },
  {
    phone: '01600000104',
    label: 'Sample D — New / No History',
    scenario: 'Zero prior sample parcels illustrating first-time buyer flow',
  },
];

const DEMO_EXPLANATION =
  'DEMO — FICTIONAL SAMPLE DATA. All phone numbers, courier parcel counts, order history rows, and risk indicators displayed here are predefined fictional examples created solely to illustrate the UWebBox Commerce Intelligence interface. No live courier APIs or real customer records are queried.';

/**
 * Normalizes Bangladeshi mobile phone numbers into 11-digit local format (01XXXXXXXXX).
 * Returns null if the number is invalid.
 */
export function normalizeBdPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, '');
  let cleaned = digits;
  if (cleaned.startsWith('+880')) {
    cleaned = '0' + cleaned.slice(4);
  } else if (cleaned.startsWith('880') && cleaned.length === 13) {
    cleaned = '0' + cleaned.slice(3);
  }
  if (!/^01[3-9]\d{8}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function classifyDeliveryRisk(
  totalOrders: number,
  successRate: number
): { riskLevel: RiskLevel; riskLabel: string; recommendation: string } {
  if (totalOrders === 0) {
    return {
      riskLevel: 'moderate',
      riskLabel: 'Sample: New Buyer — No Prior Records',
      recommendation:
        'Illustrative rule: confirm address and order details through a standard confirmation call before COD dispatch.',
    };
  }
  if (successRate >= 82) {
    return {
      riskLevel: 'low',
      riskLabel: 'Sample: Low Return Risk Indicator',
      recommendation:
        'Illustrative rule: eligible for standard Cash-on-Delivery workflow without extra deposit steps.',
    };
  }
  if (successRate >= 55) {
    return {
      riskLevel: 'moderate',
      riskLabel: 'Sample: Moderate Return Risk Indicator',
      recommendation:
        'Illustrative rule: verify recipient availability and delivery address before generating a courier consignment.',
    };
  }
  return {
    riskLevel: 'high',
    riskLabel: 'Sample: High Return Risk Indicator',
    recommendation:
      'Illustrative rule: request partial delivery-fee confirmation before booking parcel pickup.',
  };
}

interface PredefinedProfileData {
  profileName: string;
  stats: Array<Omit<CourierStat, 'successRate'>>;
  history: SampleOrderEvent[];
}

const KNOWN_DEMO_PROFILES: Record<string, PredefinedProfileData> = {
  '01711000222': {
    profileName: 'Fictional Sample A (Reliable Buyer Scenario)',
    stats: [
      { provider: 'Steadfast', totalParcels: 19, delivered: 18, returned: 1 },
      { provider: 'Pathao', totalParcels: 12, delivered: 12, returned: 0 },
      { provider: 'RedX', totalParcels: 7, delivered: 6, returned: 1 },
      { provider: 'Paperfly', totalParcels: 4, delivered: 4, returned: 0 },
    ],
    history: [
      {
        sampleOrderId: 'DEMO-ORD-4082',
        periodLabel: 'Sample · 4 days ago',
        courier: 'Steadfast',
        zoneLabel: 'Sample Zone — Dhaka Metro',
        outcome: 'Delivered',
        note: 'COD collected on first delivery attempt (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-3915',
        periodLabel: 'Sample · 3 weeks ago',
        courier: 'Pathao',
        zoneLabel: 'Sample Zone — Dhaka Metro',
        outcome: 'Delivered',
        note: 'Confirmed and signed at recipient address (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-3640',
        periodLabel: 'Sample · 2 months ago',
        courier: 'RedX',
        zoneLabel: 'Sample Zone — Dhaka Metro',
        outcome: 'Returned',
        note: 'Rescheduled window missed once during holiday (fictional record).',
      },
    ],
  },
  '01922334455': {
    profileName: 'Fictional Sample B (Mixed History Scenario)',
    stats: [
      { provider: 'Steadfast', totalParcels: 8, delivered: 5, returned: 3 },
      { provider: 'Pathao', totalParcels: 6, delivered: 4, returned: 2 },
      { provider: 'RedX', totalParcels: 3, delivered: 2, returned: 1 },
      { provider: 'Paperfly', totalParcels: 1, delivered: 1, returned: 0 },
    ],
    history: [
      {
        sampleOrderId: 'DEMO-ORD-5104',
        periodLabel: 'Sample · 6 days ago',
        courier: 'Pathao',
        zoneLabel: 'Sample Zone — Chattogram',
        outcome: 'Returned',
        note: 'Recipient requested cancellation at doorstep (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-4880',
        periodLabel: 'Sample · 1 month ago',
        courier: 'Steadfast',
        zoneLabel: 'Sample Zone — Chattogram',
        outcome: 'Delivered',
        note: 'Delivered after secondary address confirmation (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-4511',
        periodLabel: 'Sample · 2 months ago',
        courier: 'RedX',
        zoneLabel: 'Sample Zone — Chattogram',
        outcome: 'Delivered',
        note: 'Standard COD handoff completed (fictional record).',
      },
    ],
  },
  '01899555111': {
    profileName: 'Fictional Sample C (High Return Scenario)',
    stats: [
      { provider: 'Steadfast', totalParcels: 11, delivered: 2, returned: 9 },
      { provider: 'Pathao', totalParcels: 8, delivered: 1, returned: 7 },
      { provider: 'RedX', totalParcels: 5, delivered: 1, returned: 4 },
      { provider: 'Paperfly', totalParcels: 2, delivered: 0, returned: 2 },
    ],
    history: [
      {
        sampleOrderId: 'DEMO-ORD-6120',
        periodLabel: 'Sample · 2 days ago',
        courier: 'Steadfast',
        zoneLabel: 'Sample Zone — Regional Hub',
        outcome: 'Unreachable',
        note: 'Phone unreachable across 3 sample rider calls (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-6044',
        periodLabel: 'Sample · 11 days ago',
        courier: 'Pathao',
        zoneLabel: 'Sample Zone — Regional Hub',
        outcome: 'Returned',
        note: 'Parcel refused without inspection (fictional record).',
      },
      {
        sampleOrderId: 'DEMO-ORD-5890',
        periodLabel: 'Sample · 1 month ago',
        courier: 'RedX',
        zoneLabel: 'Sample Zone — Regional Hub',
        outcome: 'Returned',
        note: 'Incomplete address returned to merchant hub (fictional record).',
      },
    ],
  },
  '01600000104': {
    profileName: 'Fictional Sample D (New Buyer — Zero History Scenario)',
    stats: [
      { provider: 'Steadfast', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'Pathao', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'RedX', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'Paperfly', totalParcels: 0, delivered: 0, returned: 0 },
    ],
    history: [],
  },
};

export function isPredefinedDemoPhone(normalizedPhone: string): boolean {
  return Boolean(KNOWN_DEMO_PROFILES[normalizedPhone]);
}

export function aggregateCourierStats(
  normalizedPhone: string,
  rawStats: Array<Omit<CourierStat, 'successRate'>>,
  source: 'demo-index' | 'live-api' = 'demo-index',
  options?: {
    sampleProfileName?: string;
    sampleOrderHistory?: SampleOrderEvent[];
    isPredefinedSample?: boolean;
  }
): CourierRiskReport {
  const couriers: CourierStat[] = rawStats.map((item) => {
    const total = Math.max(0, item.delivered + item.returned);
    const rate = total > 0 ? Math.round((item.delivered / total) * 1000) / 10 : 0;
    return {
      provider: item.provider,
      totalParcels: total,
      delivered: item.delivered,
      returned: item.returned,
      successRate: rate,
    };
  });

  const totalDelivered = couriers.reduce((acc, c) => acc + c.delivered, 0);
  const totalReturned = couriers.reduce((acc, c) => acc + c.returned, 0);
  const totalOrders = totalDelivered + totalReturned;
  const overallSuccessRate =
    totalOrders > 0 ? Math.round((totalDelivered / totalOrders) * 1000) / 10 : 0;

  const { riskLevel, riskLabel, recommendation } = classifyDeliveryRisk(
    totalOrders,
    overallSuccessRate
  );

  return {
    normalizedPhone,
    sampleProfileName:
      options?.sampleProfileName ?? 'Fictional Sample Profile',
    totalOrders,
    totalDelivered,
    totalReturned,
    overallSuccessRate,
    riskLevel,
    riskLabel,
    recommendation,
    couriers,
    sampleOrderHistory: options?.sampleOrderHistory ?? [],
    source,
    isDemoOnly: true,
    isPredefinedSample: options?.isPredefinedSample ?? false,
    demoBanner: 'DEMO — FICTIONAL SAMPLE DATA',
    demoExplanation: DEMO_EXPLANATION,
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Deterministic fictional sample lookup for the public Fraud Checker Demo.
 * Strictly returns predefined fictional sample data — never connects to live courier APIs.
 */
export function lookupDemoCourierProfile(
  normalizedPhone: string
): CourierRiskReport {
  const predefined = KNOWN_DEMO_PROFILES[normalizedPhone];
  if (predefined) {
    return aggregateCourierStats(normalizedPhone, predefined.stats, 'demo-index', {
      sampleProfileName: predefined.profileName,
      sampleOrderHistory: predefined.history,
      isPredefinedSample: true,
    });
  }

  return aggregateCourierStats(
    normalizedPhone,
    [
      { provider: 'Steadfast', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'Pathao', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'RedX', totalParcels: 0, delivered: 0, returned: 0 },
      { provider: 'Paperfly', totalParcels: 0, delivered: 0, returned: 0 },
    ],
    'demo-index',
    {
      sampleProfileName: 'Unregistered Demo Number (No Sample Record)',
      sampleOrderHistory: [],
      isPredefinedSample: false,
    }
  );
}

/**
 * Default demo adapter implementing the future CourierRiskProvider boundary.
 */
export const demoCourierRiskProvider: CourierRiskProvider = {
  id: 'uwebbox-demo-provider',
  label: 'UWebBox Fictional Sample Provider (Demo Only)',
  isLive: false,
  async lookup(normalizedPhone: string) {
    return lookupDemoCourierProfile(normalizedPhone);
  },
};
