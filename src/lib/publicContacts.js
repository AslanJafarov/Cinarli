import { isValidInternationalPhone } from "./phone.js";

// The sales phone and WhatsApp number are edited in the admin panel. Only the sample placeholder
// number from src/data/mock.js and malformed links are hidden, so a fresh install never advertises
// a number that reaches nobody.
const SAMPLE_NUMBER = "994500000000";
const WHATSAPP_LINK = /^https?:\/\/(?:wa\.me|(?:api\.)?whatsapp\.com)\/(?:send\?phone=)?\+?(\d+)(?=[/?&#]|$)/i;

function whatsAppNumber(href) {
  const match = WHATSAPP_LINK.exec(href ?? "");
  return match && isValidInternationalPhone(`+${match[1]}`) ? match[1] : "";
}

export function isWhatsAppLink(href) {
  return Boolean(whatsAppNumber(href));
}

function usableTel(href) {
  if (!/^tel:/i.test(href ?? "")) return false;
  const number = href.slice(4).replace(/[\s()-]/g, "");
  return isValidInternationalPhone(number) && number !== `+${SAMPLE_NUMBER}`;
}

function usableWhatsApp(href) {
  const number = whatsAppNumber(href);
  return Boolean(number) && number !== SAMPLE_NUMBER;
}

// Older saves have independent WhatsApp URLs. Keep each row's label, order and
// style. A cleared number leaves a hidden placeholder so the row can be reused.
export function withOfficeWhatsApp(content) {
  const { whatsappHref } = content.contactPage.office;
  const href = isWhatsAppLink(whatsappHref) ? whatsappHref : `https://wa.me/${SAMPLE_NUMBER}`;
  const sync = (links) => links.map((link) => isWhatsAppLink(link.href) ? { ...link, href } : link);
  const footer = { ...content.footer, links: sync(content.footer.links) };
  if (Array.isArray(footer.actions)) footer.actions = sync(footer.actions);
  return { ...content, footer };
}

const keepLink = (link) => {
  if (/^tel:/i.test(link.href)) return usableTel(link.href);
  if (/wa\.me|whatsapp\.com/i.test(link.href)) return usableWhatsApp(link.href);
  return true;
};

export function withPublicContacts(content) {
  const office = content.contactPage.office;
  const phoneHref = usableTel(office.phoneHref) ? office.phoneHref : "";
  const whatsappHref = usableWhatsApp(office.whatsappHref) ? office.whatsappHref : "";
  const details = office.details.filter((detail) => {
    if (/whats\s*app/i.test(detail.label)) return Boolean(whatsappHref);
    if (/telefon|phone|телефон/i.test(detail.label) || /^\+?994/.test(detail.value)) return Boolean(phoneHref);
    return true;
  });
  const { footer } = withOfficeWhatsApp(content);
  footer.links = footer.links.filter(keepLink);
  if (Array.isArray(footer.actions)) footer.actions = footer.actions.filter(keepLink);
  return {
    ...content,
    contactPage: { ...content.contactPage, office: { ...office, phoneHref, whatsappHref, details } },
    footer,
  };
}
