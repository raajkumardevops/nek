import { useEffect, useState } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  fetchSiteContent,
  type SiteContentKey,
  type SiteContentMap,
} from '@/services/contentService';

const resolvedCache = new Map<SiteContentKey, SiteContentMap[SiteContentKey]>();
const inflightCache = new Map<
  SiteContentKey,
  Promise<SiteContentMap[SiteContentKey]>
>();

function loadSectionCached<K extends SiteContentKey>(
  sectionKey: K
): Promise<SiteContentMap[K]> {
  const existing = inflightCache.get(sectionKey);
  if (existing) {
    return existing as Promise<SiteContentMap[K]>;
  }

  const promise = fetchSiteContent(sectionKey)
    .then((data) => {
      resolvedCache.set(sectionKey, data);
      inflightCache.delete(sectionKey);
      return data;
    })
    .catch(() => {
      inflightCache.delete(sectionKey);
      const fallback = DEFAULT_SITE_CONTENT[sectionKey];
      resolvedCache.set(sectionKey, fallback);
      return fallback;
    });

  inflightCache.set(sectionKey, promise);
  return promise;
}

export interface UseSiteContentResult<K extends SiteContentKey> {
  content: SiteContentMap[K];
  isLoading: boolean;
}

/**
 * Loads CMS content for a given section key with in-memory request
 * deduplication. Exposes `isLoading` so components avoid flashing
 * outdated `DEFAULT_SITE_CONTENT` before Supabase responds.
 */
export function useSiteContent<K extends SiteContentKey>(
  sectionKey: K
): UseSiteContentResult<K> {
  const cached = resolvedCache.get(sectionKey) as
    | SiteContentMap[K]
    | undefined;

  const [content, setContent] = useState<SiteContentMap[K]>(
    cached ?? DEFAULT_SITE_CONTENT[sectionKey]
  );
  const [isLoading, setIsLoading] = useState<boolean>(!cached);

  useEffect(() => {
    if (resolvedCache.has(sectionKey)) {
      setContent(resolvedCache.get(sectionKey) as SiteContentMap[K]);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    loadSectionCached(sectionKey).then((resolved) => {
      if (!active) return;
      setContent(resolved);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [sectionKey]);

  return { content, isLoading };
}
