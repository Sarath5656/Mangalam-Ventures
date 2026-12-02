/**
 * Services — taken from the organisation's "Our Services" flyer (items 01–09).
 * Each service can show a screenshot/photo: drop a file named `<slug>.jpg|png|webp`
 * into /public/assets/services/ and it is picked up automatically.
 */

export type ServiceIcon =
  | "elearning" | "sid" | "cdc" | "coc" | "profile" | "resume" | "dce" | "cas" | "verify";

export type Service = {
  slug: string;
  no: string;
  title: string;
  short: string; // from the flyer
  intro: string;
  includes: string[];
  youMayNeed: string[];
  icon: ServiceIcon;
  isNew?: boolean;
};

export const services: Service[] = [
  {
    slug: "e-learning-services",
    no: "01",
    title: "E-Learning Services",
    short: "Guidance and support for required e-learning modules.",
    intro:
      "Mandatory e-learning modules can be confusing to find, register for and complete correctly. We guide you through what is required for your profile and help you complete the process without errors.",
    includes: [
      "Identifying which e-learning modules apply to you",
      "Registration and login assistance",
      "Step-by-step guidance while completing modules",
      "Help tracking completion records",
    ],
    youMayNeed: ["INDOS number", "Valid email and mobile number", "Identity documents as required"],
    icon: "elearning",
  },
  {
    slug: "sid-services",
    no: "02",
    title: "SID Services",
    short: "New application, renewal and related support.",
    intro:
      "Support for Seafarer Identity Document (SID) applications — from new applications to renewals — including form filling, document preparation and appointment guidance.",
    includes: [
      "New SID application support",
      "SID renewal assistance",
      "Document checklist and form review",
      "Guidance on appointment and status follow-up",
    ],
    youMayNeed: ["INDOS number", "CDC", "Passport", "Recent photographs"],
    icon: "sid",
  },
  {
    slug: "cdc-renewal",
    no: "03",
    title: "CDC Renewal",
    short: "Complete assistance for CDC renewal process.",
    intro:
      "Your Continuous Discharge Certificate is central to your career at sea. We help you prepare and submit your CDC renewal correctly so it moves smoothly through the official process.",
    includes: [
      "Eligibility and document review",
      "Online application assistance",
      "Fee payment guidance",
      "Status tracking and follow-up support",
    ],
    youMayNeed: ["Existing CDC", "INDOS number", "Passport", "Sea service / course certificates"],
    icon: "cdc",
  },
  {
    slug: "coc-renewal",
    no: "04",
    title: "COC Renewal",
    short: "End to end support for COC renewal process.",
    intro:
      "Certificate of Competency renewals involve sea-service calculations, course requirements and careful paperwork. We support you end to end, from checking requirements to submission.",
    includes: [
      "Requirement check for your COC grade",
      "Sea service and course document review",
      "Application preparation and submission support",
      "Follow-up until the process is complete",
    ],
    youMayNeed: ["Existing COC", "CDC", "INDOS number", "Sea service records", "Relevant course certificates"],
    icon: "coc",
  },
  {
    slug: "profile-updates",
    no: "05",
    title: "Profile Updates",
    short: "DG profile updates and document related assistance.",
    intro:
      "Incorrect or outdated details on your DG Shipping profile can hold up applications. We help you identify what needs updating and assist with the related documents.",
    includes: [
      "Review of your DG profile details",
      "Correction and update assistance",
      "Uploading and organising documents",
      "Guidance on pending or rejected updates",
    ],
    youMayNeed: ["INDOS number", "Login credentials (you stay in control)", "Supporting documents"],
    icon: "profile",
  },
  {
    slug: "resume-builder",
    no: "06",
    title: "Resume Builder",
    short: "Professional and seafarer-specific resume preparation.",
    intro:
      "A clear, well-structured seafarer CV helps manning agents and companies understand your experience quickly. We prepare professional, seafarer-specific resumes tailored to your rank and vessel experience.",
    includes: [
      "Seafarer-format CV with vessel and sea-service history",
      "Certificates and courses section",
      "Clean, print-ready and PDF formats",
      "Revisions as your career progresses",
    ],
    youMayNeed: ["Sea service details", "Certificate list", "Contact details", "Photograph (optional)"],
    icon: "resume",
  },
  {
    slug: "basic-fresher-dce",
    no: "07",
    title: "Basic Fresher DCE",
    short: "Guidance and support for Basic Fresher DCE process.",
    intro:
      "Starting out at sea? We guide freshers through the Basic DCE (Dangerous Cargo Endorsement) process so the first steps of your career are done right.",
    includes: [
      "Explaining the DCE process for freshers",
      "Document checklist",
      "Application assistance",
      "Follow-up support",
    ],
    youMayNeed: ["INDOS number", "CDC", "Relevant course certificates"],
    icon: "dce",
  },
  {
    slug: "cas-2-services",
    no: "08",
    title: "CAS 2.0 Services",
    short: "Registration, profile setup and application assistance.",
    intro:
      "Help getting started on CAS 2.0 — registration, setting up your profile correctly and assistance with applications submitted through it.",
    includes: [
      "Registration assistance",
      "Profile setup and verification of entered details",
      "Application assistance",
      "Troubleshooting common issues",
    ],
    youMayNeed: ["INDOS number", "Valid email and mobile number", "Relevant documents"],
    icon: "cas",
    isNew: true,
  },
  {
    slug: "indos-certificate-verification",
    no: "09",
    title: "INDOS & Certificate Verification",
    short:
      "Check your Passport, CDC, STCW courses, SMY training and COP endorsements, with a downloadable PDF.",
    intro:
      "We help you check the records linked to your INDOS profile — passport, CDC, STCW courses, SMY training and COP endorsements — and provide you a downloadable PDF of what is shown. Official verification is always performed on DG Shipping's own systems; we assist you in using them.",
    includes: [
      "Checking records linked to your INDOS profile",
      "Passport and CDC details",
      "STCW course and SMY training records",
      "COP endorsements",
      "Downloadable PDF for your records",
    ],
    youMayNeed: ["INDOS number", "Date of birth", "CDC / passport details"],
    icon: "verify",
    isNew: true,
  },
];

export const serviceOptions = [
  ...services.map((s) => ({ value: s.slug, label: s.title })),
  { value: "other", label: "Other / General enquiry" },
];
