'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Search,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import {
  DEMO_SAMPLE_NUMBERS,
  lookupDemoCourierProfile,
  type CourierRiskReport,
} from '@/lib/courier-risk';

const INITIAL_DEMO_REPORT = lookupDemoCourierProfile(
  DEMO_SAMPLE_NUMBERS[0].phone
);

export default function CourierCheckerTool() {
  const [phone, setPhone] = useState<string>(DEMO_SAMPLE_NUMBERS[0].phone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CourierRiskReport>(INITIAL_DEMO_REPORT);

  async function runCheck(targetPhone: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/courier-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: targetPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load this fictional sample profile.');
        return;
      }
      setReport(data.report);
    } catch {
      setError('Network error while loading the fictional demo report.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runCheck(phone);
  }

  return (
    <div className="space-y-6">
      {/* Mandatory Unmistakable Demo Disclosure Banner */}
      <div
        role="note"
        data-testid="fraud-demo-banner"
        className="rounded-2xl border border-amber-400/30 bg-amber-500/10 backdrop-blur-md px-5 py-4 flex items-start gap-3.5"
      >
        <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold tracking-wide text-amber-200">
            DEMO — FICTIONAL SAMPLE DATA
          </p>
          <p className="text-sm text-amber-100/85 leading-relaxed">
            This interface demonstrates how UWebBox structures cross-courier
            risk reporting. All phone numbers, parcel metrics, and order
            histories shown below are predefined fictional samples. No live
            courier APIs, third-party fraud networks, or real customer records
            are connected or queried.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Demo Controls & Sample Report */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="courier-phone-input"
                className="block text-sm font-medium text-[#f8fafc]"
              >
                Predefined Fictional Sample Number
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="courier-phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Select a fictional sample (e.g. 01711000222)"
                  className="flex-1 h-12 px-4 rounded-xl uwb-input text-sm font-mono tabular-nums"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl uwb-btn-primary text-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Search className="w-4 h-4" />
                  <span>{loading ? 'Loading Sample...' : 'Load Sample Report'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Predefined Sample Switcher */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#94a3b8]">
                Choose a predefined fictional scenario:
              </p>
              <div
                role="group"
                aria-label="Predefined fictional phone numbers"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                {DEMO_SAMPLE_NUMBERS.map((sample) => {
                  const selected = report.normalizedPhone === sample.phone;
                  return (
                    <button
                      key={sample.phone}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setPhone(sample.phone);
                        runCheck(sample.phone);
                      }}
                      className={`text-left px-4 py-3 rounded-xl border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                        selected
                          ? 'border-[#38bdf8]/60 bg-[#38bdf8]/15 text-[#f8fafc] shadow-[0_0_0_1px_rgba(56,189,248,0.2)]'
                          : 'border-slate-400/15 bg-[rgba(15,23,42,0.85)] text-[#cbd5e1] hover:border-slate-400/35 hover:text-[#f8fafc]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="truncate">{sample.label}</span>
                        <span
                          className={`font-mono tabular-nums shrink-0 ${
                            selected ? 'text-[#38bdf8]' : 'text-[#94a3b8]'
                          }`}
                        >
                          {sample.phone}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 truncate ${
                          selected ? 'text-[#cbd5e1]' : 'text-[#94a3b8]'
                        }`}
                      >
                        {sample.scenario}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl border border-red-400/35 bg-red-500/10 text-sm text-[#f87171]"
            >
              {error}
            </div>
          )}

          {/* Sample Report Card */}
          <div
            data-testid="courier-report"
            className="uwb-surface rounded-[20px] overflow-hidden"
          >
            {/* Top Demo Strip inside Report */}
            <div className="px-6 py-3 bg-slate-900/75 border-b border-slate-400/15 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-semibold text-[#38bdf8]">
                {report.demoBanner}
              </span>
              <span className="text-[#94a3b8]">{report.sampleProfileName}</span>
            </div>

            {/* Summary & Risk Indicator */}
            <div className="p-6 border-b border-slate-400/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {report.riskLevel === 'low' && (
                    <CheckCircle2 className="w-5 h-5 text-[#34d399] shrink-0" />
                  )}
                  {report.riskLevel === 'moderate' && (
                    <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
                  )}
                  {report.riskLevel === 'high' && (
                    <ShieldAlert className="w-5 h-5 text-[#f87171] shrink-0" />
                  )}
                  <span
                    className={`text-sm font-semibold ${
                      report.riskLevel === 'low'
                        ? 'text-[#34d399]'
                        : report.riskLevel === 'moderate'
                          ? 'text-amber-300'
                          : 'text-[#f87171]'
                    }`}
                  >
                    {report.riskLabel}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-xs font-mono text-[#94a3b8] tabular-nums">
                    Sample #{report.normalizedPhone}
                  </span>
                </div>
                <p className="text-sm text-[#cbd5e1] leading-relaxed">
                  {report.recommendation}
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <div className="font-mono text-2xl font-bold text-[#f8fafc] tabular-nums">
                  {report.totalOrders > 0 ? `${report.overallSuccessRate}%` : 'N/A'}
                </div>
                <div className="text-xs text-[#94a3b8] font-mono tabular-nums">
                  {report.totalDelivered} delivered / {report.totalReturned} returned
                </div>
              </div>
            </div>

            {/* Sample Courier Activity Table */}
            <div className="overflow-x-auto border-b border-slate-400/15">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-400/15 bg-slate-900/50 text-xs font-medium text-[#94a3b8]">
                    <th className="py-3 px-6">Sample Courier Activity</th>
                    <th className="py-3 px-4 text-right">Parcels</th>
                    <th className="py-3 px-4 text-right">Delivered</th>
                    <th className="py-3 px-4 text-right">Returned</th>
                    <th className="py-3 px-6 text-right">Sample Ratio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400/10 font-mono tabular-nums">
                  {report.couriers.map((row) => (
                    <tr key={row.provider} className="hover:bg-slate-800/35">
                      <td className="py-3 px-6 font-sans font-medium text-[#f8fafc]">
                        {row.provider}
                      </td>
                      <td className="py-3 px-4 text-right text-[#cbd5e1]">
                        {row.totalParcels}
                      </td>
                      <td className="py-3 px-4 text-right text-[#34d399]">
                        {row.delivered}
                      </td>
                      <td className="py-3 px-4 text-right text-[#f87171]">
                        {row.returned}
                      </td>
                      <td className="py-3 px-6 text-right font-semibold text-[#f8fafc]">
                        {row.totalParcels > 0 ? `${row.successRate}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sample Order History Timeline */}
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#f8fafc]">
                  Illustrative Sample Order History
                </h3>
                <span className="text-xs text-[#94a3b8]">Fictional entries</span>
              </div>

              {report.sampleOrderHistory.length === 0 ? (
                <p className="text-sm text-[#94a3b8] py-2">
                  No fictional prior parcels exist for this sample number.
                  First-time buyer verification rules would apply in a future
                  connected deployment.
                </p>
              ) : (
                <ul className="divide-y divide-slate-400/10 border-t border-slate-400/10">
                  {report.sampleOrderHistory.map((item) => (
                    <li
                      key={item.sampleOrderId}
                      className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[#cbd5e1]">
                          <span className="font-mono font-semibold text-[#38bdf8]">
                            {item.sampleOrderId}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span className="font-medium text-[#f8fafc]">{item.courier}</span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span className="text-[#94a3b8]">{item.zoneLabel}</span>
                        </div>
                        <p className="text-[#94a3b8]">{item.note}</p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 shrink-0">
                        <span
                          className={`font-medium ${
                            item.outcome === 'Delivered'
                              ? 'text-[#34d399]'
                              : item.outcome === 'Returned'
                                ? 'text-amber-300'
                                : 'text-[#f87171]'
                          }`}
                        >
                          {item.outcome}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#94a3b8]">
                          <Clock className="w-3 h-3" />
                          <span>{item.periodLabel}</span>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Right: Architecture Boundary & Demo Explanation */}
        <div className="lg:col-span-4 space-y-6">
          <div className="uwb-surface rounded-[20px] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#38bdf8]">
                Future Integration Boundary
              </span>
              <Truck className="w-4 h-4 text-[#38bdf8]" />
            </div>
            <p className="text-sm text-[#cbd5e1] leading-relaxed">
              The demo connects to a clean TypeScript{' '}
              <code className="font-mono text-xs text-[#38bdf8]">
                CourierRiskProvider
              </code>{' '}
              interface. Live courier APIs are intentionally inactive today and
              can be attached later only with authorized merchant credentials.
            </p>
            <ul className="space-y-2.5 pt-3 border-t border-slate-400/15 text-xs text-[#94a3b8]">
              <li className="flex items-center justify-between gap-2">
                <span className="text-[#f8fafc] font-medium">Current Mode</span>
                <span className="font-mono text-amber-300">Demo Only</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-[#f8fafc] font-medium">Live Courier APIs</span>
                <span className="font-mono text-[#94a3b8]">Disabled</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-[#f8fafc] font-medium">Real Customer Data</span>
                <span className="font-mono text-[#94a3b8]">Never Queried</span>
              </li>
            </ul>
          </div>

          <div className="uwb-surface rounded-[20px] p-6 space-y-2.5">
            <p className="text-xs font-semibold text-[#38bdf8]">
              How This Demo Works
            </p>
            <h3 className="font-display text-lg font-semibold text-[#f8fafc] tracking-tight">
              Transparent Order-Risk Preview
            </h3>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              Use the four predefined fictional phone numbers on the left to
              inspect how low-risk, mixed, high-return, and no-history scenarios
              render. Any non-demo phone number is rejected by the server to
              prevent mistaking sample results for real buyer history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
