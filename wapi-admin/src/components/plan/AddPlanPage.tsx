/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { planFormData, platforms } from "@/src/data/Plans";
import { Button } from "@/src/elements/ui/button";
import {
  useCreatePlanMutation,
  useGetPlanByIdQuery,
  useUpdatePlanMutation,
} from "@/src/redux/api/planApi";
import { useGetSettingsQuery } from "@/src/redux/api/settingApi";
import { AddPlansPageProps } from "@/src/types/plan";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ROUTES } from "../../constants";
import PlanBasicInfo from "./PlanBasicInfo";
import PlanFeatures from "./PlanFeatures";
import PlanGuideModal from "./PlanGuideModal";
import PlanPricing from "./PlanPricing";
import PlanStatus from "./PlanStatus";

const AddPlanPageContent = ({ id }: AddPlansPageProps) => {
  const { t } = useTranslation();
  const planId = id;
  const isEditMode = !!planId;

  const router = useRouter();
  const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdatePlanMutation();

  const {
    data: planData,
    isLoading: isLoadingPlan,
    error: planError,
  } = useGetPlanByIdQuery(planId || "", { skip: !planId });
  const { data: settingsData } = useGetSettingsQuery();
  const omnichannelPlatforms = settingsData?.omnichannel_platforms || platforms;

  const isLoading = isCreating || isUpdating || isLoadingPlan;
  const initializedRef = useRef(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  const [formData, setFormData] = useState(planFormData);

  useEffect(() => {
    if (
      isEditMode &&
      !isLoadingPlan &&
      planData?.data &&
      !initializedRef.current
    ) {
      const plan = planData.data;
      initializedRef.current = true;

      setTimeout(() => {
        setFormData({
          name: plan.name || "",
          slug: plan.slug || "",
          description: plan.description || "",
          price: plan.price != null ? plan.price.toString() : "",
          original_price:
            plan.original_price != null ? plan.original_price.toString() : "",
          currency:
            typeof plan.currency === "string"
              ? plan.currency
              : plan.currency?._id || "",
          billing_cycle: (plan.billing_cycle as any) || "monthly",
          trial_days:
            plan.trial_days != null ? plan.trial_days.toString() : "0",
          is_featured: plan.is_featured ?? false,
          is_active: plan.is_active ?? true,
          sort_order:
            plan.sort_order != null ? plan.sort_order.toString() : "0",
          features: {
            contacts:
              plan.features?.contacts != null
                ? plan.features.contacts.toString()
                : "",
            template_bots:
              plan.features?.template_bots != null
                ? plan.features.template_bots.toString()
                : "",
            message_bots:
              plan.features?.message_bots != null
                ? plan.features.message_bots.toString()
                : "",
            campaigns:
              plan.features?.campaigns != null
                ? plan.features.campaigns.toString()
                : "",
            ai_prompts:
              plan.features?.ai_prompts != null
                ? plan.features.ai_prompts.toString()
                : "",
            staff:
              plan.features?.staff != null
                ? plan.features.staff.toString()
                : "1",
            conversations:
              plan.features?.conversations != null
                ? plan.features.conversations.toString()
                : "",
            bot_flow:
              plan.features?.bot_flow != null
                ? plan.features.bot_flow.toString()
                : "",
            rest_api: plan.features?.rest_api ?? true,
            whatsapp_webhook: plan.features?.whatsapp_webhook ?? true,
            auto_replies: plan.features?.auto_replies ?? false,
            analytics: plan.features?.analytics ?? false,
            priority_support: plan.features?.priority_support ?? false,
            omnichannel_facebook: plan.features?.omnichannel_facebook ?? false,
            fb_chat: plan.features?.fb_chat ?? false,
            fb_automation: plan.features?.fb_automation ?? false,
            fb_campaign: plan.features?.fb_campaign ?? false,
            fb_template: plan.features?.fb_template ?? false,
            fb_keyword: plan.features?.fb_keyword ?? false,
            fb_comment_dm: plan.features?.fb_comment_dm ?? false,
            fb_retrigger: plan.features?.fb_retrigger ?? false,
            omnichannel_instagram:
              plan.features?.omnichannel_instagram ?? false,
            ig_chat: plan.features?.ig_chat ?? false,
            ig_automation: plan.features?.ig_automation ?? false,
            ig_campaign: plan.features?.ig_campaign ?? false,
            ig_template: plan.features?.ig_template ?? false,
            ig_keyword: plan.features?.ig_keyword ?? false,
            ig_comment_dm: plan.features?.ig_comment_dm ?? false,
            ig_retrigger: plan.features?.ig_retrigger ?? false,
            omnichannel_telegram: plan.features?.omnichannel_telegram ?? false,
            tg_chat: plan.features?.tg_chat ?? false,
            tg_automation: plan.features?.tg_automation ?? false,
            tg_campaign: plan.features?.tg_campaign ?? false,
            tg_template: plan.features?.tg_template ?? false,
            tg_keyword: plan.features?.tg_keyword ?? false,
            omnichannel_twitter: plan.features?.omnichannel_twitter ?? false,
            tw_chat: plan.features?.tw_chat ?? false,
            tw_automation: plan.features?.tw_automation ?? false,
            tw_campaign: plan.features?.tw_campaign ?? false,
            tw_template: plan.features?.tw_template ?? false,
            tw_keyword: plan.features?.tw_keyword ?? false,
            custom_fields:
              plan.features?.custom_fields != null
                ? plan.features.custom_fields.toString()
                : "",
            tags:
              plan.features?.tags != null ? plan.features.tags.toString() : "",
            teams:
              plan.features?.teams != null
                ? plan.features.teams.toString()
                : "",
            forms:
              plan.features?.forms != null
                ? plan.features.forms.toString()
                : "",
            whatsapp_calling:
              plan.features?.whatsapp_calling != null
                ? plan.features.whatsapp_calling.toString()
                : "",
            appointment_bookings:
              plan.features?.appointment_bookings != null
                ? plan.features.appointment_bookings.toString()
                : "",
            facebookAds_campaign:
              plan.features?.facebookAds_campaign != null
                ? plan.features.facebookAds_campaign.toString()
                : "",
            kanban_funnels:
              plan.features?.kanban_funnels != null
                ? plan.features.kanban_funnels.toString()
                : "",
            segments:
              plan.features?.segments != null
                ? plan.features.segments.toString()
                : "",
            google_account:
              plan.features?.google_account != null
                ? plan.features.google_account.toString()
                : "",
            quick_replies:
              plan.features?.quick_replies != null
                ? plan.features.quick_replies.toString()
                : "",
            workspaces:
              plan.features?.workspaces != null
                ? plan.features.workspaces.toString()
                : "",
            facebook_lead:
              plan.features?.facebook_lead != null
                ? plan.features.facebook_lead.toString()
                : "",
            document_file_limit:
              plan.features?.document_file_limit != null
                ? plan.features.document_file_limit.toString()
                : "",
            audio_file_limit:
              plan.features?.audio_file_limit != null
                ? plan.features.audio_file_limit.toString()
                : "",
            video_file_limit:
              plan.features?.video_file_limit != null
                ? plan.features.video_file_limit.toString()
                : "",
            image_file_limit:
              plan.features?.image_file_limit != null
                ? plan.features.image_file_limit.toString()
                : "",
            multiple_file_share_limit:
              plan.features?.multiple_file_share_limit != null
                ? plan.features.multiple_file_share_limit.toString()
                : "",
          },
          enabled_features: plan.enabled_features || {},
          taxes: plan.taxes
            ? plan.taxes.map((t: any) => (typeof t === "string" ? t : t._id))
            : [],
        });
      }, 0);
    } else if (isEditMode && !isLoadingPlan && planError) {
      console.error("Error loading plan:", planError);
    }
  }, [planData, isEditMode, isLoadingPlan, planError]);

  const handleBasicInfoChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePricingChange = (field: string, value: any) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // If billing cycle is changed to free trial, set price to 0 and clear taxes
      if (field === "billing_cycle" && value === "free Trial") {
        newData.price = "0";
        newData.taxes = [];
      }

      return newData;
    });
  };

  const handleStatusChange = (field: string, value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFeatureChange = (field: string, value: string | boolean) => {
    if (field.startsWith("enabled_")) {
      const featureId = field.replace("enabled_", "");
      setFormData((prev) => ({
        ...prev,
        enabled_features: {
          ...prev.enabled_features,
          [featureId]: value as boolean,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        features: {
          ...prev.features,
          [field]: value,
        },
      }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.price || !formData.currency) {
      if (!formData.currency) {
        toast.error(
          t("plan_error_select_currency") || "Please select a currency",
        );
      }
      return;
    }

    try {
      const submitData = {
        name: formData.name.trim(),
        slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, "-"),
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        original_price: formData.original_price
          ? parseFloat(formData.original_price)
          : undefined,
        currency: formData.currency,
        billing_cycle: formData.billing_cycle,
        trial_days: parseInt(formData.trial_days) || 0,
        is_featured: formData.is_featured,
        is_active: formData.is_active,
        sort_order: parseInt(formData.sort_order) || 0,
        taxes: formData.billing_cycle === "free Trial" ? [] : formData.taxes,
        features: {
          contacts: formData.features.contacts
            ? parseInt(formData.features.contacts)
            : undefined,
          template_bots: formData.features.template_bots
            ? parseInt(formData.features.template_bots)
            : undefined,
          message_bots: formData.features.message_bots
            ? parseInt(formData.features.message_bots)
            : undefined,
          campaigns: formData.features.campaigns
            ? parseInt(formData.features.campaigns)
            : undefined,
          ai_prompts: formData.features.ai_prompts
            ? parseInt(formData.features.ai_prompts)
            : undefined,
          staff: parseInt(formData.features.staff) || 1,
          conversations: formData.features.conversations
            ? parseInt(formData.features.conversations)
            : undefined,
          bot_flow: formData.features.bot_flow
            ? parseInt(formData.features.bot_flow)
            : undefined,
          rest_api: formData.features.rest_api,
          whatsapp_webhook: formData.features.whatsapp_webhook,
          auto_replies: formData.features.auto_replies,
          analytics: formData.features.analytics,
          priority_support: formData.features.priority_support,
          lms_webinar: formData.features.lms_webinar,
          omnichannel_facebook: formData.features.omnichannel_facebook,
          fb_chat: formData.features.fb_chat,
          fb_automation: formData.features.fb_automation,
          fb_campaign: formData.features.fb_campaign,
          fb_template: formData.features.fb_template,
          fb_keyword: formData.features.fb_keyword,
          fb_comment_dm: formData.features.fb_comment_dm,
          fb_retrigger: formData.features.fb_retrigger,
          omnichannel_instagram: formData.features.omnichannel_instagram,
          ig_chat: formData.features.ig_chat,
          ig_automation: formData.features.ig_automation,
          ig_campaign: formData.features.ig_campaign,
          ig_template: formData.features.ig_template,
          ig_keyword: formData.features.ig_keyword,
          ig_comment_dm: formData.features.ig_comment_dm,
          ig_retrigger: formData.features.ig_retrigger,
          omnichannel_telegram: formData.features.omnichannel_telegram,
          tg_chat: formData.features.tg_chat,
          tg_automation: formData.features.tg_automation,
          tg_campaign: formData.features.tg_campaign,
          tg_template: formData.features.tg_template,
          tg_keyword: formData.features.tg_keyword,
          omnichannel_twitter: formData.features.omnichannel_twitter,
          tw_chat: formData.features.tw_chat,
          tw_automation: formData.features.tw_automation,
          tw_campaign: formData.features.tw_campaign,
          tw_template: formData.features.tw_template,
          tw_keyword: formData.features.tw_keyword,
          custom_fields: formData.features.custom_fields
            ? parseInt(formData.features.custom_fields)
            : undefined,
          tags: formData.features.tags
            ? parseInt(formData.features.tags)
            : undefined,
          teams: formData.features.teams
            ? parseInt(formData.features.teams)
            : undefined,
          forms: formData.features.forms
            ? parseInt(formData.features.forms)
            : undefined,
          whatsapp_calling: formData.features.whatsapp_calling
            ? parseInt(formData.features.whatsapp_calling)
            : undefined,
          appointment_bookings: formData.features.appointment_bookings
            ? parseInt(formData.features.appointment_bookings)
            : undefined,
          facebookAds_campaign: formData.features.facebookAds_campaign
            ? parseInt(formData.features.facebookAds_campaign)
            : undefined,
          kanban_funnels: formData.features.kanban_funnels
            ? parseInt(formData.features.kanban_funnels)
            : undefined,
          segments: formData.features.segments
            ? parseInt(formData.features.segments)
            : undefined,
          google_account: formData.features.google_account
            ? parseInt(formData.features.google_account)
            : undefined,
          quick_replies: formData.features.quick_replies
            ? parseInt(formData.features.quick_replies)
            : undefined,
          workspaces: formData.features.workspaces
            ? parseInt(formData.features.workspaces)
            : undefined,
          facebook_lead: formData.features.facebook_lead
            ? parseInt(formData.features.facebook_lead)
            : undefined,
          document_file_limit: formData.features.document_file_limit
            ? parseInt(formData.features.document_file_limit)
            : undefined,
          audio_file_limit: formData.features.audio_file_limit
            ? parseInt(formData.features.audio_file_limit)
            : undefined,
          video_file_limit: formData.features.video_file_limit
            ? parseInt(formData.features.video_file_limit)
            : undefined,
          image_file_limit: formData.features.image_file_limit
            ? parseInt(formData.features.image_file_limit)
            : undefined,
          multiple_file_share_limit: formData.features.multiple_file_share_limit
            ? parseInt(formData.features.multiple_file_share_limit)
            : undefined,
        },
        enabled_features: formData.enabled_features,
      };

      if (isEditMode && planId) {
        await updatePlan({ id: planId, data: submitData }).unwrap();
        toast.success(t("plan_success_updated"));
        setTimeout(() => {
          router.push(ROUTES.ManagePlans);
        }, 1000);
      } else {
        await createPlan(submitData).unwrap();
        toast.success(t("plan_success_created"));
        setTimeout(() => {
          router.push(ROUTES.ManagePlans);
        }, 1000);
      }
    } catch (error: any) {
      console.error(
        `Failed to ${isEditMode ? "update" : "create"} plan:`,
        error,
      );

      let errorMessage = t(
        isEditMode ? "plan_error_update" : "plan_error_create",
      );

      if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      toast.error(errorMessage);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="min-h-screen ">
      <div>
        {/* Header */}
        <div className="sticky top-25 z-50 -mx-4 pt-0! sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 bg-light-body-bg dark:bg-(--dark-body) shadow-[0_-55px_0px_0px_var(--light-body-bg)] dark:shadow-[0_-55px_0px_0px_var(--dark-body)] py-4 mb-5 sm:mb-2 flex flex-col sm:flex-row sm:items-center gap-4 transition-all">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="w-10 h-10 rounded-lg bg-white dark:bg-(--card-color) shadow-sm border border-slate-200 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--dark-sidebar) transition-all"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-(--text-green-primary) tracking-tight">
              {isEditMode ? t("plan_edit_title") : t("plan_add_title")}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm leading-relaxed">
              {isEditMode ? t("plan_edit_subtitle") : t("plan_add_subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-3 sm:ml-auto">
            <Button
              variant="outline"
              onClick={() => setGuideModalOpen(true)}
              className="h-11 px-5 gap-2 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) text-slate-700 dark:text-gray-300 dark:hover:bg-(--table-hover) rounded-lg font-bold transition-all shadow-sm hover:bg-slate-50"
            >
              <BookOpen size={18} className="text-primary" />
              <span>Guide</span>
            </Button>
          </div>
        </div>

        {/* Form Content */}
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <PlanBasicInfo
              formData={{
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
              }}
              onFieldChange={handleBasicInfoChange}
            />

            <PlanStatus
              formData={{
                is_featured: formData.is_featured,
                is_active: formData.is_active,
              }}
              onFieldChange={handleStatusChange}
            />

            <PlanFeatures
              features={formData.features}
              enabled_features={formData.enabled_features}
              onFeatureChange={handleFeatureChange}
              mode="boolean"
              omnichannelPlatforms={omnichannelPlatforms}
            />
          </div>

          <div className="space-y-6">
            <PlanPricing
              formData={{
                price: formData.price,
                original_price: formData.original_price,
                currency: formData.currency,
                billing_cycle: formData.billing_cycle,
                trial_days: formData.trial_days,
                sort_order: formData.sort_order,
                taxes: formData.taxes,
              }}
              onFieldChange={handlePricingChange}
            />

            <PlanFeatures
              features={formData.features}
              enabled_features={formData.enabled_features}
              onFeatureChange={handleFeatureChange}
              mode="numeric"
              omnichannelPlatforms={omnichannelPlatforms}
            />
          </div>
        </div>

        {/* Bottom Action Footer (Sticky-ish for mobile) */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-100 dark:border-(--card-border-color) mt-4">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="px-4.5 py-5 dark:border-none text-gray-700 dark:text-gray-300 dark:bg-page-body dark:hover:bg-(--dark-sidebar) font-medium"
            disabled={isLoading}
          >
            {t("common_cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            className="px-4.5 py-5 bg-(--text-green-primary) hover:bg-(--text-green-primary)/90 text-white font-semibold shadow-sm transition-all active:scale-95 disabled:opacity-50"
            disabled={
              isLoading || !formData.name || !formData.price || isLoadingPlan
            }
          >
            <Check className="w-4 h-4 mr-2" />
            {isLoading
              ? isEditMode
                ? t("plan_updating")
                : t("plan_creating")
              : isEditMode
                ? t("plan_update_button")
                : t("plan_save_button")}
          </Button>
        </div>
      </div>
      <PlanGuideModal
        isOpen={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
      />
    </div>
  );
};

export default AddPlanPageContent;
