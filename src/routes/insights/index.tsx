import { createFileRoute, Link } from "@tanstack/react-router";
import { MediaImage } from "@/components/media-image";
import { ArrowRight } from "lucide-react";
import { useSiteCopy } from "@/lib/cms-store";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: [
      { title: "Knowledge Centre & Machinery Buying Guides | Omnicore Solutions Zimbabwe" },
      {
        name: "description",
        content:
          "Machinery buying guides and practical field notes for comparing plant, planning hire, sizing equipment and evaluating mining and farming investments in Zimbabwe.",
      },
    ],
  }),
  component: InsightsIndex,
});

function InsightsIndex() {
  const copy = useSiteCopy();

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-wider text-[#86868b] uppercase">
          {copy.knowledgeCentre.eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1d1d1f] sm:text-5xl">
          {copy.knowledgeCentre.headline}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#6e6e73]">
          {copy.knowledgeCentre.introduction}
        </p>
      </div>

      {/* Insights Grid */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {copy.knowledgeGuides.map((post) => (
          <Link
            key={post.slug}
            to="/insights/$slug"
            params={{ slug: post.slug }}
            className="group flex flex-col overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-xs transition-all duration-300 hover:border-black/[0.12] hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
          >
            <div className="relative aspect-16/10 overflow-hidden bg-[#f5f5f7]">
              <MediaImage
                src={post.image}
                alt={post.imageAlt}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute top-4 left-4">
                <span className="inline-block rounded-full bg-white/85 backdrop-blur-md px-3 py-1 text-xs font-medium text-[#1d1d1f] border border-black/[0.06]">
                  {post.category}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs text-[#86868b]">
                <span>{post.read}</span>
                <span>·</span>
                <span>{post.date}</span>
              </div>

              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#1d1d1f] group-hover:text-[#0071e3] transition-colors">
                {post.title}
              </h2>

              <p className="mt-2 flex-1 text-xs sm:text-sm leading-relaxed text-[#6e6e73]">
                {post.description}
              </p>

              <div className="mt-6 pt-4 border-t border-black/[0.04] flex items-center text-xs font-medium text-[#1d1d1f] group-hover:text-[#0071e3]">
                <span>Read buying guide</span>
                <ArrowRight className="size-3.5 ml-1 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {copy.knowledgeCentre.additionalInformation ? (
        <section className="mt-8 rounded-3xl border border-black/[0.06] bg-[#f5f5f7] p-6 sm:p-8">
          <p className="whitespace-pre-line text-sm leading-relaxed text-[#48484a]">
            {copy.knowledgeCentre.additionalInformation}
          </p>
        </section>
      ) : null}

      <section className="mt-12 rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#1d1d1f]">
              Need help choosing a machine?
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#6e6e73]">
              Send your application, target output, site location and timing. The Harare desk can help you frame the right questions for a quote.
            </p>
          </div>
          <Link
            to="/quote"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#1d1d1f] px-5 text-xs font-medium text-white hover:bg-[#333336]"
          >
            Tell us what you need
          </Link>
        </div>
      </section>
    </main>
  );
}
