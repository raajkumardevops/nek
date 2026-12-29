import { supabase } from '@/lib/supabase';

export interface BusinessProfileSetting {
  businessName: string;
  businessDescription: string;
  businessLogoUrl: string;
}

export interface ContactInfoSetting {
  publicEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  businessAddress: string;
}

export interface SocialMediaSetting {
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
}

export interface RegionalSetting {
  country: string;
  currencyCode: string;
  currencySymbol: string;
  timezone: string;
}

export interface OrderConfigurationSetting {
  customOrdersEnabled: boolean;
  internalEnquiryNotes: string;
  orderEnquiryPrefix: string;
}

export interface WebsitePreferencesSetting {
  announcementEnabled: boolean;
  announcementMessage: string;
  maintenanceMode: boolean;
}

export interface PublicBusinessSettingsMap {
  business_profile: BusinessProfileSetting;
  contact_info: ContactInfoSetting;
  social_media: SocialMediaSetting;
  regional_settings: RegionalSetting;
  website_preferences: WebsitePreferencesSetting;
}

export interface AllBusinessSettingsMap extends PublicBusinessSettingsMap {
  order_configuration: OrderConfigurationSetting;
}

export type BusinessSettingKey = keyof AllBusinessSettingsMap;

export interface DbBusinessSettingRow<
  K extends BusinessSettingKey = BusinessSettingKey,
> {
  id: string;
  setting_key: K;
  setting_value: AllBusinessSettingsMap[K];
  is_public: boolean;
  description: string | null;
  updated_at: string;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicBusinessSettingsMap = {
  business_profile: {
    businessName: 'NEK – Never Ending Keepsake',
    businessDescription:
      'Handmade floral gifting and personalised keepsakes.',
    businessLogoUrl: '/images/brand/nek-logo.png',
  },
  contact_info: {
    publicEmail: '',
    phoneNumber: '',
    whatsappNumber: '',
    businessAddress: '',
  },
  social_media: {
    instagramUrl: 'https://www.instagram.com/neverendingkeepsake/',
    facebookUrl: '',
    pinterestUrl: '',
  },
  regional_settings: {
    country: 'India',
    currencyCode: 'INR',
    currencySymbol: '₹',
    timezone: 'Asia/Kolkata',
  },
  website_preferences: {
    announcementEnabled: false,
    announcementMessage: '',
    maintenanceMode: false,
  },
};

export const DEFAULT_ALL_SETTINGS: AllBusinessSettingsMap = {
  ...DEFAULT_PUBLIC_SETTINGS,
  order_configuration: {
    customOrdersEnabled: true,
    internalEnquiryNotes: '',
    orderEnquiryPrefix: 'Hello NEK!',
  },
};

export const DEFAULT_WHATSAPP_NUMBER = '919189841861';

export function resolveWhatsappNumber(dynamicNumber?: string): string {
  const cleanedDynamic = dynamicNumber?.replace(/\D/g, '') ?? '';
  if (cleanedDynamic.length > 0) return cleanedDynamic;

  const envNumber = import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined;
  const cleanedEnv = envNumber?.replace(/\D/g, '') ?? '';
  if (cleanedEnv.length > 0) return cleanedEnv;

  return DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsappUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const base = `https://api.whatsapp.com/send?phone=${digits}`;
  if (!message?.trim()) {
    return base;
  }
  return `${base}&text=${encodeURIComponent(message.trim())}`;
}

export function formatCurrencyPrice(
  price: number,
  regional: RegionalSetting
): string {
  const symbol = regional.currencySymbol || '₹';
  try {
    return `${symbol}${price.toLocaleString('en-IN')}`;
  } catch {
    return `${symbol}${price}`;
  }
}

export async function fetchPublicSettings(): Promise<PublicBusinessSettingsMap> {
  if (!supabase) return DEFAULT_PUBLIC_SETTINGS;

  const { data, error } = await supabase
    .from('business_settings')
    .select('setting_key, setting_value')
    .eq('is_public', true);

  if (error || !data) {
    return DEFAULT_PUBLIC_SETTINGS;
  }

  const merged: PublicBusinessSettingsMap = {
    business_profile: { ...DEFAULT_PUBLIC_SETTINGS.business_profile },
    contact_info: { ...DEFAULT_PUBLIC_SETTINGS.contact_info },
    social_media: { ...DEFAULT_PUBLIC_SETTINGS.social_media },
    regional_settings: { ...DEFAULT_PUBLIC_SETTINGS.regional_settings },
    website_preferences: { ...DEFAULT_PUBLIC_SETTINGS.website_preferences },
  };

  for (const row of data) {
    const k = row.setting_key as keyof PublicBusinessSettingsMap;
    if (k in merged && row.setting_value) {
      Object.assign(merged[k], row.setting_value);
    }
  }

  return merged;
}

export async function fetchAllSettings(): Promise<DbBusinessSettingRow[]> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('business_settings')
    .select('*')
    .order('setting_key', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbBusinessSettingRow[];
}

export async function updateBusinessSetting<K extends BusinessSettingKey>(
  settingKey: K,
  settingValue: AllBusinessSettingsMap[K],
  isPublic: boolean
): Promise<DbBusinessSettingRow<K>> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('business_settings')
    .upsert(
      {
        setting_key: settingKey,
        setting_value: settingValue,
        is_public: isPublic,
      },
      { onConflict: 'setting_key' }
    )
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as DbBusinessSettingRow<K>;
}
