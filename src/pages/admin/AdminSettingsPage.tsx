import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { invalidateBusinessSettingsCache } from '@/hooks/useBusinessSettings';
import {
  DEFAULT_ALL_SETTINGS,
  fetchAllSettings,
  updateBusinessSetting,
  type AllBusinessSettingsMap,
  type BusinessSettingKey,
} from '@/services/settingsService';

const SECTION_PUBLIC_FLAGS: Record<BusinessSettingKey, boolean> = {
  business_profile: true,
  contact_info: true,
  social_media: true,
  regional_settings: true,
  order_configuration: false,
  website_preferences: true,
};

export function AdminSettingsPage() {
  const [settings, setSettings] =
    useState<AllBusinessSettingsMap>(DEFAULT_ALL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<BusinessSettingKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAllSettings();
      const next: AllBusinessSettingsMap = {
        business_profile: { ...DEFAULT_ALL_SETTINGS.business_profile },
        contact_info: { ...DEFAULT_ALL_SETTINGS.contact_info },
        social_media: { ...DEFAULT_ALL_SETTINGS.social_media },
        regional_settings: { ...DEFAULT_ALL_SETTINGS.regional_settings },
        order_configuration: { ...DEFAULT_ALL_SETTINGS.order_configuration },
        website_preferences: { ...DEFAULT_ALL_SETTINGS.website_preferences },
      };

      for (const row of rows) {
        const k = row.setting_key as BusinessSettingKey;
        if (k in next && row.setting_value) {
          Object.assign(next[k], row.setting_value);
        }
      }
      setSettings(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load business settings.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSaveSection = async (
    e: FormEvent,
    key: BusinessSettingKey,
    label: string
  ) => {
    e.preventDefault();
    setSavingKey(key);
    setError(null);
    setFeedback(null);

    try {
      await updateBusinessSetting(
        key,
        settings[key],
        SECTION_PUBLIC_FLAGS[key]
      );
      invalidateBusinessSettingsCache();
      setFeedback(`Saved ${label} successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Failed to save ${label}.`
      );
    } finally {
      setSavingKey(null);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm text-charcoal focus:border-warm-taupe focus:outline-none';

  if (loading) {
    return (
      <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
        Loading business settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl border border-sage-green/40 bg-surface-sage px-4 py-3 text-xs text-charcoal">
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {/* 1. Business Profile */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(e, 'business_profile', 'Business Profile')
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Business Profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Business Name
            </label>
            <input
              type="text"
              required
              value={settings.business_profile.businessName}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  business_profile: {
                    ...prev.business_profile,
                    businessName: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Business Logo URL / Path
            </label>
            <input
              type="text"
              value={settings.business_profile.businessLogoUrl}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  business_profile: {
                    ...prev.business_profile,
                    businessLogoUrl: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-charcoal">
              Business Description
            </label>
            <textarea
              rows={2}
              value={settings.business_profile.businessDescription}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  business_profile: {
                    ...prev.business_profile,
                    businessDescription: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'business_profile'}
          className="text-sm"
        >
          {savingKey === 'business_profile' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {/* 2. Contact Information */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(e, 'contact_info', 'Contact Information')
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Contact Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Public Email
            </label>
            <input
              type="email"
              value={settings.contact_info.publicEmail}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_info: {
                    ...prev.contact_info,
                    publicEmail: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Phone Number
            </label>
            <input
              type="tel"
              value={settings.contact_info.phoneNumber}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_info: {
                    ...prev.contact_info,
                    phoneNumber: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              WhatsApp Number (with country code)
            </label>
            <input
              type="tel"
              value={settings.contact_info.whatsappNumber}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_info: {
                    ...prev.contact_info,
                    whatsappNumber: e.target.value,
                  },
                }))
              }
              placeholder="e.g. 919876543210"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Business Address
            </label>
            <input
              type="text"
              value={settings.contact_info.businessAddress}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_info: {
                    ...prev.contact_info,
                    businessAddress: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'contact_info'}
          className="text-sm"
        >
          {savingKey === 'contact_info' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {/* 3. Social Media */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(e, 'social_media', 'Social Media')
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Social Media
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Instagram URL
            </label>
            <input
              type="url"
              value={settings.social_media.instagramUrl}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  social_media: {
                    ...prev.social_media,
                    instagramUrl: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Facebook URL
            </label>
            <input
              type="url"
              value={settings.social_media.facebookUrl}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  social_media: {
                    ...prev.social_media,
                    facebookUrl: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Pinterest URL
            </label>
            <input
              type="url"
              value={settings.social_media.pinterestUrl}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  social_media: {
                    ...prev.social_media,
                    pinterestUrl: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'social_media'}
          className="text-sm"
        >
          {savingKey === 'social_media' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {/* 4. Regional Settings */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(e, 'regional_settings', 'Regional Settings')
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Regional Settings
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Country
            </label>
            <input
              type="text"
              value={settings.regional_settings.country}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  regional_settings: {
                    ...prev.regional_settings,
                    country: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Currency Code
            </label>
            <input
              type="text"
              value={settings.regional_settings.currencyCode}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  regional_settings: {
                    ...prev.regional_settings,
                    currencyCode: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Currency Symbol
            </label>
            <input
              type="text"
              value={settings.regional_settings.currencySymbol}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  regional_settings: {
                    ...prev.regional_settings,
                    currencySymbol: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Timezone
            </label>
            <input
              type="text"
              value={settings.regional_settings.timezone}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  regional_settings: {
                    ...prev.regional_settings,
                    timezone: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'regional_settings'}
          className="text-sm"
        >
          {savingKey === 'regional_settings' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {/* 5. Order Configuration (Private) */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(
            e,
            'order_configuration',
            'Order Configuration'
          )
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-medium text-charcoal">
            Order Configuration
          </h2>
          <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-[11px] font-medium text-charcoal">
            Admin Only
          </span>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
            <input
              type="checkbox"
              checked={settings.order_configuration.customOrdersEnabled}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  order_configuration: {
                    ...prev.order_configuration,
                    customOrdersEnabled: e.target.checked,
                  },
                }))
              }
            />
            Custom Orders Enabled
          </label>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Order Enquiry Prefix
            </label>
            <input
              type="text"
              value={settings.order_configuration.orderEnquiryPrefix}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  order_configuration: {
                    ...prev.order_configuration,
                    orderEnquiryPrefix: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Internal Enquiry Preferences / Notes
            </label>
            <textarea
              rows={2}
              value={settings.order_configuration.internalEnquiryNotes}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  order_configuration: {
                    ...prev.order_configuration,
                    internalEnquiryNotes: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'order_configuration'}
          className="text-sm"
        >
          {savingKey === 'order_configuration' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {/* 6. Website Preferences */}
      <form
        onSubmit={(e) =>
          void handleSaveSection(
            e,
            'website_preferences',
            'Website Preferences'
          )
        }
        className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
      >
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Website Preferences
        </h2>
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
            <input
              type="checkbox"
              checked={settings.website_preferences.announcementEnabled}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  website_preferences: {
                    ...prev.website_preferences,
                    announcementEnabled: e.target.checked,
                  },
                }))
              }
            />
            Show Announcement Bar
          </label>
          <div>
            <label className="block text-xs font-medium text-charcoal">
              Announcement Message
            </label>
            <input
              type="text"
              value={settings.website_preferences.announcementMessage}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  website_preferences: {
                    ...prev.website_preferences,
                    announcementMessage: e.target.value,
                  },
                }))
              }
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
            <input
              type="checkbox"
              checked={settings.website_preferences.maintenanceMode}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  website_preferences: {
                    ...prev.website_preferences,
                    maintenanceMode: e.target.checked,
                  },
                }))
              }
            />
            Maintenance Mode (public storefront only; admin remains accessible)
          </label>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={savingKey === 'website_preferences'}
          className="text-sm"
        >
          {savingKey === 'website_preferences' ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
}
