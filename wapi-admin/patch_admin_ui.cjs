
const fs = require("fs");

// ==========================================
// 1. PATCH subscriptionApi.ts
// ==========================================
const apiPath = "/var/www/wapi-admin/src/redux/api/subscriptionApi.ts";
let apiContent = fs.readFileSync(apiPath, "utf8");

if (!fs.existsSync(apiPath + ".bak_validity")) {
    fs.writeFileSync(apiPath + ".bak_validity", apiContent);
    console.log("Created backup of subscriptionApi.ts");
}

// Update overrideSubscriptionLimits mutation query
const oldOverrideQuery = `    overrideSubscriptionLimits: builder.mutation<{ success: boolean; message: string; data: Subscription }, { userId: string; features: Record<string, unknown>; enabled_features?: Record<string, boolean> }>({
      query: ({ userId, features, enabled_features }) => ({
        url: \`/subscription/\${userId}/override-limits\`,
        method: "PATCH",
        body: { features, enabled_features },
      }),`;

const newOverrideQuery = `    overrideSubscriptionLimits: builder.mutation<{ success: boolean; message: string; data: Subscription }, { userId: string; features: Record<string, unknown>; enabled_features?: Record<string, boolean>; validity_days?: number; expiry_date?: string }>({
      query: ({ userId, ...body }) => ({
        url: \`/subscription/\${userId}/override-limits\`,
        method: "PATCH",
        body,
      }),`;

if (apiContent.includes(oldOverrideQuery)) {
    apiContent = apiContent.replace(oldOverrideQuery, newOverrideQuery);
    console.log("Patched overrideSubscriptionLimits in subscriptionApi.ts");
} else {
    console.log("Warning: oldOverrideQuery not matched in subscriptionApi.ts");
}

// Update assignPlanToUser mutation query
const oldAssignQuery = `    assignPlanToUser: builder.mutation<{ success: boolean; message: string; data: Subscription }, { user_id: string; plan_id: string; amount?: number; duration?: number }>({`;
const newAssignQuery = `    assignPlanToUser: builder.mutation<{ success: boolean; message: string; data: Subscription }, { user_id: string; plan_id: string; amount?: number; duration?: number; validity_days?: number; custom_expiry_date?: string }>({`;

if (apiContent.includes(oldAssignQuery)) {
    apiContent = apiContent.replace(oldAssignQuery, newAssignQuery);
    console.log("Patched assignPlanToUser in subscriptionApi.ts");
} else {
    console.log("Warning: oldAssignQuery not matched in subscriptionApi.ts");
}

fs.writeFileSync(apiPath, apiContent);
console.log("SUCCESS: subscriptionApi.ts updated!");


// ==========================================
// 2. PATCH OverrideLimitsModal.tsx
// ==========================================
const overrideModalPath = "/var/www/wapi-admin/src/components/manage_user/OverrideLimitsModal.tsx";
let overrideContent = fs.readFileSync(overrideModalPath, "utf8");

if (!fs.existsSync(overrideModalPath + ".bak_validity")) {
    fs.writeFileSync(overrideModalPath + ".bak_validity", overrideContent);
    console.log("Created backup of OverrideLimitsModal.tsx");
}

// 2.1 Add icons: Calendar, Clock, Sparkles
if (!overrideContent.includes("Calendar, Clock, Sparkles")) {
    overrideContent = overrideContent.replace(
        'import { Info, Loader2, ShieldAlert } from "lucide-react";',
        'import { Info, Loader2, ShieldAlert, Calendar, Clock, Sparkles } from "lucide-react";'
    );
}

// 2.2 Add validity states
const targetStates = `  const [enabledFeatures, setEnabledFeatures] = useState<
    Record<string, boolean>
  >({});
  const [overrideLimits, { isLoading }] =
    useOverrideSubscriptionLimitsMutation();`;

const replaceStates = `  const [enabledFeatures, setEnabledFeatures] = useState<
    Record<string, boolean>
  >({});
  const [validityMode, setValidityMode] = useState<"keep" | "days" | "date">("keep");
  const [customDays, setCustomDays] = useState<string>("");
  const [customDate, setCustomDate] = useState<string>("");
  const [overrideLimits, { isLoading }] =
    useOverrideSubscriptionLimitsMutation();`;

if (overrideContent.includes(targetStates)) {
    overrideContent = overrideContent.replace(targetStates, replaceStates);
    console.log("Added validity states to OverrideLimitsModal.tsx");
}

// Reset validity state in useEffect
const targetUseEffect = `    } else if (isOpen) {
      setFeatures({});
      setEnabledFeatures({});
    }`;

const replaceUseEffect = `    } else if (isOpen) {
      setFeatures({});
      setEnabledFeatures({});
      setValidityMode("keep");
      setCustomDays("");
      setCustomDate("");
    }`;

if (overrideContent.includes(targetUseEffect)) {
    overrideContent = overrideContent.replace(targetUseEffect, replaceUseEffect);
}

// 2.3 Update handleSave to send validity_days or expiry_date
const targetHandleSave = `      const result = await overrideLimits({
        userId: user._id,
        features: parsed,
        enabled_features: finalEnabledFeatures,
      }).unwrap();`;

const replaceHandleSave = `      const payload: any = {
        userId: user._id,
        features: parsed,
        enabled_features: finalEnabledFeatures,
      };

      if (validityMode === "days" && customDays && parseInt(customDays) > 0) {
        payload.validity_days = parseInt(customDays);
      } else if (validityMode === "date" && customDate) {
        payload.expiry_date = customDate;
      }

      const result = await overrideLimits(payload).unwrap();`;

if (overrideContent.includes(targetHandleSave)) {
    overrideContent = overrideContent.replace(targetHandleSave, replaceHandleSave);
    console.log("Updated handleSave in OverrideLimitsModal.tsx");
}

// 2.4 Add Validity Card UI inside modal
const targetBanner = `          {/* Info banner */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-400">
              {t("subscription_override_info", {
                defaultValue:
                  "These values will override the user's plan limits.",
              })}
            </p>
          </div>`;

const validityCardUI = `          {/* Info banner */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-400">
              {t("subscription_override_info", {
                defaultValue:
                  "These values will override the user's plan limits.",
              })}
            </p>
          </div>

          {/* Subscription Validity / Expiry Override Section */}
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-100 dark:border-emerald-800/30 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Plan Validity & Expiry
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Set custom days validity or extend expiry date
                  </p>
                </div>
              </div>

              {user?.current_subscription?.current_period_end && (
                <div className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500">Current Expiry:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {new Date(user.current_subscription.current_period_end).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    {new Date(user.current_subscription.current_period_end).getTime() < Date.now() ? " (Expired)" : ` (${Math.max(0, Math.ceil((new Date(user.current_subscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}d left)`}
                  </span>
                </div>
              )}
            </div>

            {/* Mode Selector */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setValidityMode("keep")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  validityMode === "keep"
                    ? "bg-slate-800 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                    : "bg-white dark:bg-(--card-color) text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100"
                }`}
              >
                Keep Current Expiry
              </button>
              <button
                type="button"
                onClick={() => setValidityMode("days")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  validityMode === "days"
                    ? "bg-emerald-600 text-white shadow-sm font-semibold"
                    : "bg-white dark:bg-(--card-color) text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Set Validity in Days
              </button>
              <button
                type="button"
                onClick={() => setValidityMode("date")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  validityMode === "date"
                    ? "bg-emerald-600 text-white shadow-sm font-semibold"
                    : "bg-white dark:bg-(--card-color) text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Pick Calendar Date
              </button>
            </div>

            {/* Days Input Mode */}
            {validityMode === "days" && (
              <div className="space-y-3 pt-2 bg-white dark:bg-(--card-color) p-3 rounded-lg border border-slate-200 dark:border-(--card-border-color)">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <Label className="text-xs text-slate-600 dark:text-slate-400 mb-1 block font-medium">
                      Enter validity days (from today):
                    </Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="e.g. 15, 30, 45, 90"
                      value={customDays}
                      onChange={(e) => setCustomDays(e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  {/* Quick presets */}
                  <div className="sm:self-end flex flex-wrap gap-1.5">
                    {[7, 15, 30, 45, 60, 90, 180, 365].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setCustomDays(String(d))}
                        className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                          customDays === String(d)
                            ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-(--card-border-color) hover:border-emerald-500"
                        }`}
                      >
                        +{d}d
                      </button>
                    ))}
                  </div>
                </div>

                {customDays && parseInt(customDays) > 0 && (
                  <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-md border border-emerald-200/50">
                    <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>New Expiry: <strong>{new Date(Date.now() + parseInt(customDays) * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</strong> ({customDays} days from today)</span>
                  </div>
                )}
              </div>
            )}

            {/* Date Picker Mode */}
            {validityMode === "date" && (
              <div className="space-y-3 pt-2 bg-white dark:bg-(--card-color) p-3 rounded-lg border border-slate-200 dark:border-(--card-border-color)">
                <div>
                  <Label className="text-xs text-slate-600 dark:text-slate-400 mb-1 block font-medium">
                    Choose expiration date:
                  </Label>
                  <Input
                    type="date"
                    value={customDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>

                {customDate && (
                  <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-md border border-emerald-200/50">
                    <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>New Expiry: <strong>{new Date(customDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</strong></span>
                  </div>
                )}
              </div>
            )}
          </div>`;

if (overrideContent.includes(targetBanner)) {
    overrideContent = overrideContent.replace(targetBanner, validityCardUI);
    console.log("Added Validity Card UI to OverrideLimitsModal.tsx");
}

fs.writeFileSync(overrideModalPath, overrideContent);
console.log("SUCCESS: OverrideLimitsModal.tsx updated!");


// ==========================================
// 3. PATCH AssignPlanModal.tsx
// ==========================================
const assignModalPath = "/var/www/wapi-admin/src/components/manage_user/AssignPlanModal.tsx";
let assignContent = fs.readFileSync(assignModalPath, "utf8");

if (!fs.existsSync(assignModalPath + ".bak_validity")) {
    fs.writeFileSync(assignModalPath + ".bak_validity", assignContent);
    console.log("Created backup of AssignPlanModal.tsx");
}

// 3.1 Add icons: Calendar, Sparkles
if (!assignContent.includes("Calendar, Sparkles")) {
    assignContent = assignContent.replace(
        'import { Check, Clock, CreditCard, Loader2 } from "lucide-react";',
        'import { Check, Clock, CreditCard, Loader2, Calendar, Sparkles } from "lucide-react";'
    );
}

// 3.2 Add validity states
const targetAssignStates = `  const [duration, setDuration] = useState<string>("1");
  const [durationError, setDurationError] = useState("");`;

const replaceAssignStates = `  const [duration, setDuration] = useState<string>("1");
  const [durationError, setDurationError] = useState("");
  const [validityType, setValidityType] = useState<"cycles" | "days">("cycles");
  const [customDays, setCustomDays] = useState<string>("30");`;

if (assignContent.includes(targetAssignStates)) {
    assignContent = assignContent.replace(targetAssignStates, replaceAssignStates);
    console.log("Added validity states to AssignPlanModal.tsx");
}

// 3.3 Update handleAssign in AssignPlanModal.tsx
const targetAssignCall = `    try {
      const result = await assignPlan({
        user_id: user._id,
        plan_id: selectedPlanId,
        duration: d,
      }).unwrap();`;

const replaceAssignCall = `    try {
      const assignPayload: any = {
        user_id: user._id,
        plan_id: selectedPlanId,
      };

      if (validityType === "days") {
        const vDays = parseInt(customDays);
        if (isNaN(vDays) || vDays < 1) {
          toast.error("Please enter a valid number of days");
          return;
        }
        assignPayload.duration = 1;
        assignPayload.validity_days = vDays;
      } else {
        assignPayload.duration = d;
      }

      const result = await assignPlan(assignPayload).unwrap();`;

if (assignContent.includes(targetAssignCall)) {
    assignContent = assignContent.replace(targetAssignCall, replaceAssignCall);
    console.log("Updated handleAssign in AssignPlanModal.tsx");
}

// 3.4 Add validity toggle & days input in AssignPlanModal duration UI
const targetDurationUI = `        {/* Duration field – shown only when a non-lifetime plan is selected */}
        {selectedPlanId && !isLifetime && (
          <div className="sm:px-6 px-4 pb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-page-body border border-slate-100 dark:border-(--card-border-color)">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg shrink-0">
                  <Clock className="w-4 h-4 text-(--text-green-primary)" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                    {t("subscription_duration_label")}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {t("subscription_duration_hint")}
                  </p>
                </div>
              </div>`;

const newDurationUI = `        {/* Duration field – shown only when a non-lifetime plan is selected */}
        {selectedPlanId && !isLifetime && (
          <div className="sm:px-6 px-4 pb-4 space-y-3">
            {/* Validity Mode Switcher */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setValidityType("cycles")}
                className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 \${
                  validityType === "cycles"
                    ? "bg-slate-800 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                    : "bg-slate-100 dark:bg-page-body text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                }\`}
              >
                <Clock className="w-3.5 h-3.5" />
                Standard Cycles ({selectedPlan?.billing_cycle || "Monthly"})
              </button>
              <button
                type="button"
                onClick={() => setValidityType("days")}
                className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 \${
                  validityType === "days"
                    ? "bg-emerald-600 text-white shadow-sm font-semibold"
                    : "bg-slate-100 dark:bg-page-body text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                }\`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Custom Days Validity
              </button>
            </div>

            {validityType === "days" ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-page-body border border-emerald-200 dark:border-emerald-800/40 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Set Plan Validity (Number of Days):
                    </p>
                    <Input
                      type="number"
                      min={1}
                      value={customDays}
                      onChange={(e) => setCustomDays(e.target.value)}
                      placeholder="e.g. 15, 30, 45, 90"
                      className="h-9 w-36 bg-white dark:bg-(--card-color) text-sm font-semibold text-center"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:self-end">
                    {[7, 15, 30, 45, 60, 90, 180, 365].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setCustomDays(String(d))}
                        className={\`px-2.5 py-1 text-xs rounded-md border transition-colors \${
                          customDays === String(d)
                            ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                            : "bg-white dark:bg-(--card-color) text-slate-600 dark:text-slate-300 border-slate-200 dark:border-(--card-border-color) hover:border-emerald-500"
                        }\`}
                      >
                        +{d}d
                      </button>
                    ))}
                  </div>
                </div>

                {customDays && parseInt(customDays) > 0 && (
                  <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-md">
                    <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Plan will expire on: <strong>{new Date(Date.now() + parseInt(customDays) * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</strong> ({customDays} days from today)</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-page-body border border-slate-100 dark:border-(--card-border-color)">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg shrink-0">
                    <Clock className="w-4 h-4 text-(--text-green-primary)" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                      {t("subscription_duration_label")}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {t("subscription_duration_hint")}
                    </p>
                  </div>
                </div>`;

if (assignContent.includes(targetDurationUI)) {
    assignContent = assignContent.replace(targetDurationUI, newDurationUI);
    console.log("Updated duration UI in AssignPlanModal.tsx");
}

fs.writeFileSync(assignModalPath, assignContent);
console.log("SUCCESS: AssignPlanModal.tsx updated!");
