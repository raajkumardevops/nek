import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/home/HomePage';
import { CollectionsPage } from '@/pages/collections/CollectionsPage';
import { CollectionDetailPage } from '@/pages/collections/CollectionDetailPage';
import { ProductPage } from '@/pages/product/ProductPage';
import { CustomCreationsPage } from '@/pages/custom-creations/CustomCreationsPage';
import { OurStoryPage } from '@/pages/our-story/OurStoryPage';
import { ContactPage } from '@/pages/contact/ContactPage';
import { EnquiryConfirmationPage } from '@/pages/enquiry-confirmation/EnquiryConfirmationPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const StudioPage = lazy(() =>
  import('@/pages/studio/StudioPage').then((m) => ({ default: m.StudioPage }))
);
const SunflowerPreviewPage = lazy(() =>
  import('@/pages/dev/SunflowerPreviewPage').then((m) => ({
    default: m.SunflowerPreviewPage,
  }))
);

export function PublicRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="collections/:slug" element={<CollectionDetailPage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="custom-creations" element={<CustomCreationsPage />} />
        <Route
          path="studio"
          element={
            <Suspense
              fallback={
                <div className="py-20 text-center text-sm text-muted">
                  Loading Bouquet Studio...
                </div>
              }
            >
              <StudioPage />
            </Suspense>
          }
        />
        <Route path="our-story" element={<OurStoryPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route
          path="enquiry-confirmation/:id"
          element={<EnquiryConfirmationPage />}
        />
        {import.meta.env.DEV && (
          <Route
            path="dev/sunflower-preview"
            element={
              <Suspense
                fallback={
                  <div className="py-20 text-center text-sm text-muted">
                    Loading 3D Sunflower Preview...
                  </div>
                }
              >
                <SunflowerPreviewPage />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
