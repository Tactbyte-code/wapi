/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Button } from "@/src/elements/ui/button";
import { TemplateConfigProps } from "@/src/types/replyMaterial";
import {
  CloudUpload,
  FileText,
  ImageIcon,
  MapPin,
  ShoppingBag,
  Sparkles,
  Tag,
  Ticket,
  Timer,
  X,
} from "lucide-react";
import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Attachment } from "@/src/types/components";
import MediaSelectionModal from "../../chat/MediaSelectionModal";
import { CarouselMediaEditor } from "../../campaigns/wizard/CarouselMediaEditor";
import { CarouselProductEditor } from "../../campaigns/wizard/CarouselProductEditor";
import { CatalogProductPicker } from "../../campaigns/wizard/CatalogProductPicker";
import { VariableRow } from "../../campaigns/wizard/VariableMappingComponents";
import { formatExpirationTime, getTemplateVariables, hasMediaTemplateHeader, isMarketingTemplate } from "@/src/utils/template";
import LocationMapPicker from "@/src/components/shared/LocationMapPicker";
import { TemplateCarouselCard } from "@/src/types/campaign";

const TemplateConfig: React.FC<TemplateConfigProps> = ({
  template,
  wabaId,
  variablesMapping,
  onVariableChange,
  mediaUrl,
  onMediaUrlChange,
  hasMediaHeader,
  couponCode,
  onCouponCodeChange,
  offerExpirationMinutes,
  onOfferExpirationMinutesChange,
  thumbnailProductRetailerId,
  onThumbnailProductRetailerIdChange,
  carouselCardsData,
  onCarouselCardsDataChange,
  carouselProducts,
  onCarouselProductsChange,
  mappingOptions,
  locationData,
  onLocationDataChange,
}) => {
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);

  const variableKeys = getTemplateVariables(template);
  const templateCarouselCards: TemplateCarouselCard[] = (template as any)?.carousel_cards || [];

  const isCouponType = isMarketingTemplate(template) && (template as any)?.template_type === "coupon";
  const isLimitedOffer = isMarketingTemplate(template) && (template as any)?.template_type === "limited_time_offer";
  const isCatalog = (template as any)?.template_type === "catalog";
  const isCarouselProduct =
    (template as any)?.template_type === "carousel_product" ||
    ((template as any)?.template_type === "carousel" &&
      ((template as any)?.carousel_cards?.[0]?.components?.[0]?.format === "product" ||
        (template as any)?.carousel_cards?.[0]?.components?.find((c: any) => c.type === "header")?.format === "product"));
  const isCarouselMedia =
    (template as any)?.template_type === "carousel_media" ||
    ((template as any)?.template_type === "carousel" && !isCarouselProduct);

  // Detect location header via both formats: header.format or components[].format
  const isLocationHeader =
    (template as any)?.header?.format === "location" ||
    ((template as any)?.components || []).find?.((c: any) => c.type === "HEADER")?.format === "LOCATION";

  const showMediaHeader = hasMediaTemplateHeader(template) && hasMediaHeader;

  const currentLocationData = locationData || { latitude: "", longitude: "", name: "", address: "" };

  const handleMediaSelect = (selectedMedia: Attachment[]) => {
    if (selectedMedia.length > 0) {
      const media = selectedMedia[0];
      let url = media.fileUrl || "";
      if (url.includes("127.0.0.1:5000") || url.includes("localhost:5000")) {
        url = url.replace(/http:\/\/(127\.0\.0\.1|localhost):5000/, "https://api.profiterasoft.com");
      } else if (url.startsWith("/uploads/")) {
        url = `https://api.profiterasoft.com${url}`;
      }
      if (url) {
        onMediaUrlChange(url);
        toast.success("Header media selected");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Body Variables */}
      {variableKeys.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Sparkles className="text-primary" size={16} />
            <p className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Body Variables Mapping
            </p>
          </div>
          <div className="space-y-3">
            {variableKeys.map((key) => {
              const bodyVariables = (template as any)?.body_variables || [];
              const variableDef = bodyVariables.find((v: any) => v.key === key);
              const example = variableDef?.example || "N/A";
              return (
                <VariableRow
                  key={key}
                  varKey={key}
                  example={example}
                  value={variablesMapping[key]}
                  onChange={(val) => onVariableChange(key, val)}
                  mappingOptions={mappingOptions}
                />
              );
            })}
          </div>
          <p className="text-[10px] text-slate-400 italic mt-2 px-1">
            Tip: Choose a contact field for dynamic values or enter static text.
          </p>
        </div>
      )}

      {/* Media Header URL & Media Library Picker */}
      {showMediaHeader && !isCarouselMedia && (
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-(--page-body-bg) rounded-xl border border-slate-100 dark:border-slate-800">
          <Label className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase flex items-center gap-1.5">
            <ImageIcon size={14} className="text-primary" /> Template Header Media
          </Label>

          {mediaUrl ? (
            <div className="relative rounded-xl border border-slate-200 dark:border-(--card-border-color) overflow-hidden bg-white dark:bg-(--dark-body)">
              <div className="flex items-center gap-3 p-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {mediaUrl.match(/\.(mp4|mov|webm)$/i) ? (
                    <video src={mediaUrl} className="w-full h-full object-cover" muted />
                  ) : mediaUrl.match(/\.(pdf|doc|docx)$/i) ? (
                    <FileText size={24} className="text-primary" />
                  ) : (
                    <Image src={mediaUrl} alt="Header Media" width={64} height={64} className="w-full h-full object-cover" unoptimized />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">Media selected</p>
                  <p className="text-[10px] text-slate-400 truncate">{mediaUrl}</p>
                </div>
                <Button
                  type="button"
                  onClick={() => onMediaUrlChange("")}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-500 hover:text-rose-600 transition-colors shrink-0"
                >
                  <X size={14} />
                </Button>
              </div>
              <div className="px-3 pb-3">
                <Button
                  type="button"
                  onClick={() => setIsMediaModalOpen(true)}
                  className="w-full text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10"
                >
                  Replace Media
                </Button>
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 dark:border-(--card-border-color) bg-white/50 dark:bg-(--dark-body) p-6 cursor-pointer transition-colors hover:border-primary/40 hover:bg-primary/5"
              onClick={() => setIsMediaModalOpen(true)}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CloudUpload size={20} className="text-primary" />
              </div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Choose from media library / upload</p>
              <p className="text-[10px] text-slate-400">Select an image, video or document for the header</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-slate-200 dark:bg-(--table-hover)" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">or paste url</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-(--table-hover)" />
          </div>

          <Input
            value={mediaUrl}
            onChange={(e) => onMediaUrlChange(e.target.value)}
            placeholder="https://example.com/media.png"
            className="h-10 rounded-xl bg-white dark:bg-(--dark-body) border-slate-200 dark:border-slate-700 text-xs"
          />

          <MediaSelectionModal
            isOpen={isMediaModalOpen}
            onClose={() => setIsMediaModalOpen(false)}
            onSelect={handleMediaSelect}
          />
        </div>
      )}

      {/* Coupon / Limited Offer */}
      {(isCouponType || isLimitedOffer) && (
        <div className="space-y-4 p-4 bg-slate-50 dark:bg-(--page-body-bg) rounded-lg border border-slate-100 dark:border-(--card-border-color)">
          <div className="flex items-center gap-2 mb-1">
            <Ticket className="text-primary" size={16} />
            <p className="text-sm font-bold text-slate-800 dark:text-white">Coupon Configuration</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 flex flex-col">
              <Label className="text-sm font-bold text-slate-500 flex items-center gap-1.5">
                <Tag size={12} /> Coupon Code
              </Label>
              <Input
                value={couponCode}
                onChange={(e) => onCouponCodeChange(e.target.value)}
                placeholder="e.g. SAVE20"
                className="h-10 rounded-lg bg-white dark:bg-(--dark-body) border-slate-200 dark:border-none"
              />
            </div>
            {isLimitedOffer && (
              <div className="space-y-1.5 flex flex-col">
                <Label className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                  <Timer size={12} /> Expiration (mins)
                </Label>
                <Input
                  type="number"
                  value={offerExpirationMinutes || ""}
                  onChange={(e) =>
                    onOfferExpirationMinutesChange(
                      e.target.value === "" ? "" : parseInt(e.target.value) || 0
                    )
                  }
                  placeholder="e.g. 60"
                  className="h-10 rounded-lg bg-white dark:bg-(--dark-body) border-slate-200 dark:border-none"
                />
                {offerExpirationMinutes && (
                  <p className="text-[10px] text-primary font-medium ml-1 animate-in fade-in slide-in-from-top-1">
                    {formatExpirationTime(offerExpirationMinutes)}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Catalog thumbnail */}
      {isCatalog && (
        <div className="space-y-1.5 p-4 bg-slate-50 dark:bg-slate-800/20 rounded-lg border border-slate-100 dark:border-slate-800">
          <Label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
            <ShoppingBag size={14} className="text-primary" /> Catalog Thumbnail Product
          </Label>
          <CatalogProductPicker
            wabaId={wabaId}
            value={thumbnailProductRetailerId}
            onChange={onThumbnailProductRetailerIdChange}
          />
        </div>
      )}

      {/* Location Header — interactive map */}
      {isLocationHeader && (
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-(--page-body-bg) rounded-lg border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <MapPin className="text-primary" size={16} />
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">Location Header</p>
              <p className="text-xs text-slate-400">
                Search or click the map to pin a location. Coordinates are sent in the message.
              </p>
            </div>
          </div>
          <LocationMapPicker
            value={currentLocationData}
            onChange={(data) => onLocationDataChange?.(data)}
          />
        </div>
      )}

      {/* Carousel Media */}
      {isCarouselMedia && (
        <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800/20 rounded-lg border border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-800 dark:text-white mb-2 uppercase tracking-wider">
            Carousel Cards configuration
          </p>
          <CarouselMediaEditor
            cards={carouselCardsData}
            templateCards={templateCarouselCards}
            onChange={onCarouselCardsDataChange}
          />
        </div>
      )}

      {/* Carousel Product */}
      {isCarouselProduct && (
        <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800/20 rounded-lg border border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-800 dark:text-white mb-2 uppercase tracking-wider">
            Product Carousel configuration
          </p>
          <CarouselProductEditor
            products={carouselProducts}
            templateCards={templateCarouselCards}
            wabaId={wabaId}
            onChange={onCarouselProductsChange}
          />
        </div>
      )}
    </div>
  );
};

export default TemplateConfig;
