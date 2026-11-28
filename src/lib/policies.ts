/**
 * Customer-facing policies, word for word from Aram's documents
 * (01_Terms_and_Conditions, 02_Shipping_and_Delivery, 03_Returns_and_Refunds,
 * 04_Privacy_Policy_DRAFT · "Last updated: 23 November 2026"), published at the
 * URLs she asked for in 05_Developer_Instructions_for_Jair: /pages/<slug>.
 *
 * Only change (her own instruction: "Do not publish the checklist or
 * unresolved placeholders as customer-facing copy"): the Privacy Policy leaves
 * out its internal note ("Before publication, the business must confirm…") and
 * the "[INSERT VERIFIED BUSINESS CONTACT ADDRESS…]" placeholder. The privacy
 * notice still needs the verified contact address and a Mexican legal review
 * before launch (her document says so).
 *
 * The texts are in English only (as she wrote them); the Spanish pages show the
 * same English text.
 */

export type PolicySlug = "terms-and-conditions" | "shipping-policy" | "returns-and-refunds" | "privacy-policy";

export interface Policy {
  slug: PolicySlug;
  title: string;
  /** Short label for the footer. */
  short: string;
  updated: string;
  intro: string[];
  sections: { heading: string; body: string[]; link?: PolicySlug }[];
  closing?: string[];
  related: PolicySlug[];
}

export const POLICY_ORDER: PolicySlug[] = ["terms-and-conditions", "shipping-policy", "returns-and-refunds", "privacy-policy"];

const UPDATED = "23 November 2026";

export const POLICIES: Record<PolicySlug, Policy> = {
  "terms-and-conditions": {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    short: "Terms & Conditions",
    updated: UPDATED,
    intro: [
      "Welcome to Vintage Bijoux. We thoughtfully curate vintage and antique jewellery and objects, each selected for its beauty, history and individuality. These Terms & Conditions explain how purchases, payments, shipping and customer enquiries are handled. Please read them alongside the product photographs and descriptions before purchasing.",
    ],
    sections: [
      {
        heading: "1. General Information",
        body: [
          "For assistance, please contact us by email or through the WhatsApp contact option on our website. These terms may be updated; the terms communicated when you purchase will apply, subject to applicable law.",
        ],
      },
      {
        heading: "2. Our Vintage & Antique Collection",
        body: [
          "Our pieces are individually sourced and selected with care. As vintage and antique items, they may show signs of age and previous use, even when in excellent condition. Some pieces may have been polished or treated before we acquired them from dealers; Vintage Bijoux does not itself undertake restoration, polishing or repairs. Each item is offered in the condition in which we sourced it.",
        ],
      },
      {
        heading: "3. Product Descriptions & Condition",
        body: [
          "We aim to describe and photograph each item accurately, including its known materials, measurements, condition and notable imperfections. Please review all images and details before purchasing. Colours may vary slightly with lighting and screen settings, and descriptions of origin, materials and provenance reflect information reasonably available to us. We will not knowingly misrepresent an item. If you need further photographs or clarification, please ask before paying.",
        ],
      },
      {
        heading: "4. One-of-a-Kind Pieces & Availability",
        body: [
          "Most pieces are one of a kind and cannot be replaced once sold. Occasionally, similar designs may be available in limited quantities. Pieces are offered on a first-come, first-served basis. Claiming a piece through WhatsApp expresses your interest in purchasing it but does not guarantee a reservation; a piece is officially reserved only once payment has been received and confirmed. New releases may be announced through our website, Instagram or newsletter. If a sold piece catches your eye, you are welcome to enquire about sourcing something similar, although availability cannot be guaranteed.",
        ],
      },
      {
        heading: "5. Ordering & Payment",
        body: [
          "During our initial launch, purchases are arranged directly through WhatsApp rather than through an online checkout. To order, send us a message claiming your chosen piece. We will promptly confirm its availability, ask for your delivery city and postal code, and provide the shipping cost and full amount payable before sending payment instructions. You can then pay for the piece and shipping together in one transaction. Your order is confirmed and your piece officially reserved once payment has been received and verified. Please provide accurate contact and delivery details. If we cannot fulfil a confirmed order, we will contact you and provide an appropriate resolution in accordance with applicable law.",
        ],
      },
      {
        heading: "6. Pricing & Currency",
        body: [
          "Prices are shown in the currency indicated on our website. The full amount payable, including delivery and any applicable taxes or other mandatory charges, will be confirmed through WhatsApp before payment. Prices and availability may change before an order is confirmed; confirmed orders will be honoured subject to applicable law.",
        ],
      },
      {
        heading: "7. Shipping & Delivery",
        body: [
          "Shipping charges and delivery arrangements are explained in our separate Shipping & Delivery Policy. The total cost, including shipping, is confirmed via WhatsApp before payment.",
        ],
        link: "shipping-policy",
      },
      {
        heading: "8. Returns, Refunds & Delivery Issues",
        body: [
          "Please review our Returns & Refunds Policy for information about final sales, damaged or incorrect items, delayed or missing parcels and remedies available under applicable law.",
        ],
        link: "returns-and-refunds",
      },
      {
        heading: "9. Promotions & Releases",
        body: [
          "Promotions, discounts and new releases may be announced on our website, Instagram or by email. Offers are subject to their stated terms, time limits and stock availability. Announcing a piece does not reserve it. Genuine pricing or technical errors will be addressed in accordance with applicable law.",
        ],
      },
      {
        heading: "10. Customer Responsibilities",
        body: [
          "Please provide accurate contact and delivery information, review product details before purchasing, use authorised payment methods and cooperate reasonably if an order or delivery concern needs investigation. Our website must not be used fraudulently or unlawfully.",
        ],
      },
      {
        heading: "11. Intellectual Property",
        body: [
          "Photographs, descriptions, logos, graphics and other website content belong to Vintage Bijoux or are used with permission. Unauthorised reproduction or commercial use is prohibited except as permitted by law.",
        ],
      },
      {
        heading: "12. Website Availability",
        body: [
          "We make reasonable efforts to maintain the website, but occasional interruptions, maintenance or technical errors may occur. Nothing in this section affects rights relating to confirmed orders.",
        ],
      },
      {
        heading: "13. Privacy & Confidentiality",
        body: [
          "We respect the privacy and confidentiality of our customers. Information shared through our website, WhatsApp or email is handled as described in our Privacy Notice (Aviso de Privacidad), including information needed to answer enquiries, process orders and arrange deliveries.",
        ],
        link: "privacy-policy",
      },
      {
        heading: "14. Customer Service & Claims",
        body: [
          "For questions about products, orders, delivery or claims, contact vintagebijouxbyaramtaj@gmail.com or use the WhatsApp contact option on our website. We aim to respond promptly. Customers may also contact PROFECO or another competent authority where applicable.",
        ],
      },
      {
        heading: "15. Applicable Law & Consumer Rights",
        body: [
          "These terms are governed by applicable Mexican law, including consumer protection and personal data protection requirements. Nothing in these terms waives or restricts mandatory consumer rights. If any provision is unenforceable, the remaining provisions continue to apply to the extent permitted by law.",
        ],
      },
      {
        heading: "16. Acceptance of Terms",
        body: [
          "By confirming a purchase through WhatsApp, you acknowledge that you have had an opportunity to review these Terms & Conditions, the product information, delivery arrangements and full amount payable before making payment, subject to your rights under applicable law.",
        ],
      },
    ],
    closing: ["Thank you for choosing Vintage Bijoux. Every piece has a story, and we are delighted to be part of its next chapter."],
    related: ["shipping-policy", "returns-and-refunds", "privacy-policy"],
  },

  "shipping-policy": {
    slug: "shipping-policy",
    title: "Shipping & Delivery Policy",
    short: "Shipping & Delivery",
    updated: UPDATED,
    intro: [
      "All purchases are currently arranged through WhatsApp. Shipping is confirmed before payment, so you pay for your piece and delivery together in one transaction.",
    ],
    sections: [
      {
        heading: "Shipping Fees & How to Order",
        body: [
          "For jewellery deliveries within Mexico, standard shipping is MXN $130 per item. Complimentary standard shipping applies to orders of at least two jewellery items with a combined jewellery merchandise value of MXN $3,100 or more; this offer does not apply to objects. As vintage objects vary in size, weight and packaging requirements, their shipping costs depend on the item and destination. To purchase, simply claim your chosen piece through WhatsApp and share your delivery city and postal code. We will promptly confirm availability and quote the applicable shipping cost, including for mixed jewellery and objects orders, so you receive one total amount for the item(s) and delivery before making a single payment. Your piece is officially reserved once payment is confirmed, and no additional shipping fee will be charged without your agreement.",
        ],
      },
      {
        heading: "Order Processing & Delivery Times",
        body: [
          "We carefully prepare each order after payment confirmation. Within our local delivery area in Monterrey, Nuevo León, delivery is generally arranged for the next business day, subject to availability. For the rest of Mexico, orders are generally dispatched on the next business day, with arrival times depending on the destination and courier. Orders confirmed on weekends or public holidays are handled on the next business day. Business days exclude weekends and applicable public holidays. Delivery estimates are not guaranteed and may be affected by courier operations, weather or other circumstances beyond our reasonable control. We will share tracking information when available.",
        ],
      },
      {
        heading: "Delivery Enquiries",
        body: [
          "If you have questions about a delivery or tracking, contact vintagebijouxbyaramtaj@gmail.com or message us through WhatsApp on our website. For lost or damaged orders, please see our Returns & Refunds Policy.",
        ],
      },
    ],
    related: ["terms-and-conditions", "returns-and-refunds", "privacy-policy"],
  },

  "returns-and-refunds": {
    slug: "returns-and-refunds",
    title: "Returns & Refunds Policy",
    short: "Returns & Refunds",
    updated: UPDATED,
    intro: [],
    sections: [
      {
        heading: "Final Sale — Returns & Exchanges",
        body: [
          "Because our pieces are vintage, antique and often one of a kind, we do not ordinarily offer discretionary returns or exchanges for changes of mind, personal preference or characteristics accurately disclosed before purchase. Please check photographs, descriptions and measurements carefully, and contact us with any questions. This policy does not limit your rights or remedies under applicable consumer protection law.",
        ],
      },
      {
        heading: "Damaged, Defective or Incorrect Items",
        body: [
          "If your order arrives damaged, has an undisclosed defect or materially differs from what you purchased, please email vintagebijouxbyaramtaj@gmail.com as soon as possible. We kindly request notification within 48 hours of delivery to help us document and investigate the issue; this is not a deadline that removes statutory rights. Please include your order details, a description of the issue and clear photographs of the item, outer and inner packaging and shipping label. Keep the packaging and avoid altering or repairing the item while we review your claim. We will assess the circumstances and offer any remedy required by applicable law; an identical replacement may not be possible.",
        ],
      },
      {
        heading: "Lost, Missing or Delayed Parcels",
        body: [
          "If a parcel is delayed, missing or marked delivered but not received, please contact us so we can help investigate with the courier. You may also check with household members, neighbours or building management. Use of a third-party carrier does not remove any responsibilities that legally remain with Vintage Bijoux. We will review confirmed loss or non-delivery and provide the remedy required by applicable law.",
        ],
      },
      {
        heading: "How to Contact Us",
        body: [
          "Email vintagebijouxbyaramtaj@gmail.com with your name, order details and a description of the issue. We will review your enquiry and explain the next steps. Any refund or other remedy will be handled in accordance with applicable consumer protection law.",
        ],
      },
    ],
    related: ["terms-and-conditions", "shipping-policy", "privacy-policy"],
  },

  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy",
    short: "Privacy Policy",
    updated: UPDATED,
    intro: [
      "Privacy & Confidentiality Notice (Aviso de Privacidad)",
      "This notice explains how Vintage Bijoux by Aram Taj handles personal information provided when you browse our website, contact us or purchase through WhatsApp.",
    ],
    sections: [
      {
        heading: "1. Who Handles Your Information",
        body: ["Vintage Bijoux by Aram Taj | Website: https://aramtajvintage.com/ | Email: vintagebijouxbyaramtaj@gmail.com"],
      },
      {
        heading: "2. Information We May Collect",
        body: [
          "Depending on your interaction with us, we may collect your name, contact details, WhatsApp messages, shipping address and postal code, order and payment confirmation information, product enquiries, and information you voluntarily share. Our website and its service providers may also process technical information such as cookies and usage data, depending on the tools enabled.",
        ],
      },
      {
        heading: "3. How We Use Your Information",
        body: [
          "We use information as necessary to answer enquiries, check product availability, confirm payment, prepare and deliver orders, provide customer support, investigate delivery issues, prevent fraud and comply with applicable legal obligations. Any optional marketing communications should be handled in accordance with the applicable consent and opt-out requirements.",
        ],
      },
      {
        heading: "4. Sharing & Service Providers",
        body: [
          "Information may be shared where necessary with delivery companies, payment or banking providers, website hosting and communications service providers, or authorities when legally required. We do not authorise these providers to use customer information for unrelated purposes. International processing or transfers, if applicable, should be described more specifically once the final services and settings are confirmed.",
        ],
      },
      {
        heading: "5. Security & Retention",
        body: [
          "We use reasonable administrative and technical safeguards appropriate to the information we handle. Information is retained only as long as reasonably necessary for the purposes described here and any applicable legal obligations, then deleted or anonymised as appropriate. No electronic system can be guaranteed completely secure.",
        ],
      },
      {
        heading: "6. Your Privacy Rights",
        body: [
          "Subject to applicable Mexican law, you may request access to, correction or cancellation of your personal information, object to certain uses, or withdraw consent where legally available. To make a request, contact vintagebijouxbyaramtaj@gmail.com. We may need to verify your identity and will respond in accordance with applicable legal requirements.",
        ],
      },
      {
        heading: "7. Cookies & External Services",
        body: [
          "Our website may use cookies or similar technologies necessary for functionality and, if enabled, analytics or marketing. The final published notice and any consent controls should reflect the actual Shopify, analytics and advertising tools in use. WhatsApp and other third-party services also operate under their own privacy terms.",
        ],
      },
      {
        heading: "8. Updates & Contact",
        body: [
          "We may update this notice to reflect changes in our operations or legal requirements. The latest published version will be available on our website. For privacy questions, email vintagebijouxbyaramtaj@gmail.com.",
        ],
      },
    ],
    related: ["terms-and-conditions", "shipping-policy", "returns-and-refunds"],
  },
};

export const isPolicySlug = (s: string): s is PolicySlug => (POLICY_ORDER as string[]).includes(s);
