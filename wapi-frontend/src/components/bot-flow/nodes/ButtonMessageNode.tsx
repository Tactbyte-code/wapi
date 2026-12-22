/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { CheckSquare, Plus, X, Upload, Image as ImageIcon, Film, FileText, Music } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import { toast } from "sonner";
import Image from "next/image";
import { cn } from "@/src/lib/utils";

const MEDIA_TYPES = [
  { value: "image", label: "Image", icon: <ImageIcon className="h-3.5 w-3.5" />, accept: "image/*", placeholder: "https://example.com/banner.png" },
  { value: "video", label: "Video", icon: <Film className="h-3.5 w-3.5" />, accept: "video/*", placeholder: "https://example.com/video.mp4" },
  { value: "document", label: "Document", icon: <FileText className="h-3.5 w-3.5" />, accept: ".pdf,.doc,.docx,.xls,.xlsx,application/*", placeholder: "https://example.com/brochure.pdf" },
  { value: "audio", label: "Audio", icon: <Music className="h-3.5 w-3.5" />, accept: "audio/*", placeholder: "https://example.com/audio.mp3" },
];

export function ButtonMessageNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [createAttachment] = useCreateAttachmentMutation();
  const [touched, setTouched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentMediaType = data.mediaType || "image";
  const activeMediaConfig = MEDIA_TYPES.find((m) => m.value === currentMediaType) || MEDIA_TYPES[0];

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) => nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, [field]: value } } : node)));
  };

  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(data.mediaUrl || null);

  const handleMediaTypeChange = (typeVal: string) => {
    if (!touched) setTouched(true);
    updateNodeData("mediaType", typeVal);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Set local preview immediately without affecting node data
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("attachments", file);

      const result = await createAttachment(formData).unwrap();
      const serverUrl = result?.data?.[0]?.fileUrl || result?.[0]?.fileUrl;

      if (serverUrl) {
        updateNodeData("mediaUrl", serverUrl);
        updateNodeData("mediaType", currentMediaType);
        setPreviewUrl(serverUrl);
        toast.success(`${activeMediaConfig.label} uploaded successfully`);
      }
    } catch {
      toast.error(`Failed to upload ${activeMediaConfig.label.toLowerCase()} to server`);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (data.buttons && Array.isArray(data.buttons)) {
      const needsUpdate = data.buttons.some((btn: any, i: number) => btn.value !== `btn_${i + 1}`);
      if (needsUpdate) {
        const updatedButtons = data.buttons.map((btn: any, i: number) => ({
          ...btn,
          value: `btn_${i + 1}`,
        }));
        // eslint-disable-next-line react-hooks/set-state-in-effect
        updateNodeData("buttons", updatedButtons);
      }
    }
  }, [data.buttons?.length]);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.message || !data.message.trim()) errors.push("Message text is required");
    if (!data.buttons || data.buttons.length === 0) errors.push("At least one button is required");
    data.buttons?.forEach((btn: any, i: number) => {
      if (!btn.text) errors.push(`Button ${i + 1} text is required`);
    });
  }

  const addButton = () => {
    if (!touched) setTouched(true);
    const buttons = data.buttons || [];
    if (buttons.length < 3) {
      const newButtonIndex = buttons.length + 1;
      updateNodeData("buttons", [...buttons, { text: "", value: `btn_${newButtonIndex}` }]);
    }
  };

  const removeButton = (index: number) => {
    const buttons = data.buttons || [];
    const filteredButtons = buttons.filter((_: any, i: number) => i !== index);
    const updatedButtons = filteredButtons.map((btn: any, i: number) => ({
      ...btn,
      value: `btn_${i + 1}`,
    }));
    updateNodeData("buttons", updatedButtons);
  };

  const updateButton = (index: number, field: string, value: string) => {
    if (!touched) setTouched(true);
    if (field === "value") return;

    const buttons = data.buttons || [];
    const newButtons = [...buttons];
    newButtons[index] = { ...newButtons[index], [field]: value };
    updateNodeData("buttons", newButtons);
  };

  return (
    <BaseNode id={id} title="Quick Reply" icon={<CheckSquare size={18} />} iconBgColor="bg-emerald-600" iconColor="text-white" borderColor="border-emerald-200" handleColor="bg-emerald-500!" errors={errors} showOutHandle={false}>
      <NodeField label="Header Media (optional)">
        <div className="space-y-2">
          {/* Media Type Selector */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-gray-100/70 dark:bg-(--page-body-bg) rounded-lg border border-gray-200/50 dark:border-(--card-border-color)">
            {MEDIA_TYPES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => handleMediaTypeChange(m.value)}
                className={cn(
                  "flex items-center justify-center gap-1 py-1.5 px-1 rounded-md text-[10px] font-bold transition-all",
                  currentMediaType === m.value
                    ? "bg-white dark:bg-(--card-color) text-emerald-600 dark:text-emerald-400 shadow-xs border border-gray-200/60 dark:border-(--card-border-color)"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                )}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          <Label className="text-[10px] font-medium text-muted-foreground flex items-center justify-between">
            {uploading ? <span className="text-blue-500 animate-pulse">Uploading {activeMediaConfig.label}...</span> : `${activeMediaConfig.label} URL or Upload`}
          </Label>

          <div className="flex gap-2">
            <Input
              value={data.mediaUrl || ""}
              onChange={(e) => {
                updateNodeData("mediaUrl", e.target.value);
                setPreviewUrl(e.target.value);
              }}
              placeholder={activeMediaConfig.placeholder}
              className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color) flex-1"
            />
            <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 hover:border-emerald-500 hover:text-emerald-600" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <Upload size={14} className="text-gray-500" />
            </Button>
            <Input unstyled type="file" ref={fileInputRef} className="hidden" accept={activeMediaConfig.accept} onChange={handleFileChange} />
          </div>

          {previewUrl && (
            <div className="relative group rounded-lg overflow-hidden border border-gray-100 bg-gray-50 dark:bg-(--page-body-bg) dark:border-(--card-border-color) mt-2 shadow-inner">
              <div className="relative w-full aspect-video flex items-center justify-center overflow-hidden">
                {currentMediaType === "image" && (
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://placehold.co/600x400?text=Invalid+Asset";
                    }}
                    width={100}
                    height={100}
                    unoptimized
                  />
                )}

                {currentMediaType === "video" && (
                  <div className="relative w-full h-full flex items-center justify-center bg-slate-900">
                    <Film className="h-10 w-10 text-violet-400 opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-lg">
                        <div className="w-0 h-0 border-t-6 border-t-transparent border-l-10 border-l-white border-b-6 border-b-transparent ml-1" />
                      </div>
                    </div>
                  </div>
                )}

                {currentMediaType === "document" && (
                  <div className="flex flex-col items-center gap-2 p-4 text-center">
                    <div className="p-3 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
                      <FileText size={28} />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
                      {previewUrl.split("/").pop() || "Document Attached"}
                    </span>
                  </div>
                )}

                {currentMediaType === "audio" && (
                  <div className="flex flex-col items-center gap-2 p-4 text-center">
                    <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Music size={28} />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
                      {previewUrl.split("/").pop() || "Audio Note Attached"}
                    </span>
                  </div>
                )}

                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => {
                    updateNodeData("mediaUrl", "");
                    setPreviewUrl(null);
                  }}
                >
                  <X size={12} />
                </Button>
              </div>
            </div>
          )}
        </div>
      </NodeField>

      <NodeField label="Message Text" required error={(touched || data.forceValidation) && !data.message?.trim() ? "Message text is required" : ""}>
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          <span className="text-[10px] text-gray-500 font-medium">Insert Variable:</span>
          {[
            { label: "Name", val: "{{name}}" },
            { label: "Phone", val: "{{phone}}" },
            { label: "Customer Name", val: "{{customer_name}}" }
          ].map(v => (
            <button
              key={v.val}
              type="button"
              onClick={() => {
                const current = data.message || "";
                updateNodeData("message", current + (current ? " " : "") + v.val);
              }}
              className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors font-medium cursor-pointer"
            >
              + {v.label}
            </button>
          ))}
        </div>
        <Textarea placeholder="Enter the main message text... Use {{name}} for customer's name" value={data.message || ""} onFocus={() => setTouched(true)} onChange={(e) => updateNodeData("message", e.target.value)} className="min-h-20 resize-none text-sm bg-gray-50 border-gray-200 focus:bg-white dark:bg-(--page-body-bg) dark:border-(--card-border-color) dark:focus:bg-(--page-body-bg)" />
        <div className="mt-1 flex justify-between items-center text-[10px] text-gray-400">
          <span>Tip: Dynamic variables like <code className="text-emerald-600 font-mono">{"{{name}}"}</code> are replaced with customer data.</span>
          <span>{data.message?.length || 0}/1024</span>
        </div>
      </NodeField>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Choice Buttons</Label>
          <span className="text-[10px] font-medium text-gray-400">{data.buttons?.length || 0} / 3</span>
        </div>

        {(data.buttons || []).map((btn: any, index: number) => (
          <div key={index} className="relative group rounded-lg border border-gray-100 bg-gray-50/50 p-3 pt-6 dark:bg-(--card-color) dark:border-(--card-border-color)">
            <Handle type="source" id={`src-btn-${index}`} position={Position.Right} style={{ top: "50%" }} className="w-3! h-3! bg-emerald-500! border-2! border-white! dark:border-(--card-border-color)! shadow-sm z-50" />

            <Button variant="ghost" size="icon" onClick={() => removeButton(index)} className="absolute -right-1.5 -top-2 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
              <X size={12} />
            </Button>
            <div className="absolute left-3 top-2 text-[10px] font-bold text-gray-400 uppercase tracking-tight">Option {index + 1}</div>

            <div className="space-y-2">
              <div>
                <Input value={btn.text} onFocus={() => setTouched(true)} onChange={(e) => updateButton(index, "text", e.target.value)} placeholder="Button Label (Quick choice)" className="h-8 text-xs bg-white dark:bg-(--page-body-bg)" maxLength={20} />
              </div>
            </div>
          </div>
        ))}

        {(!data.buttons || data.buttons.length < 3) && (
          <Button onClick={addButton} variant="outline" className="w-full h-9 border-dashed border-gray-200 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:border-dark-accent dark:text-emerald-500 dark:hover:bg-emerald-900/10 text-[11px] font-semibold">
            <Plus className="mr-1.5 h-3 w-3" /> Add Quick Option
          </Button>
        )}
      </div>
    </BaseNode>
  );
}
