export type Language = 'ar' | 'en';

export type AvailabilityStatus = 'in_stock' | 'out_of_stock' | 'on_order';

export type InquiryStatus = 'new' | 'in_progress' | 'completed';

export interface ProductSpec {
  id: string;
  labelAr: string;
  labelEn: string;
  valueAr: string;
  valueEn: string;
}

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr: string;
  descriptionEn: string;
  shortDescriptionAr: string;
  shortDescriptionEn: string;
  categoryId: string;
  brandId: string;
  model: string;
  sku: string;
  price: number;
  discountPrice?: number | null;
  currency: string;
  showPrice: boolean;
  images: string[];
  datasheetUrl?: string;
  datasheetName?: string;
  specifications: ProductSpec[];
  powerWatts?: number;
  voltage?: string;
  capacity?: string;
  efficiency?: string;
  warrantyAr: string;
  warrantyEn: string;
  availability: AvailabilityStatus;
  stock: number;
  featured: boolean;
  published: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr: string;
  descriptionEn: string;
  image?: string;
  order: number;
  published: boolean;
  isDemo?: boolean;
}

export interface Brand {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  logo?: string;
  website?: string;
  order: number;
  isDemo?: boolean;
}

export interface ServiceItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  detailsAr: string;
  detailsEn: string;
  iconName: string;
  image?: string;
  order: number;
  published: boolean;
  isDemo?: boolean;
}

export interface ProjectItem {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  locationAr: string;
  locationEn: string;
  typeAr: string;
  typeEn: string;
  capacityLabel: string;
  completionDate: string;
  descriptionAr: string;
  descriptionEn: string;
  equipmentAr: string[];
  equipmentEn: string[];
  images: string[];
  published: boolean;
  featured: boolean;
  isDemo?: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  categoryAr: string;
  categoryEn: string;
  excerptAr: string;
  excerptEn: string;
  contentAr: string;
  contentEn: string;
  coverImage?: string;
  authorAr: string;
  authorEn: string;
  publishedAt: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescriptionAr?: string;
  seoDescriptionEn?: string;
  published: boolean;
  isDemo?: boolean;
}

export interface Testimonial {
  id: string;
  clientNameAr: string;
  clientNameEn: string;
  roleAr: string;
  roleEn: string;
  organizationAr: string;
  organizationEn: string;
  quoteAr: string;
  quoteEn: string;
  rating: number;
  published: boolean;
  createdAt: string;
}

export interface BannerItem {
  id: string;
  placement: 'hero' | 'secondary';
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  ctaLink: string;
  image: string;
  active: boolean;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface QuotationRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  city?: string;
  projectType: 'residential' | 'commercial' | 'agricultural' | 'industrial' | 'product';
  productId?: string;
  productName?: string;
  estimatedLoadKw?: number;
  details: string;
  status: InquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  bioAr: string;
  bioEn: string;
  image?: string;
}

export interface CertificationItem {
  id: string;
  titleAr: string;
  titleEn: string;
  issuerAr: string;
  issuerEn: string;
  year: string;
}

export interface AboutContent {
  summaryAr: string;
  summaryEn: string;
  visionAr: string;
  visionEn: string;
  missionAr: string;
  missionEn: string;
  goalsAr: string[];
  goalsEn: string[];
  valuesAr: { title: string; description: string }[];
  valuesEn: { title: string; description: string }[];
  strengthsAr: { title: string; description: string }[];
  strengthsEn: { title: string; description: string }[];
  team: TeamMember[];
  certifications: CertificationItem[];
}

export interface SiteSettings {
  companyNameAr: string;
  companyNameEn: string;
  taglineAr: string;
  taglineEn: string;
  logoUrl?: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressAr: string;
  addressEn: string;
  workingHoursAr: string;
  workingHoursEn: string;
  googleMapsEmbedUrl: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
  };
  defaultCurrency: string;
  seoTitleAr: string;
  seoTitleEn: string;
  seoDescriptionAr: string;
  seoDescriptionEn: string;
  seoKeywordsAr: string;
  seoKeywordsEn: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'settings' | 'seed' | 'clear';
  entity: string;
  summaryAr: string;
  summaryEn: string;
  timestamp: string;
}

export interface AdminAccount {
  email: string;
  passwordHash: string;
  displayName: string;
  role: 'admin';
  createdAt: string;
}

export interface AppDatabase {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  services: ServiceItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: Testimonial[];
  messages: ContactMessage[];
  quotations: QuotationRequest[];
  banners: BannerItem[];
  about: AboutContent;
  settings: SiteSettings;
  auditLogs: AuditLog[];
  demoSeeded: boolean;
}
