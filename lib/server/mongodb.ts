import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type MongooseType from 'mongoose';
import {
  cloneDefaultCmsContent,
  type CmsContent,
  type CmsContentUpdateInput,
} from '../cms-content';
import {
  CATEGORY_LABELS,
  INITIAL_UWEBBOX_SERVICES,
  type UWebBoxService,
} from '../catalog-seed';
import type { ServiceCategory } from '../security';
import {
  DEFAULT_SITE_SETTINGS,
  PRIMARY_SITE_URL,
  normalizeOptionalExternalUrl,
  normalizePrimaryCanonicalUrl,
  normalizePrimarySupportEmail,
  type SiteSettings,
  type SiteSettingsUpdateInput,
} from '../site-settings';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  resetTokenHash?: string;
  resetTokenExpiresAt?: string;
  role: 'admin' | 'client';
  provider: 'password' | 'google';
  emailVerified: boolean;
  createdAt: string;
}

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceInterest: string;
  message: string;
  status: 'new' | 'reviewed' | 'scheduled';
  emailDispatched: boolean;
  createdAt: string;
}

export type IchartLeadStatus = 'New' | 'Sent APK/Code' | 'Active' | 'Expired';
export type IchartTrialDuration = '7 Days' | '1 Month';

export interface StoredIchartLead {
  id: string;
  clinicName: string;
  contactName: string;
  phone: string;
  email: string;
  cityCountry: string;
  trialDuration: IchartTrialDuration;
  status: IchartLeadStatus;
  createdAt: string;
}

export type WebBuildLeadStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';
export type WebBuildType = 'Landing Page' | 'Full E-Commerce Store' | 'Custom Web App';

export interface StoredWebBuildLead {
  id: string;
  name: string;
  businessName: string;
  websiteType: WebBuildType;
  phone: string;
  email: string;
  brief: string;
  status: WebBuildLeadStatus;
  createdAt: string;
}

interface MongoModelsBundle {
  mongoose: typeof MongooseType;
  UserModel: MongooseType.Model<any>;
  ServiceModel: MongooseType.Model<any>;
  InquiryModel: MongooseType.Model<any>;
  IchartLeadModel: MongooseType.Model<any>;
  WebBuildLeadModel: MongooseType.Model<any>;
  SiteSettingsModel: MongooseType.Model<any>;
  CmsContentModel: MongooseType.Model<any>;
  EmailVerificationModel: MongooseType.Model<any>;
}

interface EmailVerificationEntry {
  email: string;
  codeHash: string;
  expiresAt: string;
}

interface MemoryStore {
  users: StoredUser[];
  services: UWebBoxService[];
  inquiries: StoredInquiry[];
  ichartLeads: StoredIchartLead[];
  webBuildLeads: StoredWebBuildLead[];
  siteSettings: SiteSettings;
  cmsContent: CmsContent;
  emailVerifications: EmailVerificationEntry[];
}

const globalForUWebBox = globalThis as unknown as {
  __uwebboxMongoBundlePromise?: Promise<MongoModelsBundle | null>;
  __uwebboxMemoryStore?: MemoryStore;
};

function cloneDefaultSettings(): SiteSettings {
  return {
    ...DEFAULT_SITE_SETTINGS,
    socials: { ...DEFAULT_SITE_SETTINGS.socials },
    seo: {
      ...DEFAULT_SITE_SETTINGS.seo,
      keywords: [...DEFAULT_SITE_SETTINGS.seo.keywords],
      alternateBrandNames: [...DEFAULT_SITE_SETTINGS.seo.alternateBrandNames],
    },
    outcomes: DEFAULT_SITE_SETTINGS.outcomes.map((o) => ({ ...o })),
  };
}

function isNodeTestRun(): boolean {
  return (
    process.env.NODE_ENV === 'test' ||
    process.execArgv.some((arg) => arg === '--test' || arg.startsWith('--test'))
  );
}

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_CMS_FILE = path.join(LOCAL_DATA_DIR, 'cms-store.json');
const LOCAL_SETTINGS_FILE = path.join(LOCAL_DATA_DIR, 'site-settings.json');

function readLocalJson<T>(filePath: string): T | null {
  if (isNodeTestRun()) return null;
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalJson(filePath: string, data: unknown): void {
  if (isNodeTestRun()) return;
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem environments (e.g. serverless without MongoDB)
  }
}

function getMemoryStore(): MemoryStore {
  if (!globalForUWebBox.__uwebboxMemoryStore) {
    const diskSettings = readLocalJson<SiteSettings>(LOCAL_SETTINGS_FILE);
    const diskCms = readLocalJson<CmsContent>(LOCAL_CMS_FILE);
    globalForUWebBox.__uwebboxMemoryStore = {
      users: [],
      services: INITIAL_UWEBBOX_SERVICES.map((s) => ({ ...s })),
      siteSettings: diskSettings
        ? { ...cloneDefaultSettings(), ...diskSettings }
        : cloneDefaultSettings(),
      cmsContent: diskCms
        ? { ...cloneDefaultCmsContent(), ...diskCms }
        : cloneDefaultCmsContent(),
      emailVerifications: [],
      ichartLeads: [],
      webBuildLeads: [],
      inquiries: [
        {
          id: 'inq-seed-1',
          name: 'Tanvir Rahman',
          email: 'tanvir@dhakaretail.example',
          phone: '01711000222',
          company: 'Dhaka Retail House',
          serviceInterest: 'Meta AI Comment Shield & Inbox Conversion',
          message:
            'We handle 450+ daily Facebook comments and want automated spam hiding plus Steadfast fake-order checks before dispatch.',
          status: 'new',
          emailDispatched: false,
          createdAt: '2026-12-01T10:30:00.000Z',
        },
      ],
    };
  }
  return globalForUWebBox.__uwebboxMemoryStore;
}

/**
 * Lazily imports and connects Mongoose only when MONGODB_URI is configured,
 * keeping cold-start dev server boot fast when running in preview mode.
 */
async function getMongoBundle(): Promise<MongoModelsBundle | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return null;
  }

  try {
    if (!globalForUWebBox.__uwebboxMongoBundlePromise) {
      globalForUWebBox.__uwebboxMongoBundlePromise = (async () => {
        const mod = await import('mongoose');
        const mongoose = mod.default;
        const { Schema } = mongoose;

        if (Number(mongoose.connection.readyState) === 2) {
          await mongoose.connection.asPromise();
        } else if (Number(mongoose.connection.readyState) !== 1) {
          await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 20000,
            maxPoolSize: 5,
            minPoolSize: 0,
            maxIdleTimeMS: 30000,
          });
        }

        const UserSchema = new Schema(
          {
            name: { type: String, required: true, trim: true },
            email: {
              type: String,
              required: true,
              unique: true,
              lowercase: true,
              trim: true,
            },
            phone: { type: String, default: '', trim: true },
            passwordHash: { type: String, default: undefined },
            resetTokenHash: { type: String, default: undefined },
            resetTokenExpiresAt: { type: String, default: undefined },
            role: { type: String, enum: ['admin', 'client'], default: 'client' },
            provider: {
              type: String,
              enum: ['password', 'google'],
              default: 'password',
            },
            emailVerified: { type: Boolean, default: false },
          },
          { timestamps: true }
        );

        const ServiceSchema = new Schema(
          {
            slug: { type: String, required: true, unique: true, trim: true },
            number: { type: String, required: true },
            title: { type: String, required: true, trim: true },
            category: {
              type: String,
              enum: ['ai-automation', 'web-commerce', 'products-tools'],
              required: true,
            },
            summary: { type: String, required: true },
            deliverables: [{ type: String }],
            pricingNote: { type: String, required: true },
            featured: { type: Boolean, default: false },
          },
          { timestamps: true }
        );

        const InquirySchema = new Schema(
          {
            name: { type: String, required: true, trim: true },
            email: { type: String, required: true, trim: true },
            phone: { type: String, required: true, trim: true },
            company: { type: String, default: '' },
            serviceInterest: { type: String, required: true },
            message: { type: String, required: true },
            status: {
              type: String,
              enum: ['new', 'reviewed', 'scheduled'],
              default: 'new',
            },
            emailDispatched: { type: Boolean, default: false },
          },
          { timestamps: true }
        );

        const SiteSettingsSchema = new Schema(
          {
            key: { type: String, required: true, unique: true, default: 'primary' },
            brandName: { type: String, required: true },
            legalBrandName: { type: String, required: true },
            tagline: { type: String, required: true },
            defaultTheme: {
              type: String,
              enum: ['light', 'dark', 'system'],
              default: 'light',
            },
            heroEyebrow: { type: String, required: true },
            heroHeadline: { type: String, required: true },
            heroSubheadline: { type: String, required: true },
            heroPrimaryCta: { type: String, required: true },
            heroSecondaryCta: { type: String, required: true },
            supportEmail: { type: String, required: true },
            secondaryEmail: { type: String, required: true },
            phoneDisplay: { type: String, required: true },
            locationLine: { type: String, required: true },
            openSource3dUrl: { type: String, default: '' },
            openSource3dLabel: { type: String, required: true },
            metaPixelId: { type: String, default: '' },
            gaMeasurementId: { type: String, default: '' },
            socials: {
              facebook: { type: String, default: '' },
              instagram: { type: String, default: '' },
              linkedin: { type: String, default: '' },
              youtube: { type: String, default: '' },
              telegram: { type: String, default: '' },
            },
            seo: {
              canonicalUrl: { type: String, required: true },
              metaTitle: { type: String, required: true },
              metaDescription: { type: String, required: true },
              keywords: [{ type: String }],
              alternateBrandNames: [{ type: String }],
            },
            outcomes: [
              {
                metric: { type: String, required: true },
                timeframe: { type: String, required: true },
                title: { type: String, required: true },
                summary: { type: String, required: true },
              },
            ],
          },
          { timestamps: true }
        );

        const CmsContentSchema = new Schema(
          {
            key: { type: String, required: true, unique: true, default: 'primary' },
            payload: { type: Schema.Types.Mixed, required: true },
          },
          { timestamps: true }
        );

        const EmailVerificationSchema = new Schema(
          {
            email: {
              type: String,
              required: true,
              unique: true,
              lowercase: true,
              trim: true,
            },
            codeHash: { type: String, required: true },
            expiresAt: { type: String, required: true },
          },
          { timestamps: true }
        );

        const UserModel =
          mongoose.models.UWebBoxUser ||
          mongoose.model('UWebBoxUser', UserSchema);
        const ServiceModel =
          mongoose.models.UWebBoxService ||
          mongoose.model('UWebBoxService', ServiceSchema);
        const InquiryModel =
          mongoose.models.UWebBoxInquiry ||
          mongoose.model('UWebBoxInquiry', InquirySchema);
        const SiteSettingsModel =
          mongoose.models.UWebBoxSiteSettings ||
          mongoose.model('UWebBoxSiteSettings', SiteSettingsSchema);
        const CmsContentModel =
          mongoose.models.UWebBoxCmsContent ||
          mongoose.model('UWebBoxCmsContent', CmsContentSchema);
        const EmailVerificationModel =
          mongoose.models.UWebBoxEmailVerification ||
          mongoose.model('UWebBoxEmailVerification', EmailVerificationSchema);

        const IchartLeadSchema = new Schema(
          {
            clinicName: { type: String, required: true },
            contactName: { type: String, required: true },
            phone: { type: String, required: true },
            email: { type: String, required: true },
            cityCountry: { type: String, required: true },
            trialDuration: {
              type: String,
              enum: ['7 Days', '1 Month'],
              required: true,
            },
            status: {
              type: String,
              enum: ['New', 'Sent APK/Code', 'Active', 'Expired'],
              default: 'New',
            },
          },
          { timestamps: true, collection: 'ichart_leads' }
        );

        const WebBuildLeadSchema = new Schema(
          {
            name: { type: String, required: true },
            businessName: { type: String, required: true },
            websiteType: {
              type: String,
              enum: ['Landing Page', 'Full E-Commerce Store', 'Custom Web App'],
              required: true,
            },
            phone: { type: String, required: true },
            email: { type: String, required: true },
            brief: { type: String, required: true },
            status: {
              type: String,
              enum: ['New', 'Contacted', 'In Progress', 'Completed'],
              default: 'New',
            },
          },
          { timestamps: true, collection: 'web_build_leads' }
        );

        const IchartLeadModel =
          mongoose.models.IchartLead ||
          mongoose.model('IchartLead', IchartLeadSchema);
        const WebBuildLeadModel =
          mongoose.models.WebBuildLead ||
          mongoose.model('WebBuildLead', WebBuildLeadSchema);

        return {
          mongoose,
          UserModel,
          ServiceModel,
          InquiryModel,
          IchartLeadModel,
          WebBuildLeadModel,
          SiteSettingsModel,
          CmsContentModel,
          EmailVerificationModel,
        };
      })().catch(() => {
        globalForUWebBox.__uwebboxMongoBundlePromise = undefined;
        return null;
      });
    }

    let bundle = await globalForUWebBox.__uwebboxMongoBundlePromise;
    if (!bundle || Number(bundle.mongoose.connection.readyState) !== 1) {
      // Reset stale/disconnected cached promise so the next request can reconnect cleanly
      globalForUWebBox.__uwebboxMongoBundlePromise = undefined;
      if (bundle && Number(bundle.mongoose.connection.readyState) === 0) {
        await bundle.mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 20000,
          maxPoolSize: 5,
          minPoolSize: 0,
          maxIdleTimeMS: 30000,
        }).catch(() => undefined);
        if (Number(bundle.mongoose.connection.readyState) === 1) {
          globalForUWebBox.__uwebboxMongoBundlePromise = Promise.resolve(bundle);
          return bundle;
        }
      }
      return null;
    }
    return bundle;
  } catch {
    return null;
  }
}

export async function getStorageMode(): Promise<'mongodb' | 'memory'> {
  const bundle = await getMongoBundle();
  return bundle ? 'mongodb' : 'memory';
}

// ---------- Services Repository ----------

export async function listServices(): Promise<UWebBoxService[]> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { ServiceModel } = bundle;
    const existingCount = await ServiceModel.countDocuments();
    if (existingCount === 0) {
      await ServiceModel.insertMany(
        INITIAL_UWEBBOX_SERVICES.map((s) => ({
          slug: s.slug,
          number: s.number,
          title: s.title,
          category: s.category,
          summary: s.summary,
          deliverables: s.deliverables,
          pricingNote: s.pricingNote,
          featured: s.featured,
        }))
      );
    }
    const docs = await ServiceModel.find().sort({ createdAt: 1 }).lean();
    return docs.map((d: any) => ({
      id: String(d._id),
      slug: d.slug,
      number: d.number,
      title: d.title,
      category: d.category as ServiceCategory,
      categoryLabel: CATEGORY_LABELS[d.category as ServiceCategory],
      summary: d.summary,
      deliverables: Array.isArray(d.deliverables) ? d.deliverables : [],
      pricingNote: d.pricingNote,
      featured: Boolean(d.featured),
      createdAt: d.createdAt
        ? new Date(d.createdAt).toISOString()
        : new Date().toISOString(),
    }));
  }

  return getMemoryStore().services;
}

export async function createService(input: {
  title: string;
  category: ServiceCategory;
  summary: string;
  deliverables: string[];
  pricingNote: string;
  featured?: boolean;
}): Promise<UWebBoxService> {
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const slug = `${slugBase}-${crypto.randomBytes(3).toString('hex')}`;

  const bundle = await getMongoBundle();
  if (bundle) {
    const { ServiceModel } = bundle;
    const count = await ServiceModel.countDocuments();
    const number = String(count + 1).padStart(2, '0');
    const created = await ServiceModel.create({
      slug,
      number,
      title: input.title,
      category: input.category,
      summary: input.summary,
      deliverables: input.deliverables,
      pricingNote: input.pricingNote,
      featured: Boolean(input.featured),
    });
    return {
      id: String(created._id),
      slug: created.slug,
      number: created.number,
      title: created.title,
      category: created.category,
      categoryLabel: CATEGORY_LABELS[created.category as ServiceCategory],
      summary: created.summary,
      deliverables: created.deliverables,
      pricingNote: created.pricingNote,
      featured: Boolean(created.featured),
      createdAt: created.createdAt.toISOString(),
    };
  }

  const store = getMemoryStore();
  const number = String(store.services.length + 1).padStart(2, '0');
  const item: UWebBoxService = {
    id: `srv-${crypto.randomBytes(6).toString('hex')}`,
    slug,
    number,
    title: input.title,
    category: input.category,
    categoryLabel: CATEGORY_LABELS[input.category],
    summary: input.summary,
    deliverables: input.deliverables,
    pricingNote: input.pricingNote,
    featured: Boolean(input.featured),
    createdAt: new Date().toISOString(),
  };
  store.services.push(item);
  return item;
}

export async function updateServiceById(
  id: string,
  patch: {
    title?: string;
    category?: ServiceCategory;
    summary?: string;
    deliverables?: string[];
    pricingNote?: string;
    featured?: boolean;
  }
): Promise<UWebBoxService | null> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { mongoose, ServiceModel } = bundle;
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const updated: any = await ServiceModel.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      slug: updated.slug,
      number: updated.number,
      title: updated.title,
      category: updated.category as ServiceCategory,
      categoryLabel: CATEGORY_LABELS[updated.category as ServiceCategory],
      summary: updated.summary,
      deliverables: Array.isArray(updated.deliverables) ? updated.deliverables : [],
      pricingNote: updated.pricingNote,
      featured: Boolean(updated.featured),
      createdAt: updated.createdAt
        ? new Date(updated.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }

  const store = getMemoryStore();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const existing = store.services[idx];
  const nextCategory = patch.category ?? existing.category;
  const updated: UWebBoxService = {
    ...existing,
    ...patch,
    category: nextCategory,
    categoryLabel: CATEGORY_LABELS[nextCategory],
  };
  store.services[idx] = updated;
  return updated;
}

export async function deleteServiceById(id: string): Promise<boolean> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { mongoose, ServiceModel } = bundle;
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const res = await ServiceModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = getMemoryStore();
  const before = store.services.length;
  store.services = store.services.filter((s) => s.id !== id);
  return store.services.length < before;
}

// ---------- Inquiries Repository ----------

export async function createInquiry(
  input: Omit<StoredInquiry, 'id' | 'status' | 'createdAt'>
): Promise<StoredInquiry> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { InquiryModel } = bundle;
    const doc = await InquiryModel.create({
      ...input,
      status: 'new',
    });
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      company: doc.company || '',
      serviceInterest: doc.serviceInterest,
      message: doc.message,
      status: doc.status,
      emailDispatched: Boolean(doc.emailDispatched),
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const store = getMemoryStore();
  const inquiry: StoredInquiry = {
    id: `inq-${crypto.randomBytes(6).toString('hex')}`,
    ...input,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  store.inquiries.unshift(inquiry);
  return inquiry;
}

export async function listInquiries(): Promise<StoredInquiry[]> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { InquiryModel } = bundle;
    const docs = await InquiryModel.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return docs.map((d: any) => ({
      id: String(d._id),
      name: d.name,
      email: d.email,
      phone: d.phone,
      company: d.company || '',
      serviceInterest: d.serviceInterest,
      message: d.message,
      status: d.status,
      emailDispatched: Boolean(d.emailDispatched),
      createdAt: d.createdAt
        ? new Date(d.createdAt).toISOString()
        : new Date().toISOString(),
    }));
  }
  return getMemoryStore().inquiries;
}

// ---------- Users Repository ----------

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { UserModel } = bundle;
    const doc: any = await UserModel.findOne({ email: normalized }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone || '',
      passwordHash: doc.passwordHash,
      resetTokenHash: doc.resetTokenHash,
      resetTokenExpiresAt: doc.resetTokenExpiresAt,
      role: doc.role,
      provider: doc.provider,
      emailVerified: Boolean(doc.emailVerified),
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }
  return getMemoryStore().users.find((u) => u.email === normalized) ?? null;
}

export async function hasAnyAdminUser(): Promise<boolean> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { UserModel } = bundle;
    const count = await UserModel.countDocuments({ role: 'admin' });
    return count > 0;
  }
  return getMemoryStore().users.some((u) => u.role === 'admin');
}

export async function createUserRecord(input: {
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  role: 'admin' | 'client';
  provider: 'password' | 'google';
  emailVerified: boolean;
}): Promise<StoredUser> {
  const normalized = input.email.trim().toLowerCase();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { UserModel } = bundle;
    const doc = await UserModel.create({
      name: input.name,
      email: normalized,
      phone: input.phone?.trim() || '',
      passwordHash: input.passwordHash,
      role: input.role,
      provider: input.provider,
      emailVerified: input.emailVerified,
    });
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone || '',
      passwordHash: doc.passwordHash,
      role: doc.role,
      provider: doc.provider,
      emailVerified: Boolean(doc.emailVerified),
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const store = getMemoryStore();
  const user: StoredUser = {
    id: `usr-${crypto.randomBytes(6).toString('hex')}`,
    name: input.name,
    email: normalized,
    phone: input.phone?.trim() || '',
    passwordHash: input.passwordHash,
    role: input.role,
    provider: input.provider,
    emailVerified: input.emailVerified,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return user;
}

export async function updateUserPhoneById(
  id: string,
  phone: string
): Promise<StoredUser | null> {
  const cleanPhone = phone.trim();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { mongoose, UserModel } = bundle;
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc: any = await UserModel.findByIdAndUpdate(
      id,
      { $set: { phone: cleanPhone } },
      { new: true }
    ).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone || '',
      passwordHash: doc.passwordHash,
      role: doc.role,
      provider: doc.provider,
      emailVerified: Boolean(doc.emailVerified),
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }

  const store = getMemoryStore();
  const user = store.users.find((u) => u.id === id);
  if (!user) return null;
  user.phone = cleanPhone;
  return user;
}

export async function setUserResetToken(
  email: string,
  tokenHash: string,
  expiresAt: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { UserModel } = bundle;
    const doc: any = await UserModel.findOneAndUpdate(
      { email: normalized },
      { $set: { resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt } },
      { new: true }
    ).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone || '',
      role: doc.role,
      provider: doc.provider,
      emailVerified: Boolean(doc.emailVerified),
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }
  const user = getMemoryStore().users.find((u) => u.email === normalized);
  if (!user) return null;
  user.resetTokenHash = tokenHash;
  user.resetTokenExpiresAt = expiresAt;
  return user;
}

export async function resetUserPasswordWithToken(
  email: string,
  tokenHash: string,
  newPasswordHash: string
): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const now = Date.now();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { UserModel } = bundle;
    const doc: any = await UserModel.findOne({ email: normalized }).lean();
    if (
      !doc ||
      doc.resetTokenHash !== tokenHash ||
      !doc.resetTokenExpiresAt ||
      new Date(doc.resetTokenExpiresAt).getTime() < now
    ) {
      return false;
    }
    await UserModel.updateOne(
      { _id: doc._id },
      {
        $set: { passwordHash: newPasswordHash },
        $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 },
      }
    );
    return true;
  }

  const user = getMemoryStore().users.find((u) => u.email === normalized);
  if (
    !user ||
    user.resetTokenHash !== tokenHash ||
    !user.resetTokenExpiresAt ||
    new Date(user.resetTokenExpiresAt).getTime() < now
  ) {
    return false;
  }
  user.passwordHash = newPasswordHash;
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  return true;
}

export async function saveEmailVerificationCode(
  email: string,
  codeHash: string,
  expiresAt: string
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { EmailVerificationModel } = bundle;
    await EmailVerificationModel.findOneAndUpdate(
      { email: normalized },
      { $set: { email: normalized, codeHash, expiresAt } },
      { upsert: true }
    );
    return;
  }

  const store = getMemoryStore();
  if (!Array.isArray(store.emailVerifications)) {
    store.emailVerifications = [];
  }
  const idx = store.emailVerifications.findIndex((e) => e.email === normalized);
  const entry = { email: normalized, codeHash, expiresAt };
  if (idx >= 0) store.emailVerifications[idx] = entry;
  else store.emailVerifications.push(entry);
}

export async function verifyAndConsumeEmailCode(
  email: string,
  codeHash: string
): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const now = Date.now();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { EmailVerificationModel } = bundle;
    const doc: any = await EmailVerificationModel.findOne({
      email: normalized,
    }).lean();
    if (
      !doc ||
      doc.codeHash !== codeHash ||
      !doc.expiresAt ||
      new Date(doc.expiresAt).getTime() < now
    ) {
      return false;
    }
    await EmailVerificationModel.deleteOne({ _id: doc._id });
    return true;
  }

  const store = getMemoryStore();
  if (!Array.isArray(store.emailVerifications)) return false;
  const idx = store.emailVerifications.findIndex((e) => e.email === normalized);
  if (idx < 0) return false;
  const entry = store.emailVerifications[idx];
  if (
    entry.codeHash !== codeHash ||
    new Date(entry.expiresAt).getTime() < now
  ) {
    return false;
  }
  store.emailVerifications.splice(idx, 1);
  return true;
}

export async function updateInquiryStatusById(
  id: string,
  status: 'new' | 'reviewed' | 'scheduled'
): Promise<StoredInquiry | null> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { mongoose, InquiryModel } = bundle;
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc: any = await InquiryModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      company: doc.company || '',
      serviceInterest: doc.serviceInterest,
      message: doc.message,
      status: doc.status,
      emailDispatched: Boolean(doc.emailDispatched),
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  }

  const store = getMemoryStore();
  const item = store.inquiries.find((i) => i.id === id);
  if (!item) return null;
  item.status = status;
  return item;
}

// ---------- Dynamic Site Settings Repository ----------

function mergeSiteSettings(
  base: SiteSettings,
  patch: SiteSettingsUpdateInput
): SiteSettings {
  return {
    ...base,
    ...(patch.brandName !== undefined ? { brandName: patch.brandName } : {}),
    ...(patch.legalBrandName !== undefined
      ? { legalBrandName: patch.legalBrandName }
      : {}),
    ...(patch.tagline !== undefined ? { tagline: patch.tagline } : {}),
    ...(patch.defaultTheme !== undefined
      ? { defaultTheme: patch.defaultTheme }
      : {}),
    ...(patch.heroEyebrow !== undefined ? { heroEyebrow: patch.heroEyebrow } : {}),
    ...(patch.heroHeadline !== undefined
      ? { heroHeadline: patch.heroHeadline }
      : {}),
    ...(patch.heroSubheadline !== undefined
      ? { heroSubheadline: patch.heroSubheadline }
      : {}),
    ...(patch.heroPrimaryCta !== undefined
      ? { heroPrimaryCta: patch.heroPrimaryCta }
      : {}),
    ...(patch.heroSecondaryCta !== undefined
      ? { heroSecondaryCta: patch.heroSecondaryCta }
      : {}),
    ...(patch.supportEmail !== undefined
      ? { supportEmail: patch.supportEmail }
      : {}),
    ...(patch.secondaryEmail !== undefined
      ? { secondaryEmail: patch.secondaryEmail }
      : {}),
    ...(patch.phoneDisplay !== undefined
      ? { phoneDisplay: patch.phoneDisplay }
      : {}),
    ...(patch.locationLine !== undefined
      ? { locationLine: patch.locationLine }
      : {}),
    ...(patch.openSource3dUrl !== undefined
      ? { openSource3dUrl: normalizeOptionalExternalUrl(patch.openSource3dUrl) }
      : {}),
    ...(patch.openSource3dLabel !== undefined
      ? { openSource3dLabel: patch.openSource3dLabel }
      : {}),
    ...(patch.metaPixelId !== undefined
      ? { metaPixelId: patch.metaPixelId }
      : {}),
    ...(patch.gaMeasurementId !== undefined
      ? { gaMeasurementId: patch.gaMeasurementId }
      : {}),
    socials: patch.socials
      ? {
          facebook: normalizeOptionalExternalUrl(patch.socials.facebook),
          instagram: normalizeOptionalExternalUrl(patch.socials.instagram),
          linkedin: normalizeOptionalExternalUrl(patch.socials.linkedin || ''),
          youtube: normalizeOptionalExternalUrl(patch.socials.youtube),
          telegram: normalizeOptionalExternalUrl(patch.socials.telegram),
        }
      : base.socials,
    seo: patch.seo
      ? {
          canonicalUrl: normalizePrimaryCanonicalUrl(
            patch.seo.canonicalUrl,
            PRIMARY_SITE_URL
          ),
          metaTitle: patch.seo.metaTitle,
          metaDescription: patch.seo.metaDescription,
          keywords: patch.seo.keywords,
          alternateBrandNames: patch.seo.alternateBrandNames,
        }
      : base.seo,
    updatedAt: new Date().toISOString(),
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const { SiteSettingsModel } = bundle;
    const doc: any = await SiteSettingsModel.findOne({ key: 'primary' }).lean();
    if (!doc) {
      const defaults = cloneDefaultSettings();
      await SiteSettingsModel.create({ key: 'primary', ...defaults });
      return defaults;
    }
    const defaults = cloneDefaultSettings();
    const cleanLegalName =
      doc.legalBrandName && doc.legalBrandName.trim().toLowerCase() !== 'uwebboxx'
        ? doc.legalBrandName
        : defaults.legalBrandName;
    const rawKeywords: string[] =
      Array.isArray(doc.seo?.keywords) && doc.seo.keywords.length > 0
        ? doc.seo.keywords
        : defaults.seo.keywords;
    const rawAltNames: string[] =
      Array.isArray(doc.seo?.alternateBrandNames) &&
      doc.seo.alternateBrandNames.length > 0
        ? doc.seo.alternateBrandNames
        : defaults.seo.alternateBrandNames;
    return {
      brandName: doc.brandName || defaults.brandName,
      legalBrandName: cleanLegalName,
      tagline: doc.tagline || defaults.tagline,
      defaultTheme:
        doc.defaultTheme === 'dark' ||
        doc.defaultTheme === 'light' ||
        doc.defaultTheme === 'system'
          ? doc.defaultTheme
          : defaults.defaultTheme,
      heroEyebrow: doc.heroEyebrow || defaults.heroEyebrow,
      heroHeadline: doc.heroHeadline || defaults.heroHeadline,
      heroSubheadline: doc.heroSubheadline || defaults.heroSubheadline,
      heroPrimaryCta: doc.heroPrimaryCta || defaults.heroPrimaryCta,
      heroSecondaryCta: doc.heroSecondaryCta || defaults.heroSecondaryCta,
      supportEmail: normalizePrimarySupportEmail(doc.supportEmail),
      secondaryEmail: doc.secondaryEmail || defaults.secondaryEmail,
      phoneDisplay:
        doc.phoneDisplay &&
        doc.phoneDisplay !== 'Direct Engineering & Sales Desk · Remote & International'
          ? doc.phoneDisplay
          : defaults.phoneDisplay,
      locationLine: doc.locationLine || defaults.locationLine,
      openSource3dUrl: normalizeOptionalExternalUrl(doc.openSource3dUrl),
      openSource3dLabel: doc.openSource3dLabel || defaults.openSource3dLabel,
      metaPixelId: typeof doc.metaPixelId === 'string' ? doc.metaPixelId : defaults.metaPixelId || '',
      gaMeasurementId: typeof doc.gaMeasurementId === 'string' ? doc.gaMeasurementId : defaults.gaMeasurementId || '',
      socials: {
        facebook:
          normalizeOptionalExternalUrl(doc.socials?.facebook) ||
          defaults.socials.facebook,
        instagram:
          normalizeOptionalExternalUrl(doc.socials?.instagram) ||
          defaults.socials.instagram,
        linkedin:
          normalizeOptionalExternalUrl(doc.socials?.linkedin || '') ||
          defaults.socials.linkedin ||
          '',
        youtube:
          normalizeOptionalExternalUrl(doc.socials?.youtube) ||
          defaults.socials.youtube,
        telegram: normalizeOptionalExternalUrl(doc.socials?.telegram),
      },
      seo: {
        canonicalUrl: normalizePrimaryCanonicalUrl(
          doc.seo?.canonicalUrl,
          defaults.seo.canonicalUrl
        ),
        metaTitle: doc.seo?.metaTitle || defaults.seo.metaTitle,
        metaDescription: (doc.seo?.metaDescription || defaults.seo.metaDescription).replace(/\s*\/\s*UWebBoxx/gi, ''),
        keywords: rawKeywords.filter((k) => k.trim().toLowerCase() !== 'uwebboxx'),
        alternateBrandNames: rawAltNames.filter((n) => n.trim().toLowerCase() !== 'uwebboxx'),
      },
      outcomes:
        Array.isArray(doc.outcomes) && doc.outcomes.length > 0
          ? doc.outcomes.map((o: any) => ({
              metric: String(o?.metric || ''),
              timeframe: String(o?.timeframe || ''),
              title: String(o?.title || ''),
              summary: String(o?.summary || ''),
            }))
          : defaults.outcomes,
      updatedAt: doc.updatedAt
        ? new Date(doc.updatedAt).toISOString()
        : defaults.updatedAt,
    };
  }

  return getMemoryStore().siteSettings;
}

export async function updateSiteSettings(
  patch: SiteSettingsUpdateInput
): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next = mergeSiteSettings(current, patch);

  const bundle = await getMongoBundle();
  if (bundle) {
    const { SiteSettingsModel } = bundle;
    await SiteSettingsModel.findOneAndUpdate(
      { key: 'primary' },
      { $set: { key: 'primary', ...next } },
      { upsert: true, new: true }
    );
    return next;
  }

  getMemoryStore().siteSettings = next;
  writeLocalJson(LOCAL_SETTINGS_FILE, next);
  return next;
}

// ---------- Dynamic Page & Section CMS Repository ----------

function mergeCmsContent(
  base: CmsContent,
  patch: CmsContentUpdateInput
): CmsContent {
  return {
    ...base,
    ...(patch.home !== undefined ? { home: patch.home } : {}),
    ...(patch.softwareHub !== undefined ? { softwareHub: patch.softwareHub } : {}),
    ...(patch.productsPage !== undefined
      ? { productsPage: patch.productsPage }
      : {}),
    ...(patch.products !== undefined ? { products: patch.products } : {}),
    ...(patch.servicesPage !== undefined
      ? { servicesPage: patch.servicesPage }
      : {}),
    ...(patch.servicePackages !== undefined
      ? { servicePackages: patch.servicePackages }
      : {}),
    ...(patch.coreServices !== undefined
      ? { coreServices: patch.coreServices }
      : {}),
    ...(patch.aboutPage !== undefined ? { aboutPage: patch.aboutPage } : {}),
    ...(patch.contactPage !== undefined
      ? { contactPage: patch.contactPage }
      : {}),
    updatedAt: new Date().toISOString(),
  };
}

export async function getCmsContent(): Promise<CmsContent> {
  const defaults = cloneDefaultCmsContent();
  const bundle = await getMongoBundle();
  if (bundle) {
    const { CmsContentModel } = bundle;
    const doc: any = await CmsContentModel.findOne({ key: 'primary' }).lean();
    if (!doc || !doc.payload) {
      await CmsContentModel.create({ key: 'primary', payload: defaults });
      return defaults;
    }
    const p = JSON.parse(JSON.stringify(doc.payload)) as Partial<CmsContent>;
    return {
      home: p.home ? { ...defaults.home, ...p.home } : defaults.home,
      softwareHub: p.softwareHub
        ? { ...defaults.softwareHub, ...p.softwareHub }
        : defaults.softwareHub,
      productsPage: p.productsPage
        ? { ...defaults.productsPage, ...p.productsPage }
        : defaults.productsPage,
      products: Array.isArray(p.products) ? p.products : defaults.products,
      servicesPage: p.servicesPage
        ? { ...defaults.servicesPage, ...p.servicesPage }
        : defaults.servicesPage,
      servicePackages: Array.isArray(p.servicePackages)
        ? p.servicePackages
        : defaults.servicePackages,
      coreServices: Array.isArray(p.coreServices)
        ? p.coreServices
        : defaults.coreServices,
      aboutPage: p.aboutPage
        ? { ...defaults.aboutPage, ...p.aboutPage }
        : defaults.aboutPage,
      contactPage: p.contactPage
        ? { ...defaults.contactPage, ...p.contactPage }
        : defaults.contactPage,
      updatedAt: p.updatedAt || defaults.updatedAt,
    };
  }

  return getMemoryStore().cmsContent;
}

export async function updateCmsContent(
  patch: CmsContentUpdateInput
): Promise<CmsContent> {
  const current = await getCmsContent();
  const next = mergeCmsContent(current, patch);

  const bundle = await getMongoBundle();
  if (bundle) {
    const { CmsContentModel } = bundle;
    await CmsContentModel.findOneAndUpdate(
      { key: 'primary' },
      { $set: { key: 'primary', payload: next } },
      { upsert: true, new: true }
    );
    return next;
  }

  getMemoryStore().cmsContent = next;
  writeLocalJson(LOCAL_CMS_FILE, next);
  return next;
}


// ---------- iChart Trial Leads Repository ----------

function mapIchartLead(d: any): StoredIchartLead {
  return {
    id: String(d._id || d.id),
    clinicName: String(d.clinicName || ''),
    contactName: String(d.contactName || ''),
    phone: String(d.phone || ''),
    email: String(d.email || ''),
    cityCountry: String(d.cityCountry || ''),
    trialDuration: d.trialDuration === '1 Month' ? '1 Month' : '7 Days',
    status: (['New', 'Sent APK/Code', 'Active', 'Expired'].includes(d.status)
      ? d.status
      : 'New') as IchartLeadStatus,
    createdAt: d.createdAt
      ? new Date(d.createdAt).toISOString()
      : new Date().toISOString(),
  };
}

export async function listIchartLeads(): Promise<StoredIchartLead[]> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const docs = await bundle.IchartLeadModel.find()
      .sort({ createdAt: -1 })
      .lean();
    return docs.map(mapIchartLead);
  }
  return [...getMemoryStore().ichartLeads].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createIchartLead(input: {
  clinicName: string;
  contactName: string;
  phone: string;
  email: string;
  cityCountry: string;
  trialDuration: IchartTrialDuration;
}): Promise<StoredIchartLead> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const doc = await bundle.IchartLeadModel.create({
      ...input,
      status: 'New',
    });
    return mapIchartLead(doc);
  }
  const entry: StoredIchartLead = {
    id: `ichart-${crypto.randomUUID().slice(0, 8)}`,
    ...input,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  getMemoryStore().ichartLeads.unshift(entry);
  return entry;
}

export async function updateIchartLeadStatus(
  id: string,
  status: IchartLeadStatus
): Promise<StoredIchartLead | null> {
  const bundle = await getMongoBundle();
  if (bundle) {
    if (!bundle.mongoose.isValidObjectId(id)) return null;
    const doc = await bundle.IchartLeadModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    return doc ? mapIchartLead(doc) : null;
  }
  const store = getMemoryStore();
  const target = store.ichartLeads.find((item) => item.id === id);
  if (!target) return null;
  target.status = status;
  return target;
}

// ---------- Website Build Leads Repository ----------

function mapWebBuildLead(d: any): StoredWebBuildLead {
  return {
    id: String(d._id || d.id),
    name: String(d.name || ''),
    businessName: String(d.businessName || ''),
    websiteType: (['Landing Page', 'Full E-Commerce Store', 'Custom Web App'].includes(
      d.websiteType
    )
      ? d.websiteType
      : 'Landing Page') as WebBuildType,
    phone: String(d.phone || ''),
    email: String(d.email || ''),
    brief: String(d.brief || ''),
    status: (['New', 'Contacted', 'In Progress', 'Completed'].includes(d.status)
      ? d.status
      : 'New') as WebBuildLeadStatus,
    createdAt: d.createdAt
      ? new Date(d.createdAt).toISOString()
      : new Date().toISOString(),
  };
}

export async function listWebBuildLeads(): Promise<StoredWebBuildLead[]> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const docs = await bundle.WebBuildLeadModel.find()
      .sort({ createdAt: -1 })
      .lean();
    return docs.map(mapWebBuildLead);
  }
  return [...getMemoryStore().webBuildLeads].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createWebBuildLead(input: {
  name: string;
  businessName: string;
  websiteType: WebBuildType;
  phone: string;
  email: string;
  brief: string;
}): Promise<StoredWebBuildLead> {
  const bundle = await getMongoBundle();
  if (bundle) {
    const doc = await bundle.WebBuildLeadModel.create({
      ...input,
      status: 'New',
    });
    return mapWebBuildLead(doc);
  }
  const entry: StoredWebBuildLead = {
    id: `web-${crypto.randomUUID().slice(0, 8)}`,
    ...input,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  getMemoryStore().webBuildLeads.unshift(entry);
  return entry;
}

export async function updateWebBuildLeadStatus(
  id: string,
  status: WebBuildLeadStatus
): Promise<StoredWebBuildLead | null> {
  const bundle = await getMongoBundle();
  if (bundle) {
    if (!bundle.mongoose.isValidObjectId(id)) return null;
    const doc = await bundle.WebBuildLeadModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    return doc ? mapWebBuildLead(doc) : null;
  }
  const store = getMemoryStore();
  const target = store.webBuildLeads.find((item) => item.id === id);
  if (!target) return null;
  target.status = status;
  return target;
}
