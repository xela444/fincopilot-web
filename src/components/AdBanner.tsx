"use client";

import { Megaphone, ExternalLink } from "lucide-react";

interface AdBannerProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export function AdBanner({
  title = "Spazio Sponsorizzato / Partner FinCopilot AI",
  description = "Slot pubblicitario pronto per affiliazioni fintech, newsletter, broker o codici Google AdSense.",
  ctaLabel = "Scopri di più",
  ctaUrl = "#sponsor",
}: AdBannerProps) {
  return (
    <aside
      aria-label="Pubblicità"
      className="bg-slate-900/80 border border-dashed border-slate-700 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300 bg-amber-950/60 border border-amber-800/60 px-2.5 py-0.5 rounded-full">
          <Megaphone className="w-3 h-3" />
          Pubblicità / Sponsor
        </div>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
        <p className="text-xs text-slate-400">{description}</p>
      </div>

      <a
        href={ctaUrl}
        target={ctaUrl.startsWith("http") ? "_blank" : undefined}
        rel={ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
        className="inline-flex items-center justify-center gap-1.5 shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium px-4 py-2.5 rounded-lg border border-slate-700 transition"
      >
        {ctaLabel}
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </aside>
  );
}