"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  TrendingUp,
  Calendar,
  Layers,
  Activity,
  RefreshCw,
  Code2,
} from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
interface MetricItem {
  symbol?: string;
  name?: string;
  price?: number | string;
  change_pct?: number | string;
  source?: string;
  [key: string]: unknown;
}

interface CalendarEventItem {
  event?: string;
  impact?: string;
  date?: string;
  time?: string;
  [key: string]: unknown;
}

interface MarketSnapshot {
  id: string;
  report_date: string;
  market_metrics: Record<string, MetricItem> | MetricItem[] | null;
  economic_calendar: CalendarEventItem[] | Record<string, unknown> | null;
}

interface DailyScenario {
  id: string;
  report_date?: string;
  created_at?: string;
  title?: string;
  name?: string;
  scenario_name?: string;
  probability?: string | number;
  bias?: string;
  summary?: string;
  description?: string;
  thesis?: string;
  rationale?: string;
  action_plan?: string;
  [key: string]: unknown;
}

function getScenarioTitle(item: DailyScenario, index: number): string {
  const candidate = item.title || item.name || item.scenario_name;
  if (typeof candidate === "string" && candidate.trim()) return candidate;
  return `Scenario #${index + 1}`;
}

function getScenarioDescription(item: DailyScenario): string | null {
  const candidate =
    item.summary || item.description || item.thesis || item.rationale;
  if (typeof candidate === "string" && candidate.trim()) return candidate;
  return null;
}

export default function HomePage() {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [scenarios, setScenarios] = useState<DailyScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  async function loadData() {
    setLoading(true);
    setErrorMsg(null);

    const { data: snapData, error: snapError } = await supabase
      .from("daily_market_snapshots")
      .select("*")
      .order("report_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: scenData, error: scenError } = await supabase
      .from("daily_scenarios")
      .select("*")
      .limit(10);

    if (snapError || scenError) {
      setErrorMsg(
        snapError?.message ||
          scenError?.message ||
          "Errore nel caricamento dati da Supabase."
      );
    } else {
      setSnapshot(snapData);
      setScenarios(scenData ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const metricEntries: [string, MetricItem][] = Array.isArray(
    snapshot?.market_metrics
  )
    ? snapshot.market_metrics.map((m, i) => {
        const record = m as Record<string, unknown>;
        const label =
          typeof record?.symbol === "string" && record.symbol.trim()
            ? record.symbol
            : typeof record?.name === "string" && record.name.trim()
            ? record.name
            : `asset_${i + 1}`;
        return [label, m];
      })
    : snapshot?.market_metrics && typeof snapshot.market_metrics === "object"
    ? Object.entries(snapshot.market_metrics)
    : [];

  const calendarEvents: CalendarEventItem[] = Array.isArray(
    snapshot?.economic_calendar
  )
    ? snapshot.economic_calendar
    : [];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full mb-2">
              <Activity className="w-3.5 h-3.5" />
              FinCopilot AI • Market Intelligence
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Daily Market &amp; Scenario Planning
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {snapshot?.report_date
                ? `Ultimo report: ${snapshot.report_date}`
                : "In attesa del primo snapshot"}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start">
            <button
              onClick={() => setShowRawJson((prev) => !prev)}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-sm font-medium px-3.5 py-2.5 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              {showRawJson ? "Vista Card" : "JSON Raw"}
            </button>

            <button
              onClick={loadData}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium px-4 py-2.5 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Aggiorna
            </button>
          </div>
        </header>

        {errorMsg && (
          <div className="bg-red-950/60 border border-red-800 text-red-200 p-4 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <TrendingUp className="w-5 h-5" />
              <h2>Market Metrics</h2>
            </div>

            {showRawJson ? (
              <pre className="text-xs bg-slate-950/90 border border-slate-800/80 p-4 rounded-xl overflow-auto max-h-80 text-slate-300">
                {snapshot?.market_metrics
                  ? JSON.stringify(snapshot.market_metrics, null, 2)
                  : "Nessuna metrica disponibile"}
              </pre>
            ) : metricEntries.length === 0 ? (
              <p className="text-sm text-slate-400">
                {loading
                  ? "Caricamento metriche..."
                  : "Nessuna metrica disponibile"}
              </p>
            ) : (
              <div className="space-y-3">
                {metricEntries.map(([key, item]) => {
                  const pctNum = Number(item?.change_pct);
                  const hasPct =
                    !Number.isNaN(pctNum) && item?.change_pct !== undefined;
                  const pctColor = !hasPct
                    ? "text-slate-400 bg-slate-800/70 border-slate-700"
                    : pctNum > 0
                    ? "text-emerald-300 bg-emerald-950/70 border-emerald-800/70"
                    : pctNum < 0
                    ? "text-rose-300 bg-rose-950/70 border-rose-800/70"
                    : "text-slate-300 bg-slate-800/70 border-slate-700";

                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4 bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-100">
                          {item?.symbol ? String(item.symbol) : key}
                        </div>
                        <div className="text-xs text-slate-400">
                          {key}
                          {item?.source ? ` • ${String(item.source)}` : ""}
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        {item?.price !== undefined && (
                          <div className="text-sm font-mono font-semibold text-slate-100">
                            {String(item.price)}
                          </div>
                        )}
                        {hasPct && (
                          <span
                            className={`inline-block text-xs font-mono px-2 py-0.5 rounded-md border ${pctColor}`}
                          >
                            {pctNum > 0 ? `+${pctNum}%` : `${pctNum}%`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sky-400 font-semibold">
              <Calendar className="w-5 h-5" />
              <h2>Economic Calendar</h2>
            </div>

            {showRawJson ? (
              <pre className="text-xs bg-slate-950/90 border border-slate-800/80 p-4 rounded-xl overflow-auto max-h-80 text-slate-300">
                {snapshot?.economic_calendar
                  ? JSON.stringify(snapshot.economic_calendar, null, 2)
                  : "Nessun evento in calendario"}
              </pre>
            ) : calendarEvents.length > 0 ? (
              <div className="space-y-3">
                {calendarEvents.map((ev, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-3"
                  >
                    <p className="text-sm text-slate-200 leading-snug">
                      {ev.event ? String(ev.event) : JSON.stringify(ev)}
                    </p>
                    {ev.impact && (
                      <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-sky-950/80 text-sky-300 border border-sky-800/70">
                        {String(ev.impact)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : snapshot?.economic_calendar ? (
              <pre className="text-xs bg-slate-950/90 border border-slate-800/80 p-4 rounded-xl overflow-auto max-h-80 text-slate-300">
                {JSON.stringify(snapshot.economic_calendar, null, 2)}
              </pre>
            ) : (
              <p className="text-sm text-slate-400">
                {loading
                  ? "Caricamento calendario..."
                  : "Nessun evento in calendario"}
              </p>
            )}
          </div>
        </section>

        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-semibold">
            <Layers className="w-5 h-5" />
            <h2>Scenari Giornalieri ({scenarios.length})</h2>
          </div>

          {scenarios.length === 0 ? (
            <p className="text-sm text-slate-400">
              {loading
                ? "Caricamento scenari..."
                : "Nessuno scenario trovato in daily_scenarios."}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scenarios.map((item, index) => {
                const desc = getScenarioDescription(item);

                return (
                  <div
                    key={item.id}
                    className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-100">
                          {getScenarioTitle(item, index)}
                        </h3>
                        {item.probability !== undefined && (
                          <span className="shrink-0 text-xs font-mono bg-amber-950/70 text-amber-300 border border-amber-800/70 px-2 py-0.5 rounded-md">
                            {String(item.probability)}
                          </span>
                        )}
                      </div>

                      {item.bias && (
                        <div className="text-xs text-amber-300/90 font-medium">
                          Bias: {String(item.bias)}
                        </div>
                      )}

                      {desc ? (
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {desc}
                        </p>
                      ) : (
                        <pre className="text-xs text-slate-300 overflow-auto max-h-60 whitespace-pre-wrap">
                          {JSON.stringify(item, null, 2)}
                        </pre>
                      )}
                    </div>

                    {item.action_plan && (
                      <div className="text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
                        <span className="font-semibold text-slate-300">
                          Piano:{" "}
                        </span>
                        {String(item.action_plan)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
       <AdBanner/>
      </div>
    </main>
  );
}