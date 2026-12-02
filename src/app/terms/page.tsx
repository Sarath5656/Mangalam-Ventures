import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions" updated="To be confirmed">
      <h2>About our services</h2>
      <p>{site.name} is an independent marine consultancy offering guidance and assistance with seafarer documentation and related processes. We are not a government body and are not affiliated with the Directorate General of Shipping (DG Shipping).</p>
      <h2>Official decisions and verification</h2>
      <p>Applications, approvals, issuance and verification of certificates are carried out solely by the relevant authorities. We cannot guarantee any official outcome or processing time. Certificate verification must be performed on the official DG Shipping website.</p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Provide accurate and genuine information and documents.</li>
        <li>Keep your login credentials secure and review all submissions made on your behalf.</li>
        <li>Pay official government fees directly where required.</li>
      </ul>
      <h2>Fees</h2>
      <p>Our consultancy fees are quoted on request before work begins. Official fees are separate.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, we are not liable for delays or decisions by authorities, or for losses arising from inaccurate information supplied to us.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: {site.contact.email}.</p>
    </LegalPage>
  );
}
