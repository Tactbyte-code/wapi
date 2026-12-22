import { ChannelConnectionGuideProps } from "@/src/types/channel";
import { Info, Lightbulb, KeyRound, ShieldCheck, CheckCircle2, Layers, ExternalLink } from "lucide-react";

export const ChannelConnectionGuide = ({
  info,
}: ChannelConnectionGuideProps) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Brand Card with subtle gradient */}
      <div
        className={`sm:p-6 p-4 rounded-xl bg-gradient-to-br ${info.gradientClass} border border-slate-200/60 dark:border-white/5 shadow-sm`}
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white dark:bg-(--dark-body) rounded-xl shadow-sm border border-slate-100 dark:border-(--card-border-color)">
            {info.icon}
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {info.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              {info.subtitle}
            </p>
          </div>
        </div>

        {/* Requirements */}
        <div className="mt-5 pt-4 border-t border-slate-200/40 dark:border-(--card-border-color)">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" /> Prerequisites
          </h5>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {info.requirements.map((req, index) => (
              <li key={index} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Required Permissions Section (Meta 2025/2026) */}
      {info.permissions && info.permissions.length > 0 && (
        <div className="sm:p-6 p-4 rounded-xl bg-white dark:bg-(--card-color) border border-slate-200/60 dark:border-(--card-border-color) shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary" />
              <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Required Meta Permissions (Checklist)
              </h5>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              Updated for Meta 2025/2026
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            When generating your Access Token in Meta Business Suite or Graph API Explorer, ensure these permissions are checked:
          </p>

          {info.useCases && info.useCases.length > 0 && (
            <div className="p-3 bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 rounded-lg">
              <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5 mb-1.5">
                <Layers className="w-3.5 h-3.5" /> Meta App Use Cases to Add:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {info.useCases.map((uc, i) => (
                  <span key={i} className="text-xs font-semibold bg-white dark:bg-blue-900/50 text-blue-700 dark:text-blue-200 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800">
                    {uc}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {info.permissions.map((perm, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-(--card-border-color) flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="text-xs font-bold font-mono text-primary bg-primary/10 dark:bg-primary/20 px-2 py-0.5 rounded">
                      {perm.name}
                    </code>
                    {perm.alternativeName && (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                        (or <code className="text-slate-600 dark:text-slate-300 font-bold">{perm.alternativeName}</code>)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {perm.desc}
                  </p>
                </div>
                {perm.isRecommended && (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 self-start sm:self-center">
                    ✓ Required
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step-by-Step Token Generation Guide */}
      {info.tokenGuide && info.tokenGuide.length > 0 && (
        <div className="sm:p-6 p-4 rounded-xl bg-white dark:bg-(--card-color) border border-slate-200/60 dark:border-(--card-border-color) shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              How to Generate Permanent Token
            </h5>
          </div>

          <div className="space-y-4">
            {info.tokenGuide.map((guide, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h6 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {guide.title}
                  </h6>
                  {guide.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      guide.badge === "Permanent" 
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : guide.badge === "Important"
                        ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}>
                      {guide.badge}
                    </span>
                  )}
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {guide.steps.map((st, sidx) => (
                    <li key={sidx} className="pl-1">
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Steps List (Vertical Timeline Style) */}
      <div className="sm:p-6 p-4 rounded-xl bg-white dark:bg-(--card-color) border border-slate-200/60 dark:border-(--card-border-color) shadow-sm">
        <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-6">
          Connection Overview
        </h5>
        <div className="relative pl-6 rtl:pl-0 rtl:pr-6 border-l-2 rtl:border-l-0 rtl:border-r-2 border-slate-100 dark:border-(--card-border-color) space-y-6">
          {info.steps.map((step, idx) => (
            <div key={idx} className="relative group">
              <div className="absolute -left-10 rtl:left-auto rtl:-right-10 top-0.5 w-9 h-9 rounded-full bg-slate-50 dark:bg-(--dark-body) border border-slate-200 dark:border-(--card-border-color) flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:border-primary group-hover:text-primary transition-all shadow-sm">
                {step.icon}
              </div>
              <div className="pl-2">
                <span className="text-xs font-bold text-primary bg-primary/10 dark:bg-primary/20 px-2 py-0.5 rounded-full">
                  Step {idx + 1}
                </span>
                <h6 className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1.5">
                  {step.title}
                </h6>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1 break-all whitespace-normal">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="sm:p-6 p-4 rounded-xl bg-white dark:bg-(--card-color) border border-slate-200/60 dark:border-(--card-border-color) shadow-sm">
        <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4">
          What's Unlocked?
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {info.features.map((feat, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-slate-50 dark:bg-white/2 border border-slate-100 dark:border-(--card-border-color) space-y-2 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="p-2 bg-white dark:bg-(--dark-body) w-fit rounded-lg shadow-sm border border-slate-100 dark:border-(--card-border-color)">
                {feat.icon}
              </div>
              <h6 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {feat.title}
              </h6>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tip Box */}
      <div className="sm:p-5 p-4 rounded-xl bg-amber-500/8 dark:bg-amber-500/4 border border-amber-500/20 text-amber-800 dark:text-amber-300/80 flex gap-3.5">
        <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h6 className="text-sm font-bold">Configuration Tip</h6>
          <p className="text-xs leading-relaxed">{info.proTip}</p>
        </div>
      </div>
    </div>
  );
};
export default ChannelConnectionGuide;