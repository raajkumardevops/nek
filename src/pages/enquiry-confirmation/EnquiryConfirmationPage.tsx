import { useParams } from 'react-router-dom';
import { PagePlaceholder } from '@/components/shared/PagePlaceholder';
import { ButtonLink } from '@/components/ui/Button';

export function EnquiryConfirmationPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <PagePlaceholder
      eyebrow="Enquiry Confirmation"
      title="Your Enquiry Has Been Received"
      description="Enquiry confirmation route foundation. Reference ID details and WhatsApp handoff will be rendered here once enquiry submission is connected."
      meta={`Route: /enquiry-confirmation/${id ?? ':id'}`}
    >
      <ButtonLink to="/" variant="primary">
        Return Home
      </ButtonLink>
    </PagePlaceholder>
  );
}
