import { useEffect, useState } from 'react';
import {
  DEFAULT_PUBLIC_SETTINGS,
  fetchPublicSettings,
  type PublicBusinessSettingsMap,
} from '@/services/settingsService';

let cachedSettings: PublicBusinessSettingsMap | null = null;
let inflightPromise: Promise<PublicBusinessSettingsMap> | null = null;

export function invalidateBusinessSettingsCache(): void {
  cachedSettings = null;
  inflightPromise = null;
}

function loadSettingsCached(): Promise<PublicBusinessSettingsMap> {
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetchPublicSettings()
    .then((data) => {
      cachedSettings = data;
      inflightPromise = null;
      return data;
    })
    .catch(() => {
      inflightPromise = null;
      cachedSettings = DEFAULT_PUBLIC_SETTINGS;
      return DEFAULT_PUBLIC_SETTINGS;
    });

  return inflightPromise;
}

export interface UseBusinessSettingsResult {
  settings: PublicBusinessSettingsMap;
  isLoading: boolean;
}

export function useBusinessSettings(): UseBusinessSettingsResult {
  const [settings, setSettings] = useState<PublicBusinessSettingsMap>(
    cachedSettings ?? DEFAULT_PUBLIC_SETTINGS
  );
  const [isLoading, setIsLoading] = useState<boolean>(!cachedSettings);

  useEffect(() => {
    if (cachedSettings) {
      setSettings(cachedSettings);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    loadSettingsCached().then((resolved) => {
      if (!active) return;
      setSettings(resolved);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return { settings, isLoading };
}
