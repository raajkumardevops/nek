import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';

export function PublicLayout() {
  const { settings } = useBusinessSettings();
  const { announcementEnabled, announcementMessage, maintenanceMode } =
    settings.website_preferences;

  if (maintenanceMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-cream px-4 text-center text-charcoal">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-warm-taupe">
          {settings.business_profile.businessName}
        </p>
        <h1 className="mt-3 font-heading text-4xl font-medium sm:text-5xl">
          We&apos;ll Be Back Shortly
        </h1>
        <p className="mt-4 max-w-md text-base text-muted">
          Our storefront is currently undergoing scheduled updates. Thank you
          for your patience.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory-cream text-charcoal">
      {announcementEnabled && announcementMessage.trim() && (
        <div className="bg-charcoal px-4 py-2 text-center text-xs font-medium text-ivory-cream">
          {announcementMessage}
        </div>
      )}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
