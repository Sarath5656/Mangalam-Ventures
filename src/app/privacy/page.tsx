import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="To be confirmed">
      <h2>Who we are</h2>
      <p>{site.name} ({site.descriptor}) operates this website. Contact: {site.contact.email}, {site.contact.phoneDisplay}.</p>
      <h2>Information we collect</h2>
      <p>When you submit the enquiry form we collect the details you provide:</p>
      <ul>
        <li>Full name, email address and phone number</li>
        <li>Service of interest, INDOS number (if provided), date of birth, subject and message</li>
        <li>Submission date and time, a one-way hashed form of your IP address and your browser type (for spam prevention)</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to respond to your enquiry and provide the services you request. We do not sell your information or use it for unrelated marketing.</p>
      <h2>Storage and security</h2>
      <p>Enquiries are stored in a secured database with restricted access and are viewable only by authorised staff. Email notifications are sent through our email provider.</p>
      <h2>Retention</h2>
      <p>We keep enquiries only as long as needed to handle your request and meet legal obligations. You may request deletion at any time.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your information by contacting {site.contact.email}.</p>
      <h2>Third-party links</h2>
      <p>This site links to the official DG Shipping website. Their privacy practices are governed by their own policies.</p>
    </LegalPage>
  );
}
