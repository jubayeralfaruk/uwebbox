import { z } from 'zod';

/**
 * Detects NoSQL operator keys (starting with '$') or prototype pollution keys
 * anywhere inside an untrusted JSON payload.
 */
export function hasNoSqlOperators(value: unknown): boolean {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasNoSqlOperators(item));
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (
      key.startsWith('$') ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype'
    ) {
      return true;
    }
    if (hasNoSqlOperators(nested)) {
      return true;
    }
  }
  return false;
}

export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Application-layer sliding-window firewall for rate limiting sensitive routes
 * (auth, inquiries, courier checks, and AI endpoints).
 */
export class SlidingWindowFirewall {
  private buckets = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
    private readonly maxTrackedKeys = 5000
  ) {}

  private prune(now: number) {
    const cutoff = now - this.windowMs;
    for (const [key, timestamps] of this.buckets.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        this.buckets.delete(key);
      } else {
        this.buckets.set(key, fresh);
      }
    }
    while (this.buckets.size > this.maxTrackedKeys) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey === undefined) break;
      this.buckets.delete(oldestKey);
    }
  }

  check(identifier: string, now = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSec: number;
  } {
    if (this.buckets.size >= this.maxTrackedKeys) {
      this.prune(now);
    }

    const cutoff = now - this.windowMs;
    const timestamps = (this.buckets.get(identifier) ?? []).filter(
      (t) => t > cutoff
    );

    if (timestamps.length >= this.maxRequests) {
      const oldest = timestamps[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - now) / 1000)
      );
      this.buckets.set(identifier, timestamps);
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    timestamps.push(now);
    this.buckets.set(identifier, timestamps);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - timestamps.length),
      retryAfterSec: 0,
    };
  }
}

export const SERVICE_CATEGORIES = [
  'ai-automation',
  'web-commerce',
  'products-tools',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const ServiceCreateSchema = z.object({
  title: z.string().trim().min(3).max(90),
  category: z.enum(SERVICE_CATEGORIES),
  summary: z.string().trim().min(12).max(360),
  deliverables: z.array(z.string().trim().min(2).max(120)).min(1).max(6),
  pricingNote: z.string().trim().min(2).max(60),
  featured: z.boolean().optional().default(false),
});

export const ServiceUpdateSchema = z.object({
  title: z.string().trim().min(3).max(90).optional(),
  category: z.enum(SERVICE_CATEGORIES).optional(),
  summary: z.string().trim().min(12).max(360).optional(),
  deliverables: z.array(z.string().trim().min(2).max(120)).min(1).max(6).optional(),
  pricingNote: z.string().trim().min(2).max(60).optional(),
  featured: z.boolean().optional(),
});

export const InquiryStatusUpdateSchema = z.object({
  status: z.enum(['new', 'reviewed', 'scheduled']),
});

export const InquiryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(140),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone or WhatsApp number.')
    .max(24),
  company: z.string().trim().max(120).optional().default(''),
  serviceInterest: z.string().trim().min(2).max(120),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a brief description of your requirements.')
    .max(2000),
});

export const SendVerificationCodeSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(140),
});

export const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(140),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone or WhatsApp number.')
    .max(24),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128),
  verificationCode: z.string().trim().min(4).max(12).optional(),
});

export const PhoneUpdateSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone or WhatsApp number.')
    .max(24),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(140),
});

export const ResetPasswordSchema = z.object({
  email: z.string().trim().email().max(140),
  token: z.string().trim().min(16).max(128),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128),
});

export const LoginSchema = z.object({
  email: z.string().trim().email().max(140),
  password: z.string().min(1).max(128),
});

export const AdminSetupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(140),
  password: z
    .string()
    .min(10, 'Admin password must be at least 10 characters long.')
    .max(128),
});

export const CourierCheckSchema = z.object({
  phone: z.string().trim().min(8).max(20),
});

export const ThinkRequestSchema = z.object({
  prompt: z.string().trim().min(8, 'Please describe your technical question.').max(4000),
  domain: z
    .enum([
      'architecture',
      'meta-automation',
      'courier-fraud',
      'nextjs-pixel',
      'custom-product',
    ])
    .optional()
    .default('architecture'),
});

export const ResearchRequestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(8, 'Please enter a research topic of at least 8 characters.')
    .max(2000),
});

export const ResearchIdSchema = z
  .string()
  .trim()
  .min(4, 'Invalid interaction ID.')
  .max(160, 'Invalid interaction ID.')
  .regex(/^[a-zA-Z0-9._:-]+$/, 'Invalid interaction ID format.');
