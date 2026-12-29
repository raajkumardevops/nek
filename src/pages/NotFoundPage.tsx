import { PagePlaceholder } from '@/components/shared/PagePlaceholder';
import { ButtonLink } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <PagePlaceholder
      eyebrow="404 · Page Not Found"
      title="We Couldn't Find That Page"
      description="The page you are looking for may have moved or does not exist."
    >
      <div className="flex flex-wrap gap-3">
        <ButtonLink to="/" variant="primary">
          Return Home
        </ButtonLink>
        <ButtonLink to="/collections" variant="secondary">
          Explore Collections
        </ButtonLink>
      </div>
    </PagePlaceholder>
  );
}
