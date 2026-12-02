import { Plus, Trash2 } from "lucide-react";
import type { SiteCopyContent } from "@/lib/cms-store";

type Props = {
  copy: SiteCopyContent;
  category: string;
  searchActive: boolean;
  onChange: (copy: SiteCopyContent) => void;
};

function ContentField({
  label,
  value,
  onChange,
  rows = 1,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-[11px] font-medium text-[#6E6E73]">{label}</span>
      {rows > 1 ? (
        <textarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-black/[0.08] bg-white p-3 text-xs leading-relaxed text-[#1D1D1F] focus:border-[#0071e3] focus:outline-hidden"
        />
      ) : (
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-xl border border-black/[0.08] bg-white px-3 text-xs text-[#1D1D1F] focus:border-[#0071e3] focus:outline-hidden"
        />
      )}
    </label>
  );
}

function linesToText(values: string[]) {
  return values.join("\n");
}

function textToLines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function textToParagraphs(value: string) {
  return value.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
}

export function SiteContentManager({ copy, category, searchActive, onChange }: Props) {
  const showDivisions = category === "divisions" || category === "all" || searchActive;
  const showHire = category === "hire" || category === "all" || searchActive;
  const showKnowledge = category === "knowledge" || category === "all" || searchActive;

  function updateDivision(index: number, patch: Partial<SiteCopyContent["divisions"][number]>) {
    onChange({
      ...copy,
      divisions: copy.divisions.map((division, currentIndex) =>
        currentIndex === index ? { ...division, ...patch } : division,
      ),
    });
  }

  function updateGuide(index: number, patch: Partial<SiteCopyContent["knowledgeGuides"][number]>) {
    onChange({
      ...copy,
      knowledgeGuides: copy.knowledgeGuides.map((guide, currentIndex) =>
        currentIndex === index ? { ...guide, ...patch } : guide,
      ),
    });
  }

  return (
    <>
      {showDivisions ? (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-xs sm:p-7">
          <div className="mb-5 border-b border-black/[0.05] pb-4">
            <h3 className="text-base font-semibold text-[#1D1D1F]">Business division pages</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Edit all six public division pages, including Chemicals & Industrial Inputs. Route slugs stay fixed so existing page links continue to work.
            </p>
          </div>
          <div className="space-y-3">
            {copy.divisions.map((division, index) => (
              <details key={division.slug} className="rounded-2xl border border-black/[0.06] bg-[#F9F9FA] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-[#1D1D1F]">
                  {division.title} <span className="ml-1 text-xs font-normal text-[#86868B]">/{division.slug}</span>
                </summary>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <ContentField label="Division title" value={division.title} onChange={(title) => updateDivision(index, { title })} />
                  <ContentField label="Navigation label" value={division.navLabel} onChange={(navLabel) => updateDivision(index, { navLabel })} />
                  <ContentField label="Eyebrow" value={division.eyebrow} onChange={(eyebrow) => updateDivision(index, { eyebrow })} />
                  <ContentField label="Headline" value={division.headline} onChange={(headline) => updateDivision(index, { headline })} />
                  <ContentField label="Page summary" rows={3} value={division.summary} onChange={(summary) => updateDivision(index, { summary })} />
                  <ContentField label="Image path or URL" value={division.image} onChange={(image) => updateDivision(index, { image })} />
                  <ContentField label="Image description" value={division.imageAlt} onChange={(imageAlt) => updateDivision(index, { imageAlt })} />
                  <ContentField label="SEO title" value={division.seoTitle} onChange={(seoTitle) => updateDivision(index, { seoTitle })} />
                  <ContentField label="SEO description" rows={2} value={division.seoDescription} onChange={(seoDescription) => updateDivision(index, { seoDescription })} />
                  <ContentField
                    label="Products and services (one per line)"
                    rows={5}
                    value={linesToText(division.equipment)}
                    onChange={(value) => updateDivision(index, { equipment: textToLines(value) })}
                  />
                  <ContentField
                    label="Division highlights (one per line)"
                    rows={5}
                    value={linesToText(division.bullets)}
                    onChange={(value) => updateDivision(index, { bullets: textToLines(value) })}
                  />
                  <ContentField
                    label="Search keywords (one per line)"
                    rows={3}
                    value={linesToText(division.keywords)}
                    onChange={(value) => updateDivision(index, { keywords: textToLines(value) })}
                  />
                </div>
                <div className="mt-4 border-t border-black/[0.06] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-xs font-semibold text-[#1D1D1F]">Frequently asked questions</h4>
                    <button
                      type="button"
                      onClick={() => updateDivision(index, { faqs: [...division.faqs, { q: "", a: "" }] })}
                      className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1D1D1F]"
                    >
                      <Plus className="size-3" /> Add FAQ
                    </button>
                  </div>
                  <div className="space-y-3">
                    {division.faqs.map((faq, faqIndex) => (
                      <div key={`${division.slug}-faq-${faqIndex}`} className="grid gap-3 rounded-xl border border-black/[0.05] bg-white p-3 md:grid-cols-2">
                        <ContentField
                          label="Question"
                          value={faq.q}
                          onChange={(q) => updateDivision(index, {
                            faqs: division.faqs.map((item, currentFaqIndex) => currentFaqIndex === faqIndex ? { ...item, q } : item),
                          })}
                        />
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <ContentField
                              label="Answer"
                              rows={2}
                              value={faq.a}
                              onChange={(a) => updateDivision(index, {
                                faqs: division.faqs.map((item, currentFaqIndex) => currentFaqIndex === faqIndex ? { ...item, a } : item),
                              })}
                            />
                          </div>
                          <button
                            type="button"
                            aria-label="Remove FAQ"
                            onClick={() => updateDivision(index, { faqs: division.faqs.filter((_, currentFaqIndex) => currentFaqIndex !== faqIndex) })}
                            className="mb-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-black/[0.08] text-[#86868B] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {showHire ? (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-xs sm:p-7">
          <div className="mb-5 border-b border-black/[0.05] pb-4">
            <h3 className="text-base font-semibold text-[#1D1D1F]">Machinery hire rates and booking terms</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Set separate wet- and dry-hire rates for each period. Defaults are “Quote on request” because no confirmed prices were supplied.
            </p>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[1500px]">
              <div className="grid grid-cols-11 gap-2 px-2 pb-2 text-[10px] font-semibold uppercase tracking-wide text-[#86868B]">
                <span>Machine</span><span>Capacity/output</span><span>Wet hire</span><span>Dry hire</span>
                <span>Daily wet</span><span>Daily dry</span><span>Weekly wet</span><span>Weekly dry</span>
                <span>Monthly wet</span><span>Monthly dry</span><span>Remove</span>
              </div>
              <div className="space-y-2">
                {copy.hireRates.map((rate, index) => (
                  <div key={`${index}-${rate.machine}`} className="grid grid-cols-11 items-center gap-2 rounded-xl bg-[#F9F9FA] p-2">
                    {([
                      "machine",
                      "output",
                      "wet",
                      "dry",
                      "dailyWetRate",
                      "dailyDryRate",
                      "weeklyWetRate",
                      "weeklyDryRate",
                      "monthlyWetRate",
                      "monthlyDryRate",
                    ] as const).map((field) => (
                      <input
                        key={field}
                        aria-label={field}
                        type="text"
                        value={rate[field]}
                        onChange={(event) => onChange({
                          ...copy,
                          hireRates: copy.hireRates.map((item, currentIndex) =>
                            currentIndex === index ? { ...item, [field]: event.target.value } : item,
                          ),
                        })}
                        className="h-9 min-w-0 rounded-lg border border-black/[0.08] bg-white px-2 text-[11px] text-[#1D1D1F]"
                      />
                    ))}
                    <button
                      type="button"
                      aria-label={`Remove ${rate.machine || "hire rate"}`}
                      onClick={() => onChange({ ...copy, hireRates: copy.hireRates.filter((_, currentIndex) => currentIndex !== index) })}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-[#86868B] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange({
              ...copy,
              hireRates: [...copy.hireRates, {
                machine: "",
                output: "",
                wet: "",
                dry: "",
                dailyWetRate: "Quote on request",
                dailyDryRate: "Quote on request",
                weeklyWetRate: "Quote on request",
                weeklyDryRate: "Quote on request",
                monthlyWetRate: "Quote on request",
                monthlyDryRate: "Quote on request",
              }],
            })}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
          >
            <Plus className="size-3.5" /> Add hire machine
          </button>

          <div className="mt-6 border-t border-black/[0.05] pt-5">
            <h4 className="mb-3 text-sm font-semibold text-[#1D1D1F]">Booking and hire conditions</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <ContentField label="Wet hire versus dry hire" rows={3} value={copy.hireTerms.wetDry} onChange={(wetDry) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, wetDry } })} />
              <ContentField label="Minimum hire period" rows={3} value={copy.hireTerms.minimumPeriod} onChange={(minimumPeriod) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, minimumPeriod } })} />
              <ContentField label="Operator availability" rows={3} value={copy.hireTerms.operatorAvailability} onChange={(operatorAvailability) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, operatorAvailability } })} />
              <ContentField label="Fuel arrangements" rows={3} value={copy.hireTerms.fuelArrangements} onChange={(fuelArrangements) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, fuelArrangements } })} />
              <ContentField label="Transport and mobilisation costs" rows={3} value={copy.hireTerms.transportMobilisation} onChange={(transportMobilisation) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, transportMobilisation } })} />
              <ContentField label="Booking availability" rows={3} value={copy.hireTerms.bookingAvailability} onChange={(bookingAvailability) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, bookingAvailability } })} />
              <ContentField label="Deposit and cancellation terms" rows={3} value={copy.hireTerms.depositCancellation} onChange={(depositCancellation) => onChange({ ...copy, hireTerms: { ...copy.hireTerms, depositCancellation } })} />
            </div>
          </div>
        </section>
      ) : null}

      {showKnowledge ? (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-xs sm:p-7">
          <div className="mb-5 border-b border-black/[0.05] pb-4">
            <h3 className="text-base font-semibold text-[#1D1D1F]">Knowledge Centre and buying guides</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Edit the public Knowledge Centre and add information to its published guides. Existing guide URLs stay fixed for reliable direct links.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <ContentField label="Section eyebrow" value={copy.knowledgeCentre.eyebrow} onChange={(eyebrow) => onChange({ ...copy, knowledgeCentre: { ...copy.knowledgeCentre, eyebrow } })} />
            <ContentField label="Section headline" value={copy.knowledgeCentre.headline} onChange={(headline) => onChange({ ...copy, knowledgeCentre: { ...copy.knowledgeCentre, headline } })} />
            <ContentField label="Introduction" rows={3} value={copy.knowledgeCentre.introduction} onChange={(introduction) => onChange({ ...copy, knowledgeCentre: { ...copy.knowledgeCentre, introduction } })} />
            <ContentField label="Additional information shown below the guide list" rows={3} value={copy.knowledgeCentre.additionalInformation} onChange={(additionalInformation) => onChange({ ...copy, knowledgeCentre: { ...copy.knowledgeCentre, additionalInformation } })} />
          </div>

          <div className="mt-5 space-y-3">
            {copy.knowledgeGuides.map((guide, index) => (
              <details key={guide.slug} className="rounded-2xl border border-black/[0.06] bg-[#F9F9FA] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-[#1D1D1F]">
                  {guide.title} <span className="ml-1 text-xs font-normal text-[#86868B]">/{guide.slug}</span>
                </summary>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <ContentField label="Guide title" value={guide.title} onChange={(title) => updateGuide(index, { title })} />
                  <ContentField label="Category" value={guide.category} onChange={(category) => updateGuide(index, { category })} />
                  <ContentField label="Summary shown in the guide list" rows={3} value={guide.description} onChange={(description) => updateGuide(index, { description })} />
                  <ContentField label="Introductory kicker" rows={3} value={guide.kicker} onChange={(kicker) => updateGuide(index, { kicker })} />
                  <ContentField label="SEO title" value={guide.seoTitle} onChange={(seoTitle) => updateGuide(index, { seoTitle })} />
                  <ContentField label="Date or update label" value={guide.date} onChange={(date) => updateGuide(index, { date })} />
                  <ContentField label="Reading time" value={guide.read} onChange={(read) => updateGuide(index, { read })} />
                  <ContentField label="Image path or URL" value={guide.image} onChange={(image) => updateGuide(index, { image })} />
                  <ContentField label="Image description" value={guide.imageAlt} onChange={(imageAlt) => updateGuide(index, { imageAlt })} />
                </div>
                <div className="mt-5 border-t border-black/[0.06] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-xs font-semibold text-[#1D1D1F]">Guide sections</h4>
                    <button
                      type="button"
                      onClick={() => updateGuide(index, { body: [...guide.body, { heading: "", paragraphs: [""] }] })}
                      className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1D1D1F]"
                    >
                      <Plus className="size-3" /> Add information section
                    </button>
                  </div>
                  <div className="space-y-3">
                    {guide.body.map((block, blockIndex) => (
                      <div key={`${guide.slug}-section-${blockIndex}`} className="rounded-xl border border-black/[0.05] bg-white p-3">
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <ContentField
                              label="Section heading (optional)"
                              value={block.heading || ""}
                              onChange={(heading) => updateGuide(index, {
                                body: guide.body.map((item, currentBlockIndex) => currentBlockIndex === blockIndex ? { ...item, heading } : item),
                              })}
                            />
                          </div>
                          <button
                            type="button"
                            aria-label="Remove guide section"
                            onClick={() => updateGuide(index, { body: guide.body.filter((_, currentBlockIndex) => currentBlockIndex !== blockIndex) })}
                            className="mb-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-black/[0.08] text-[#86868B] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="mt-3">
                          <ContentField
                            label="Paragraphs (separate paragraphs with a blank line)"
                            rows={5}
                            value={block.paragraphs.join("\n\n")}
                            onChange={(value) => updateGuide(index, {
                              body: guide.body.map((item, currentBlockIndex) => currentBlockIndex === blockIndex ? { ...item, paragraphs: textToParagraphs(value) } : item),
                            })}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
