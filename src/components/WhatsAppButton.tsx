import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";
import { IconTooltip } from "@/components/IconTooltip";

export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink("Hi, I'd like to ask about your products.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-background hover:brightness-95 md:bottom-6 md:h-14 md:w-14"
    >
      <MessageCircle size={22} className="md:hidden" />
      <MessageCircle size={26} className="hidden md:block" />
      <IconTooltip label="Chat on WhatsApp" />
    </a>
  );
}
