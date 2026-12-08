'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Bot, CheckCircle2, EyeOff, MessageSquare, PhoneCall } from 'lucide-react';

interface SampleComment {
  id: string;
  label: string;
  author: string;
  text: string;
  classification: 'Buyer Intent' | 'Competitor / Spam' | 'Order Confirmation';
  commentAction: string;
  inboxAction: string;
  voiceAction: string;
}

const SAMPLE_COMMENTS: SampleComment[] = [
  {
    id: 'buyer-bn',
    label: 'Buyer Price Query (Bangla)',
    author: 'Nusrat Jahan',
    text: 'Bhaiya ei watch tar price koto? Dhaka er moddhe delivery kobe pabo?',
    classification: 'Buyer Intent',
    commentAction: 'Public reply sent: "Apnar inbox e details pathiye diyechi!"',
    inboxAction:
      'Messenger Inbox opened automatically with product photo, price (৳1,850), and 1-tap confirm button.',
    voiceAction:
      'Queued for AI Voice order verification once shipping address is confirmed.',
  },
  {
    id: 'spam-comp',
    label: 'Competitor Poaching / Spam',
    author: 'CheapDealsBD24',
    text: 'Amader page theke 50% discount e nin!! Link: cheap-deals.example/offer',
    classification: 'Competitor / Spam',
    commentAction:
      'Hidden immediately via Meta Graph API (is_hidden=true) before shoppers see it.',
    inboxAction: 'No inbox message dispatched; sender logged in spam filter.',
    voiceAction: 'Skipped automatically to protect call quota.',
  },
  {
    id: 'order-en',
    label: 'Direct Order + Phone Number',
    author: 'Mahmudul Hasan',
    text: 'I want 2 pieces black size L, call me at 01711-000889 Dhanmondi',
    classification: 'Order Confirmation',
    commentAction:
      'Comment hidden immediately to protect customer phone privacy from competitors.',
    inboxAction:
      'Simulated Messenger confirmation payload prepared alongside sample risk-check rules.',
    voiceAction:
      'Simulated voice-call workflow step queued in this interactive preview.',
  },
];

export default function MetaAutomationSimulator() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_COMMENTS[0].id);
  const active =
    SAMPLE_COMMENTS.find((c) => c.id === selectedId) ?? SAMPLE_COMMENTS[0];

  return (
    <div className="uwb-surface rounded-2xl overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-slate-400/15 light:border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38bdf8] light:text-[#0B56B3]">
            Interactive Workflow Preview
          </p>
          <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#031831] tracking-tight">
            Interactive simulation of comment-to-inbox workflow rules.
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Simulate Facebook comment scenarios"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-950/75 border border-slate-400/15 light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit shrink-0"
        >
          {SAMPLE_COMMENTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              role="tab"
              aria-selected={selectedId === sample.id}
              onClick={() => setSelectedId(sample.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedId === sample.id
                  ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#031831] light:border-transparent light:shadow-sm'
                  : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#031831]'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={active.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Incoming Comment */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-medium text-[#94a3b8] light:text-slate-500">
            Incoming Facebook Ad Comment · {active.author}
          </div>
          <blockquote className="uwb-surface-inset light:!bg-[#F6F9FC] p-5 rounded-xl text-sm text-[#f8fafc] light:text-[#031831] leading-relaxed">
            “{active.text}”
          </blockquote>
          <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-600">
            <Bot className="w-4 h-4 text-[#38bdf8] light:text-[#0B56B3]" />
            <span>
              AI Classification:{' '}
              <strong className="text-[#f8fafc] light:text-[#031831]">{active.classification}</strong>
            </span>
          </div>
        </div>

        {/* Automated Actions */}
        <div className="lg:col-span-7 divide-y divide-slate-400/15 border-t lg:border-t-0 lg:border-l border-slate-400/15 light:divide-slate-200 light:border-slate-200 lg:pl-8">
          <div className="py-4 first:pt-0 flex items-start gap-3">
            <EyeOff className="w-4 h-4 text-[#38bdf8] light:text-[#0B56B3] shrink-0 mt-1" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#f8fafc] light:text-[#031831]">
                01. Comment Shield & Privacy Rule
              </p>
              <p className="text-sm text-[#94a3b8] light:text-slate-600">{active.commentAction}</p>
            </div>
          </div>

          <div className="py-4 flex items-start gap-3">
            <MessageSquare className="w-4 h-4 text-[#38bdf8] light:text-[#0099F7] shrink-0 mt-1" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#f8fafc] light:text-[#031831]">
                02. Messenger Inbox & Product Confirmation
              </p>
              <p className="text-sm text-[#94a3b8] light:text-slate-600">{active.inboxAction}</p>
            </div>
          </div>

          <div className="py-4 last:pb-0 flex items-start gap-3">
            <PhoneCall className="w-4 h-4 text-[#38bdf8] light:text-[#031831] shrink-0 mt-1" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#f8fafc] light:text-[#031831]">
                03. AI Voice & Text-to-Call Dispatch
              </p>
              <p className="text-sm text-[#94a3b8] light:text-slate-600">{active.voiceAction}</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="px-6 sm:px-8 py-4 bg-slate-950/60 border-t border-slate-400/15 light:bg-[#F6F9FC] light:border-slate-200 flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-600">
        <CheckCircle2 className="w-4 h-4 text-[#34d399] light:text-[#0B56B3] shrink-0" />
        <span>
          Interactive client-side simulation showing planned Meta Graph API
          webhook rules — no live Meta or paid AI API is connected here.
        </span>
      </div>
    </div>
  );
}
