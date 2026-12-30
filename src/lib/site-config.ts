export const siteConfig = {
  name: "Danida International Trade",
  shortName: "Danida",
  tagline: "Your Sourcing Partner in China",
  phone: "+33 6 49 34 02 78",
  whatsappNumber: "33649340278",
  email: "info@danida-trade.com",
};

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const FOB_PRICE_NOTE = "Factory price, shipping not included";
export const FOB_PRICE_NOTE_CATEGORIES = new Set(["home-furniture", "clothing-fashion"]);
