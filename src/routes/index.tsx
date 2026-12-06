import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Truck, Wrench, ShieldCheck, PhoneCall } from "lucide-react";
import { EquipmentCard } from "@/components/equipment-card";
import { MediaImage } from "@/components/media-image";
import { equipment as defaultEquipment, services, site, whatsappUrl } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/official-badges";
import { getStoredSiteCopy, getStoredEquipment } from "@/lib/cms-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Omnicore Solutions | Machinery, Hardware & Industrial Supply Zimbabwe" },
      {
        name: "description",
        content:
          "Mining and farming machinery, construction hardware, steel and iron products, industrial machinery, chemicals and industrial inputs, plus machinery hire from Harare, Zimbabwe.",
      },
    ],
  }),
  component: Home,
});

const featuredIds = [
  "jaw-crusher",
  "excavator-hire",
  "concrete-pump",
  "electric-fence",
  "farm-hammer-mill",
  "ball-mill",
] as const;

function Home() {
  const [copy, setCopy] = useState(getStoredSiteCopy);
  const [equipmentList, setEquipmentList] = useState(getStoredEquipment);

  useEffect(() => {
    function onUpdate() {
      setCopy(getStoredSiteCopy());
      setEquipmentList(getStoredEquipment());
    }
    window.addEventListener("omnicore-copy-updated", onUpdate);
    window.addEventListener("omnicore-equipment-updated", onUpdate);
    return () => {
      window.removeEventListener("omnicore-copy-updated", onUpdate);
      window.removeEventListener("omnicore-equipment-updated", onUpdate);
    };
  }, []);

  const featuredEquipment = featuredIds
    .map((id) => equipmentList.find((item) => item.id === id) || defaultEquipment.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <main className="relative overflow-hidden bg-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: copy.name || site.name,
            description: copy.heroSubheadline || site.description,
            telephone: copy.primaryPhone || site.phoneTel,
            email: copy.email || site.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: copy.yardAddressLine1 || site.address.line1,
              addressLocality: "Harare",
              addressCountry: "ZW",
            },
            url: "https://omnicoresolutions.co.zw",
          }),
        }}
      />

      <section className="relative min-h-[88vh] overflow-hidden bg-ink text-paper">
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="Omnicore yard: jaw crusher, self-loading mixer and boom pump on Zimbabwe laterite"
            className="size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/82 via-ink/55 to-ink/25" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/70 to-transparent" />
        </div>

        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-paper/15 bg-ink/40 px-3.5 py-1.5 text-xs font-medium text-paper/90 backdrop-blur-sm">
              <span className="size-2 rounded-full bg-[#b7a889]" />
              {copy.heroBadge || "Cranborne yard · 115 Chiremba Road, Harare"}
            </div>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-paper sm:text-6xl lg:text-7xl">
            {copy.heroHeadline || "Supply for Zimbabwe’s mines, farms, workshops and building sites."}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-paper/80 sm:text-lg">
            {copy.heroSubheadline || "Mining and farming machinery, construction hardware, steel and iron products, industrial chemicals and inputs, and plant hire — quoted from Harare for delivery across Zimbabwe."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/${copy.whatsappNumber || site.whatsappNumber}?text=${encodeURIComponent(copy.whatsappMessage || "Hello Omnicore Harare Desk — I need a fast quote for machinery.")}`}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-paper/20 bg-paper px-6 text-sm font-semibold text-ink shadow-sm transition-transform hover:bg-card active:scale-95"
            >
              <WhatsAppIcon className="size-5 shrink-0" />
              {copy.heroCtaPrimary || "Chat on WhatsApp"}
            </a>
            <Link
              to="/quote"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-paper px-6 text-sm font-semibold text-ink transition-transform hover:bg-card active:scale-95"
            >
              {copy.heroCtaSecondary || "Request a firm quote"}
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/catalogue"
              className="inline-flex h-12 items-center justify-center rounded-full border border-paper/25 px-5 text-sm font-medium text-paper/90 hover:bg-paper/10"
            >
              {copy.heroCtaTertiary || "Open the catalogue"}
            </Link>
          </div>

          <div className="mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: copy.stat1Label || "Harare hub", detail: copy.stat1Detail || "Cranborne yard" },
              { label: copy.stat2Label || "1–25 TPH", detail: copy.stat2Detail || "Gold circuits" },
              { label: copy.stat3Label || "Wet & dry", detail: copy.stat3Detail || "Plant hire" },
              { label: copy.stat4Label || "10 provinces", detail: copy.stat4Detail || "Lowbed delivery" },
            ].map((stat) => (
              <div key={stat.label} className="border-t border-paper/20 pt-3">
                <p className="text-sm font-semibold text-paper">{stat.label}</p>
                <p className="text-xs text-paper/65">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-paper py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Five business divisions · Dedicated hire service</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                One supply partner across industry.
              </h2>
            </div>
            <Link to="/services" className="inline-flex items-center text-sm font-medium text-accent hover:underline">
              All divisions
              <ArrowRight className="ml-1 size-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-12">
            {services.map((service, index) => {
              const span =
                index === 0
                  ? "md:col-span-7 md:row-span-2 min-h-[320px] md:min-h-[540px]"
                  : index === 1 || index === 2
                    ? "md:col-span-5 min-h-[240px] md:min-h-[260px]"
                    : "md:col-span-6 min-h-[220px] md:min-h-[260px]";
              return (
                <Link
                  key={service.slug}
                  to="/services/$slug"
                  params={{ slug: service.slug }}
                  className={`group relative overflow-hidden rounded-3xl ${span}`}
                >
                  <div className="photo-frame absolute inset-0">
                    <MediaImage src={service.image} alt={service.imageAlt} framed={false} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-paper/70">{service.eyebrow}</p>
                    <h3 className="mt-1 text-xl font-semibold text-paper sm:text-2xl">{service.title}</h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-paper/80 sm:text-sm">{service.headline}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/50 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">From the Cranborne yard</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Equipment for the work in front of you.
              </h2>
            </div>
            <Link to="/catalogue" className="inline-flex items-center text-sm font-medium text-accent hover:underline">
              Full stock list
              <ArrowRight className="ml-1 size-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEquipment.map((item) => (
              <EquipmentCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-paper py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">The Cranborne standard</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Engineered for Zimbabwe conditions.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              From plant and machinery to industrial inputs, Omnicore helps specify supply for local applications, power and site conditions.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Pre-delivery testing",
                body: "Jaw crushers, mills, slurry pumps and generators are run up in Cranborne before they leave the yard.",
              },
              {
                icon: Wrench,
                title: "On-site commissioning",
                body: "Staff travel with the plant for anchoring, alignment, electrics and the first-tonne run-up.",
              },
              {
                icon: Truck,
                title: "Provincial logistics",
                body: "Lowbed and flatbed from Harare to Bulawayo, Kadoma, Gweru, Kwekwe, Mutare, Chinhoyi and remote claims.",
              },
            ].map((pillar) => (
              <div key={pillar.title} className="rounded-3xl border border-border bg-card p-8">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <pillar.icon className="size-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-foreground">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-ink py-16 text-paper sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-paper/55">Nationwide footprint</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Active machinery across Zimbabwe.</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { city: "Midlands", focus: "Kwekwe · Gweru · Shurugwi", desc: "Gold milling circuits and trommel plants." },
              { city: "Mashonaland West", focus: "Kadoma · Chinhoyi", desc: "Hammer mills, jaw crushers and excavators." },
              { city: "Matabeleland", focus: "Bulawayo · Gwanda", desc: "Winches and high-tonnage ball mills." },
              { city: "Harare & surrounds", focus: "Cranborne · Msasa · Ruwa", desc: "Hire, fence machines and mixers." },
            ].map((hub) => (
              <div key={hub.city} className="rounded-2xl border border-paper/10 bg-paper/5 p-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold">{hub.city}</h4>
                  <span className="size-2 rounded-full bg-[#b7a889]" />
                </div>
                <p className="mt-1 text-xs font-medium text-paper/70">{hub.focus}</p>
                <p className="mt-2 text-xs leading-relaxed text-paper/55">{hub.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-paper py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="inline-block border-b border-black/[0.10] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Fast turnaround · Direct Harare support
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Need specs, hire dates, or a firm quote?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            The Cranborne desk answers on WhatsApp with stock photos of the actual machine, pro-forma invoices, and freight.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappUrl("Hello Omnicore Harare Desk — I need a fast quote.")}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-black/[0.10] bg-white px-7 text-sm font-semibold text-foreground shadow-sm hover:bg-[#f7f7f5]"
            >
              <WhatsAppIcon className="size-5 shrink-0" />
              WhatsApp Harare Desk
            </a>
            <Link
              to="/quote"
              className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-7 text-sm font-semibold text-paper hover:bg-foreground"
            >
              Request tender / pro-forma
            </Link>
            <a
              href={`tel:${site.phoneTel}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground"
            >
              <PhoneCall className="size-4 text-accent" />
              {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
