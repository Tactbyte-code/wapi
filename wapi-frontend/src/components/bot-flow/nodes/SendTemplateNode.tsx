/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { Input } from "@/src/elements/ui/input";
import { Button } from "@/src/elements/ui/button";
import { useGetTemplatesQuery } from "@/src/redux/api/templateApi";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useReactFlow } from "@xyflow/react";
import {
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layout,
  LayoutTemplate,
  Loader2,
  Copy,
  Link2,
  Sparkles,
  Upload,
  Video,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";
import MediaSelectionModal from "@/src/components/chat/MediaSelectionModal";
import { Attachment } from "@/src/types/components";
import { getTemplateVariables } from "@/src/utils/template";

export function SendTemplateNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);
  const [activeModalTarget, setActiveModalTarget] = useState<"header" | number | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<"header" | number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardFileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const waba_id = selectedWorkspace?.waba_id;

  const [createAttachment] = useCreateAttachmentMutation();

  const { data: templatesData, isLoading } = useGetTemplatesQuery(
    {
      waba_id: waba_id || "",
      status: "approved",
      ...(data.platform && data.platform !== "all" ? { platform: data.platform } : {}),
    },
    { skip: !waba_id },
  );

  const selectedTemplate = templatesData?.data?.find(
    (t: any) => t._id === data.template_id,
  );

  // Carousel cards detection
  const templateCarouselCards: any[] =
    selectedTemplate?.carousel_cards ||
    selectedTemplate?.components?.find(
      (c: any) => (c.type || "").toUpperCase() === "CAROUSEL"
    )?.cards ||
    [];

  const isCarousel =
    selectedTemplate?.template_type === "carousel_media" ||
    selectedTemplate?.template_type === "carousel" ||
    templateCarouselCards.length > 0;

  // Single header detection
  const headerComp = selectedTemplate?.components?.find(
    (c: any) => (c.type || "").toUpperCase() === "HEADER",
  );

  const rawHeaderFormat = (
    headerComp?.format ||
    selectedTemplate?.header?.media_type ||
    selectedTemplate?.header?.format ||
    selectedTemplate?.header_type ||
    ""
  ).toLowerCase();

  const isSingleMediaHeader =
    !isCarousel &&
    (["image", "video", "document", "audio"].includes(rawHeaderFormat) ||
      selectedTemplate?.header?.format === "media");

  const resolvedSingleMediaType =
    rawHeaderFormat === "media"
      ? (selectedTemplate?.header?.media_type || "image").toLowerCase()
      : rawHeaderFormat || "image";

  const activeHeaderMediaUrl = data.header_media_url || data.media_url || data.mediaUrl || "";

  // Auto-initialize carousel_cards_data if template is carousel
  useEffect(() => {
    if (!selectedTemplate || !isCarousel || templateCarouselCards.length === 0) return;

    const current = data.carousel_cards_data || [];
    if (current.length === templateCarouselCards.length) return;

    const initialized = templateCarouselCards.map((tCard: any, idx: number) => {
      const existing = current[idx];
      const cardHeaderComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "header"
      );
      const cardBodyComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "body"
      );
      const cardButtonsComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "buttons"
      );

      return (
        existing || {
          header: { type: cardHeaderComp?.format || "image", link: "" },
          body: cardBodyComp?.text || "",
          buttons: (cardButtonsComp?.buttons || []).map((b: any) => ({
            type: b.type,
            text: b.text || "",
            ...(b.type === "url" ? { url_value: "" } : {}),
            ...(b.type === "quick_reply" ? { payload: "" } : {}),
          })),
        }
      );
    });

    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                carousel_cards_data: initialized,
              },
            }
          : node
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTemplate?._id, templateCarouselCards.length, isCarousel]);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.template_id) errors.push("Selection of a template is required.");
    if (
      isSingleMediaHeader &&
      !activeHeaderMediaUrl &&
      !selectedTemplate?.header?.media_url &&
      !headerComp?.example?.header_handle?.[0] &&
      !headerComp?.example?.header_url?.[0]
    ) {
      errors.push(`Header ${resolvedSingleMediaType.toUpperCase()} is required.`);
    }
  }

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, [field]: value } }
          : node,
      ),
    );
  };

  const handleSingleMediaUrlChange = (url: string) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                header_media_url: url,
                media_url: url,
                mediaUrl: url,
              },
            }
          : node,
      ),
    );
  };

  const handleCardMediaChange = (cardIndex: number, link: string) => {
    if (!touched) setTouched(true);
    const currentCards = Array.isArray(data.carousel_cards_data)
      ? [...data.carousel_cards_data]
      : [];

    const updatedCards = templateCarouselCards.map((tCard: any, idx: number) => {
      const existing = currentCards[idx];
      const cardHeaderComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "header"
      );
      const cardBodyComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "body"
      );
      const cardButtonsComp = tCard.components?.find(
        (c: any) => (c.type || "").toLowerCase() === "buttons"
      );

      const baseCard = existing || {
        header: { type: cardHeaderComp?.format || "image", link: "" },
        body: cardBodyComp?.text || "",
        buttons: (cardButtonsComp?.buttons || []).map((b: any) => ({
          type: b.type,
          text: b.text || "",
          ...(b.type === "url" ? { url_value: "" } : {}),
          ...(b.type === "quick_reply" ? { payload: "" } : {}),
        })),
      };

      if (idx === cardIndex) {
        return {
          ...baseCard,
          header: {
            ...baseCard.header,
            link: link,
          },
        };
      }
      return baseCard;
    });

    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                carousel_cards_data: updatedCards,
              },
            }
          : node
      )
    );
  };

  const handleFileUpload = async (
    target: "header" | number,
    file: File | undefined
  ) => {
    if (!file) return;

    setUploadingTarget(target);
    try {
      const formData = new FormData();
      formData.append("attachments", file);

      const result = await createAttachment(formData).unwrap();
      const serverUrl = result?.data?.[0]?.fileUrl || result?.[0]?.fileUrl;

      if (serverUrl) {
        if (target === "header") {
          handleSingleMediaUrlChange(serverUrl);
          toast.success("Header media uploaded successfully");
        } else {
          handleCardMediaChange(target, serverUrl);
          toast.success(`Card ${target + 1} media uploaded successfully`);
        }
      } else {
        toast.error("Failed to retrieve uploaded media URL");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to upload media");
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleMediaModalSelect = (selectedMedia: Attachment[]) => {
    if (selectedMedia.length > 0 && selectedMedia[0]?.fileUrl) {
      const url = selectedMedia[0].fileUrl;
      if (activeModalTarget === "header") {
        handleSingleMediaUrlChange(url);
        toast.success("Header media selected from library");
      } else if (typeof activeModalTarget === "number") {
        handleCardMediaChange(activeModalTarget, url);
        toast.success(`Card ${activeModalTarget + 1} media selected`);
      }
    }
    setActiveModalTarget(null);
  };

  const templates = templatesData?.data || [];
  const filteredTemplates = templates.filter((t: any) => {
    const nodePlatform = data.platform;
    if (!nodePlatform || nodePlatform === "all") return true;
    if (nodePlatform === "whatsapp") {
      return !t.platform || t.platform === "whatsapp";
    }
    return t.platform === nodePlatform;
  });

  return (
    <BaseNode
      id={id}
      title="Send Template"
      icon={<LayoutTemplate size={18} />}
      iconBgColor="bg-sky-400"
      iconColor="text-white"
      borderColor="border-sky-200"
      handleColor="bg-sky-500!"
      errors={errors}
    >
      <NodeField label="Step Name" description="Identify this step in your flow report.">
        <Input
          placeholder="e.g. Send Appointment Reminder"
          value={data.name || ""}
          onChange={(e) => updateNodeData("name", e.target.value)}
          className="text-sm bg-gray-50 border-gray-200 focus:bg-bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
        />
      </NodeField>
      <NodeField
        label="Template"
        required
        error={
          (touched || data.forceValidation) && !data.template_id
            ? "Template is required."
            : ""
        }
      >
        <Select
          value={data.template_id || ""}
          onValueChange={(value) => {
            const template = templatesData?.data?.find(
              (t: any) => t._id === value,
            );
            if (template) {
              setNodes((nds) =>
                nds.map((node) =>
                  node.id === id
                    ? {
                        ...node,
                        data: {
                          ...node.data,
                          template_id: value,
                          template_name: template.template_name,
                          language_code: template.language,
                        },
                      }
                    : node,
                ),
              );
            }
          }}
          disabled={isLoading || !waba_id}
        >
          <SelectTrigger className="text-sm bg-gray-50 border-gray-200 focus:bg-bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
            <SelectValue
              placeholder={
                isLoading ? "Loading templates..." : "Choose a template"
              }
            />
          </SelectTrigger>
          <SelectContent className="dark:bg-(--card-color) max-w-[450px]">
            {filteredTemplates.map((template: any) => (
              <SelectItem
                key={template._id}
                value={template._id}
                className="dark:hover:bg-(--table-hover) break-all whitespace-normal line-clamp-2"
              >
                {template.template_name} ({template.language})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </NodeField>

      {/* SINGLE MEDIA HEADER SECTION */}
      {selectedTemplate && isSingleMediaHeader && (
        <div className="space-y-2 pt-2 border-t dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              {resolvedSingleMediaType === "video" ? (
                <Video size={13} className="text-sky-500" />
              ) : resolvedSingleMediaType === "document" ? (
                <FileText size={13} className="text-sky-500" />
              ) : (
                <ImageIcon size={13} className="text-sky-500" />
              )}
              Header {resolvedSingleMediaType}
            </span>
            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 uppercase">
              {resolvedSingleMediaType} Required
            </span>
          </div>

          <NodeField
            label="Media File / URL"
            required
            description="Upload file, choose from library, or enter URL"
            error={
              (touched || data.forceValidation) &&
              !activeHeaderMediaUrl &&
              !selectedTemplate?.header?.media_url &&
              !headerComp?.example?.header_handle?.[0] &&
              !headerComp?.example?.header_url?.[0]
                ? `Header ${resolvedSingleMediaType} is required.`
                : ""
            }
          >
            <div className="space-y-2">
              <div className="flex gap-1.5">
                <Input
                  value={activeHeaderMediaUrl}
                  onChange={(e) => handleSingleMediaUrlChange(e.target.value)}
                  placeholder="https://... or {{product_image}}"
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color) flex-1"
                />
                <Button
                  size="icon"
                  type="button"
                  variant="outline"
                  title="Upload from computer"
                  className="h-8 w-8 shrink-0 border-gray-200 dark:border-(--card-border-color)"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingTarget === "header"}
                >
                  {uploadingTarget === "header" ? (
                    <Loader2 size={13} className="animate-spin text-sky-500" />
                  ) : (
                    <Upload size={13} className="text-gray-600 dark:text-gray-300" />
                  )}
                </Button>
                <Button
                  size="icon"
                  type="button"
                  variant="outline"
                  title="Choose from Media Library"
                  className="h-8 w-8 shrink-0 border-gray-200 dark:border-(--card-border-color)"
                  onClick={() => setActiveModalTarget("header")}
                >
                  <FolderOpen size={13} className="text-gray-600 dark:text-gray-300" />
                </Button>
                <Input
                  unstyled
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload("header", e.target.files?.[0]);
                    if (e.target) e.target.value = "";
                  }}
                  accept={
                    resolvedSingleMediaType === "video"
                      ? "video/*"
                      : resolvedSingleMediaType === "document"
                      ? ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                      : "image/*"
                  }
                />
              </div>

              {resolvedSingleMediaType === "image" && (
                <div className="flex items-center justify-between gap-2 text-[10px] text-gray-500 dark:text-gray-400">
                  <span>Dynamic Shopify Cart Image:</span>
                  <button
                    type="button"
                    onClick={() => {
                      handleSingleMediaUrlChange("{{product_image}}");
                      toast.success("Set header image to {{product_image}}");
                    }}
                    className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-mono font-semibold border border-sky-200 dark:border-sky-800 cursor-pointer"
                  >
                    + Use {"{{product_image}}"}
                  </button>
                </div>
              )}

              {activeHeaderMediaUrl && (
                <div className="relative rounded-md border border-gray-200 dark:border-(--card-border-color) bg-gray-50/80 dark:bg-(--page-body-bg) p-2 flex items-center gap-2 group">
                  <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                    {resolvedSingleMediaType === "video" ? (
                      <Video size={16} className="text-sky-600" />
                    ) : resolvedSingleMediaType === "document" ? (
                      <FileText size={16} className="text-sky-600" />
                    ) : (
                      <Image
                        src={activeHeaderMediaUrl}
                        alt="Header preview"
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                        unoptimized
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://placehold.co/100x100?text=File";
                        }}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 truncate">
                      Header File Attached
                    </p>
                    <p className="text-[9px] text-gray-400 truncate">
                      {activeHeaderMediaUrl}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => handleSingleMediaUrlChange("")}
                    className="h-6 w-6 text-gray-400 hover:text-red-500 rounded p-0"
                    title="Remove media"
                  >
                    <X size={12} />
                  </Button>
                </div>
              )}
            </div>
          </NodeField>
        </div>
      )}

      {/* CAROUSEL CARDS MEDIA SECTION */}
      {selectedTemplate && isCarousel && templateCarouselCards.length > 0 && (
        <div className="space-y-3 pt-2 border-t dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layout size={13} className="text-sky-500" />
              Carousel Cards ({templateCarouselCards.length})
            </span>
            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 uppercase">
              Card Media
            </span>
          </div>

          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {templateCarouselCards.map((tCard: any, i: number) => {
              const cardHeaderComp = tCard.components?.find(
                (c: any) => (c.type || "").toUpperCase() === "HEADER"
              );
              const cardBodyComp = tCard.components?.find(
                (c: any) => (c.type || "").toUpperCase() === "BODY"
              );
              const cardFormat = (cardHeaderComp?.format || "image").toLowerCase();
              const currentCardData = data.carousel_cards_data?.[i];
              const cardMediaUrl = currentCardData?.header?.link || "";
              const defaultCardMedia =
                cardHeaderComp?.media_url ||
                cardHeaderComp?.example?.header_handle?.[0] ||
                cardHeaderComp?.example?.header_url?.[0];

              return (
                <div
                  key={i}
                  className="rounded-lg border border-gray-200 dark:border-(--card-border-color) bg-gray-50/50 dark:bg-(--page-body-bg) p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1">
                      {cardFormat === "video" ? (
                        <Video size={11} />
                      ) : (
                        <ImageIcon size={11} />
                      )}
                      Card {i + 1} {cardBodyComp?.text ? `• ${cardBodyComp.text.substring(0, 15)}...` : ""}
                    </span>
                    <span className="text-[9px] text-gray-400 capitalize">
                      {cardFormat}
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    <Input
                      value={cardMediaUrl}
                      onChange={(e) => handleCardMediaChange(i, e.target.value)}
                      placeholder={`https://... or {{card_${i + 1}_image}}`}
                      className="h-8 text-xs bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color) flex-1"
                    />
                    <Button
                      size="icon"
                      type="button"
                      variant="outline"
                      title="Upload from computer"
                      className="h-8 w-8 shrink-0 bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color)"
                      onClick={() => cardFileInputRefs.current[i]?.click()}
                      disabled={uploadingTarget === i}
                    >
                      {uploadingTarget === i ? (
                        <Loader2 size={13} className="animate-spin text-sky-500" />
                      ) : (
                        <Upload size={13} className="text-gray-600 dark:text-gray-300" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      type="button"
                      variant="outline"
                      title="Choose from Media Library"
                      className="h-8 w-8 shrink-0 bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color)"
                      onClick={() => setActiveModalTarget(i)}
                    >
                      <FolderOpen size={13} className="text-gray-600 dark:text-gray-300" />
                    </Button>
                    <Input
                      unstyled
                      type="file"
                      ref={(el) => {
                        cardFileInputRefs.current[i] = el;
                      }}
                      className="hidden"
                      onChange={(e) => {
                        handleFileUpload(i, e.target.files?.[0]);
                        if (e.target) e.target.value = "";
                      }}
                      accept={cardFormat === "video" ? "video/*" : "image/*"}
                    />
                  </div>

                  {/* Card Media Preview */}
                  {cardMediaUrl && (
                    <div className="relative rounded border border-gray-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-1.5 flex items-center gap-2">
                      <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        {cardFormat === "video" ? (
                          <Video size={14} className="text-sky-600" />
                        ) : (
                          <Image
                            src={cardMediaUrl}
                            alt={`Card ${i + 1}`}
                            width={32}
                            height={32}
                            className="w-full h-full object-cover"
                            unoptimized
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://placehold.co/100x100?text=Card";
                            }}
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-medium text-gray-700 dark:text-gray-300 truncate">
                          Card {i + 1} Media Attached
                        </p>
                        <p className="text-[8px] text-gray-400 truncate">
                          {cardMediaUrl}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => handleCardMediaChange(i, "")}
                        className="h-5 w-5 text-gray-400 hover:text-red-500 rounded p-0"
                        title="Remove media"
                      >
                        <X size={11} />
                      </Button>
                    </div>
                  )}

                  {!cardMediaUrl && defaultCardMedia && (
                    <p className="text-[9px] text-gray-400 italic">
                      Default sample image will be used if not overridden.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MEDIA SELECTION MODAL */}
      {activeModalTarget !== null && (
        <MediaSelectionModal
          isOpen={activeModalTarget !== null}
          onClose={() => setActiveModalTarget(null)}
          onSelect={handleMediaModalSelect}
        />
      )}

      {/* TEMPLATE VARIABLES SECTION */}
      {selectedTemplate && (
        <div className="space-y-3 pt-2 border-t dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Template Variables
            </div>
            <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1">
              <Sparkles size={10} /> Dynamic Ready
            </span>
          </div>

          {/* Click-to-copy Dynamic Cart & Shopify Variables */}
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-(--dark-sidebar) border border-slate-200/80 dark:border-(--card-border-color) space-y-1.5">
            <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <Copy size={10} className="text-sky-500" />
              <span>Click to copy Cart / Shopify variables:</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                "{{customer_name}}",
                "{{items}}",
                "{{items_summary}}",
                "{{total_price}}",
                "{{checkout_url}}",
                "{{checkout_path}}",
                "{{product_image}}",
              ].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(v);
                    }
                    toast.success(`Copied ${v}`);
                  }}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-(--page-body-bg) border border-slate-200 dark:border-(--card-border-color) text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-600 transition-colors cursor-pointer"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const rawVars = getTemplateVariables(selectedTemplate);
            const bodyVars = selectedTemplate.body_variables || selectedTemplate.variables || [];
            
            // Merge both sources
            const varKeys = new Set<string>();
            rawVars.forEach((k: string) => varKeys.add(k));
            bodyVars.forEach((v: any) => {
              if (v.key) varKeys.add(String(v.key));
            });

            const varsToRender = Array.from(varKeys).sort((a, b) => Number(a) - Number(b));

            if (!varsToRender.length) {
              return <div className="text-[10px] text-gray-400 italic">No variables found in this template.</div>;
            }

            return varsToRender.map((varKey: string, index: number) => {
              const exampleObj = bodyVars.find((bv: any) => String(bv.key) === varKey);
              return (
                <NodeField
                  key={index}
                  label={`Variable {{${varKey}}}`}
                  description={exampleObj?.example ? `Example: ${exampleObj.example}` : ""}
                >
                  <Input
                    placeholder="e.g. {{variable_name}} or fixed text"
                    value={data.body_variables?.[varKey] || ""}
                    onChange={(e: any) => {
                      const currentVars = { ...(data.body_variables || {}) };
                      currentVars[varKey] = e.target.value;
                      updateNodeData("body_variables", currentVars);
                    }}
                    className="text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              );
            });
          })()}

          {/* Dynamic CTA URL Button Suffix Input (if template has dynamic {{1}} URL button) */}
          {(() => {
            const buttons =
              selectedTemplate?.buttons ||
              selectedTemplate?.components?.find(
                (c: any) => (c.type || "").toUpperCase() === "BUTTONS"
              )?.buttons ||
              [];
            const dynamicUrlBtn = buttons.find(
              (b: any) =>
                (b.type || "").toLowerCase() === "url" &&
                typeof (b.url || b.website_url) === "string" &&
                (b.url || b.website_url).includes("{{")
            );
            if (!dynamicUrlBtn) return null;

            return (
              <NodeField
                label="Dynamic Button URL Suffix ({{1}})"
                description={`Base URL: ${dynamicUrlBtn.url || dynamicUrlBtn.website_url}`}
              >
                <div className="space-y-1.5">
                  <div className="relative">
                    <Link2 size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sky-500" />
                    <Input
                      placeholder="e.g. {{checkout_path}}"
                      value={data.url_button_value || ""}
                      onChange={(e: any) => updateNodeData("url_button_value", e.target.value)}
                      className="pl-8 text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateNodeData("url_button_value", "{{checkout_path}}");
                      toast.success("Mapped button URL suffix to {{checkout_path}}");
                    }}
                    className="text-[10px] font-mono text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    + Use {"{{checkout_path}}"} (Shopify recovery checkout)
                  </button>
                </div>
              </NodeField>
            );
          })()}

          <div className="mt-2 text-[10px] text-gray-500 dark:text-gray-400 italic">
            Type: {selectedTemplate.template_type} | Category:{" "}
            {selectedTemplate.category}
          </div>
        </div>
      )}
    </BaseNode>
  );
}
