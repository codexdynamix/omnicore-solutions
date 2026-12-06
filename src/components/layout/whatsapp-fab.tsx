import { useRouterState } from "@tanstack/react-router";
import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/official-badges";
import { useSiteCopy } from "@/lib/cms-store";

export function WhatsappFab() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const normalizedPathname = pathname.replace(/\/+$/, "") || "/";
  const copy = useSiteCopy();
  if (normalizedPathname === "/quote" || normalizedPathname === "/contact") return null;

  const num = copy.whatsappNumber || site.whatsappNumber;
  const msg = copy.whatsappMessage || "Hello Omnicore Harare Desk — I would like an equipment quote.";
  const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;

  return (
    <aside aria-label="WhatsApp quick chat" className="fixed right-5 bottom-5 z-40 sm:right-7 sm:bottom-7">
      <a
        href={url}
        aria-label="Chat on WhatsApp with Harare Desk"
        className="group relative flex items-center gap-3 rounded-full border border-black/[0.10] bg-white px-3 py-2 text-[#1d1d1f] shadow-[0_10px_35px_rgba(20,17,14,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(20,17,14,0.20)] active:scale-95"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-[#f2f5f2]">
          <WhatsAppIcon className="size-5 shrink-0" />
        </span>
        <span className="pr-1 text-xs font-semibold tracking-tight leading-none">Message desk</span>
      </a>
    </aside>
  );
}
