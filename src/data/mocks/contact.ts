// J & S Cricket Ground — the one place for contact details and address.
// TODO(J&S): replace the placeholder phone / WhatsApp / email with the real ones.

const WHATSAPP = "919999999999"; // country code + number, digits only
const PHONE = "9999999999";

export const contact = {
  name: "J & S Cricket Ground",
  phone: PHONE,
  phoneHref: `tel:+91${PHONE.replace(/\s/g, "")}`,
  whatsappLabel: PHONE,
  whatsappHref: `https://wa.me/${WHATSAPP}`,
  email: "hello@example.com",
  address: "Hazira Rd, opp. Chamunda Temple, Icchapore, Surat",
  rating: "4.4",
  reviews: "254",
  closes: "7 PM",
} as const;

/** WhatsApp link with a pre-filled message. */
export const whatsappWith = (text: string) =>
  `${contact.whatsappHref}?text=${encodeURIComponent(text)}`;
