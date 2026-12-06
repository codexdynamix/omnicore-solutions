import { useEffect, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { whatsappUrl } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/official-badges";
import { crmApi, type PublicQuoteLead } from "@/lib/crm-api";
import { useSiteCopy } from "@/lib/cms-store";

const intents = ["Buy", "Hire"] as const;

type QuoteFormProps = {
  defaultService?: string;
  compact?: boolean;
};

export function QuoteForm({ defaultService = "" }: QuoteFormProps) {
  const { divisions } = useSiteCopy();
  const [sent, setSent] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [crmSaved, setCrmSaved] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<(typeof intents)[number]>("Buy");
  const [selectedService, setSelectedService] = useState<string>(defaultService);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");

  useEffect(() => {
    setSelectedService((current) => {
      if (divisions.some((division) => division.title === current)) return current;
      return divisions.find((division) => division.title === defaultService || division.slug === defaultService)?.title ?? "";
    });
  }, [defaultService, divisions]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    const payload: PublicQuoteLead = {
      name: String(form.get("name") ?? "").trim(),
      company: String(form.get("company") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      service: selectedService || String(form.get("service") ?? "").trim(),
      machine: String(form.get("machine") ?? "").trim(),
      intent: selectedIntent,
      capacity: String(form.get("capacity") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
      expectedDate: String(form.get("expectedDate") ?? "").trim(),
    };

    setIsSubmitting(true);
    setSubmissionError("");
    setCrmSaved(false);
    try {
      const result = await crmApi.submitPublicLead({
        name: payload.name,
        company: payload.company,
        phone: payload.phone,
        service: payload.service || payload.machine,
        machine: payload.machine,
        intent: payload.intent,
        capacity: payload.capacity,
        location: payload.location,
        expectedDate: payload.expectedDate,
        message: payload.message,
      });
      if (!result.ok) {
        throw new Error(result.error || "We couldn't save your request. Please try again.");
      }
      setCrmSaved(true);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "We couldn't save your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }

    const text = [
      `Hello Omnicore Harare Desk, I need a quote.`,
      `Name: ${payload.name || "Client"}.`,
      payload.company ? `Company: ${payload.company}.` : "",
      `Buy or hire: ${payload.intent}.`,
      `Machine or product required: ${payload.machine}.`,
      payload.service ? `Business division: ${payload.service}.` : "",
      `Required capacity/output: ${payload.capacity}.`,
      payload.location ? `Site/Location: ${payload.location}.` : "",
      `Expected purchase/hire date: ${payload.expectedDate || "To be confirmed"}.`,
      payload.message ? `Additional requirements: ${payload.message}.` : "",
      payload.phone ? `WhatsApp: ${payload.phone}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const url = whatsappUrl(text);
    setWaUrl(url);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-3xl bg-white p-8 sm:p-10 border border-black/[0.06] shadow-xs text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Check className="size-5" />
        </div>
        <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#1d1d1f]">
          {crmSaved ? "Request saved. Send it on WhatsApp" : "Send your request via WhatsApp"}
        </h3>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#6e6e73]">
          {crmSaved
            ? "Your request has been recorded by the quote desk. Continue to WhatsApp to send the same details to the Cranborne desk."
            : "Your request was not saved to the quote desk. You can still send the details directly through WhatsApp."}
        </p>
        {submissionError && (
          <p role="alert" className="mt-3 text-xs text-amber-700">
            {submissionError}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5 max-w-xs mx-auto">
          <a
            href={waUrl}
            className="flex items-center justify-center gap-2 rounded-full border border-black/[0.10] bg-white py-3 text-xs sm:text-sm font-semibold text-[#1d1d1f] shadow-sm hover:bg-[#f7f7f5] transition-all active:scale-95"
          >
            <WhatsAppIcon className="size-5 shrink-0" />
            <span>Launch WhatsApp Desk</span>
          </a>

          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-xs text-[#86868b] hover:text-[#1d1d1f] transition-colors py-1"
          >
            ← Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col rounded-3xl bg-white p-6 sm:p-10 border border-black/[0.06] shadow-xs"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">
            Request a quote
          </h2>
          <p className="mt-0.5 text-xs text-[#86868b]">
            Submit to save your enquiry with the quote desk and prepare a WhatsApp message.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#68756c]">
          <span className="size-2 rounded-full bg-[#527b60] shadow-[0_0_0_3px_rgba(82,123,96,0.10)]" />
          Live desk
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {/* Contact details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="quote-name" className="text-xs font-medium text-[#1d1d1f]">
              Your name *
            </Label>
            <Input
              id="quote-name"
              name="name"
              required
              autoComplete="name"
              placeholder="e.g. Tendai Moyo"
              className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="quote-company" className="text-xs font-medium text-[#1d1d1f]">
              Company (if applicable)
            </Label>
            <Input
              id="quote-company"
              name="company"
              autoComplete="organization"
              placeholder="Company or organization"
              className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="quote-phone" className="text-xs font-medium text-[#1d1d1f]">
              WhatsApp Phone *
            </Label>
            <Input
              id="quote-phone"
              name="phone"
              type="tel"
              required
              placeholder="+263 7..."
              className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-medium text-[#1d1d1f]">Buy or hire *</Label>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-black/[0.04]">
            {intents.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={selectedIntent === item}
                onClick={() => setSelectedIntent(item)}
                className={`h-8 rounded-full text-xs font-medium transition-all ${
                  selectedIntent === item
                    ? "bg-white text-[#1d1d1f] shadow-2xs font-semibold"
                    : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-machine" className="text-xs font-medium text-[#1d1d1f]">
            Machine or product required *
          </Label>
          <Input
            id="quote-machine"
            name="machine"
            required
            placeholder="e.g. excavator, jaw crusher, steel product, industrial chemical"
            className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-service" className="text-xs font-medium text-[#1d1d1f]">
            Business division (optional)
          </Label>
          <select
            id="quote-service"
            name="service"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-black/[0.08] bg-[#fbfbfd] px-3 text-xs text-[#1d1d1f] focus:border-[#0071e3] focus:outline-hidden"
          >
            <option value="">Select a division...</option>
            {divisions.map((service) => (
              <option key={service.slug} value={service.title}>
                {service.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-capacity" className="text-xs font-medium text-[#1d1d1f]">
            Required capacity or output *
          </Label>
          <Input
            id="quote-capacity"
            name="capacity"
            required
            placeholder="e.g. 5 TPH, 10 m³/hour, 500 kg/day"
            className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-location" className="text-xs font-medium text-[#1d1d1f]">
            Delivery or project location *
          </Label>
          <Input
            id="quote-location"
            name="location"
            required
            placeholder="e.g. Kadoma Claim, Norton Farm, Harare Site"
            className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-date" className="text-xs font-medium text-[#1d1d1f]">
            Expected purchase or hire date
          </Label>
          <Input
            id="quote-date"
            name="expectedDate"
            type="date"
            className="h-10 rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3]"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="quote-message" className="text-xs font-medium text-[#1d1d1f]">
            Additional requirements
          </Label>
          <Textarea
            id="quote-message"
            name="message"
            rows={3}
            placeholder="Share specifications, duration, power, fuel, delivery or documentation needs..."
            className="rounded-xl text-xs bg-[#fbfbfd] border-black/[0.08] focus:border-[#0071e3] resize-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1d1d1f] text-xs font-medium text-white shadow-xs hover:bg-[#333336] transition-colors"
      >
        <span>{isSubmitting ? "Saving your request..." : "Prepare WhatsApp quote request"}</span>
      </button>
      {submissionError && (
        <p role="alert" className="mt-2 text-center text-xs text-red-600">
          {submissionError}
        </p>
      )}

      <p className="mt-2.5 text-center text-[11px] text-[#86868b]">
        Direct response from Harare technical desk during working hours.
      </p>
    </form>
  );
}
