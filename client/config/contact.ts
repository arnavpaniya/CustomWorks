export interface ContactConfig {
  studio: {
    name: string;
    headline: string;
    highlightedPhrase: string;
    subheadline: string;
    badge: string;
  };
  location: {
    name: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    formattedAddress: string;
    // Verified Google Maps Place coordinates for CustomWorks
    coordinates: {
      lat: number;
      lng: number;
    };
    googleMapsUrl: string;
    directionsUrl: string;
  };
  direct: {
    email: string;
    phoneDisplay: string;
    phoneTel: string;
    whatsappNumber: string;
    whatsappUrl: string;
    whatsappDisplay: string;
    instagramHandle: string;
    instagramUrl: string;
  };
  faq: Array<{
    question: string;
    answer: string;
  }>;
}

export const CONTACT_CONFIG: ContactConfig = {
  studio: {
    name: "CustomWorks Studio",
    headline: "Have an idea?",
    highlightedPhrase: "Let's make it real.",
    subheadline:
      "Tell us what you're looking to print, customise, or create. We'll help you figure out the next step.",
    badge: "Direct Contact & Custom Enquiries",
  },
  location: {
    name: "CustomWorks Studio",
    addressLine1: "CustomWorks",
    addressLine2: "JP Nagar",
    city: "Bengaluru",
    state: "Karnataka",
    country: "India",
    postalCode: "560078",
    formattedAddress: "CustomWorks, JP Nagar, Bengaluru, Karnataka 560078, India",
    // Verified coordinates extracted directly from user's Google Maps link
    coordinates: {
      lat: 12.9125378,
      lng: 77.5978242,
    },
    googleMapsUrl: "https://maps.app.goo.gl/tEGqY54hJ4HYCK1o9",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=12.9125378,77.5978242",
  },
  direct: {
    email: "orders@customworks.in",
    phoneDisplay: "+91 96320 22529",
    phoneTel: "+919632022529",
    whatsappNumber: "919632022529",
    whatsappUrl: "https://wa.me/919632022529",
    whatsappDisplay: "+91 96320 22529 (WhatsApp)",
    instagramHandle: "@customworks.in",
    instagramUrl: "https://www.instagram.com/customworks.in",
  },
  faq: [
    {
      question: "Can I request custom printing?",
      answer:
        "Yes! From business cards, stickers, and tags to custom apparel, drinkware, and corporate packaging, our studio specializes in bringing bespoke print ideas to life with no minimums on select items.",
    },
    {
      question: "Can I enquire about a bulk or corporate order?",
      answer:
        "Definitely. Choose 'Corporate & Bulk Orders' in the enquiry form with your approximate quantity and delivery timeline, and our team will provide volume tiering, physical sampling, and invoice estimates.",
    },
    {
      question: "How do I share my artwork or design reference?",
      answer:
        "Describe your requirements in the message box. Once submitted, you can reply directly to your confirmation email or message us on WhatsApp with high-resolution files (PDF, AI, PSD, SVG, PNG).",
    },
    {
      question: "How do I check the status of an existing order?",
      answer:
        "Select 'Existing Order' in the form and enter your order number, or reach out directly via WhatsApp with your order reference for real-time tracking and dispatch updates.",
    },
  ],
};

export const CONTACT_EMAIL = CONTACT_CONFIG.direct.email;
