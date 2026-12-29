import { ContactHero } from '@/features/contact/components/ContactHero';
import { ContactInfoCards } from '@/features/contact/components/ContactInfoCards';
import { ContactEnquiryForm } from '@/features/contact/components/ContactEnquiryForm';
import { HowWeCanHelp } from '@/features/contact/components/HowWeCanHelp';
import { InstagramConnection } from '@/features/contact/components/InstagramConnection';
import { ContactFinalCTA } from '@/features/contact/components/ContactFinalCTA';

export function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactInfoCards />
      <ContactEnquiryForm />
      <HowWeCanHelp />
      <InstagramConnection />
      <ContactFinalCTA />
    </>
  );
}
