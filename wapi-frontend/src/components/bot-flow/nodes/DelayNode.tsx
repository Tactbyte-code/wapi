/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Switch } from "@/src/elements/ui/switch";
import { useReactFlow } from "@xyflow/react";
import { Clock, Calendar, MessageSquareOff } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";

export function DelayNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                [field]: value
              }
            }
          : node
      )
    );
  };

  const unit = data.delay_unit || (data.delay_value !== undefined ? "days" : (data.delay_ms >= 86400000 ? "days" : data.delay_ms >= 3600000 ? "hours" : "days"));
  const value = data.delay_value !== undefined ? data.delay_value : (
    unit === "days" ? (data.delay_ms ? Math.round(data.delay_ms / 86400000) : 2) :
    unit === "hours" ? (data.delay_ms ? Math.round(data.delay_ms / 3600000) : 24) :
    unit === "minutes" ? (data.delay_ms ? Math.round(data.delay_ms / 60000) : 30) :
    2
  );

  const sendAtTime = data.send_at_time || "";
  const cancelOnReply = data.cancel_on_reply !== false;

  const handleValueChange = (newVal: number | string) => {
    const num = newVal === "" ? "" : parseFloat(String(newVal));
    updateNodeData("delay_value", num);
    if (typeof num === "number" && !isNaN(num)) {
      let multiplier = 1000;
      if (unit === "minutes") multiplier = 60 * 1000;
      else if (unit === "hours") multiplier = 60 * 60 * 1000;
      else if (unit === "days") multiplier = 24 * 60 * 60 * 1000;
      updateNodeData("delay_ms", num * multiplier);
    }
  };

  const handleUnitChange = (newUnit: string) => {
    updateNodeData("delay_unit", newUnit);
    const num = typeof value === "number" ? value : 1;
    let multiplier = 1000;
    if (newUnit === "minutes") multiplier = 60 * 1000;
    else if (newUnit === "hours") multiplier = 60 * 60 * 1000;
    else if (newUnit === "days") multiplier = 24 * 60 * 60 * 1000;
    updateNodeData("delay_ms", num * multiplier);
  };

  const applyPreset = (presetValue: number, presetUnit: string) => {
    updateNodeData("delay_value", presetValue);
    updateNodeData("delay_unit", presetUnit);
    let multiplier = 1000;
    if (presetUnit === "minutes") multiplier = 60 * 1000;
    else if (presetUnit === "hours") multiplier = 60 * 60 * 1000;
    else if (presetUnit === "days") multiplier = 24 * 60 * 60 * 1000;
    updateNodeData("delay_ms", presetValue * multiplier);
  };

  return (
    <BaseNode
      id={id}
      title="Wait Timer (Drip Delay)"
      icon={<Clock size={18} />}
      iconBgColor="bg-emerald-800"
      iconColor="text-white"
      borderColor="border-emerald-200"
      handleColor="bg-emerald-500!"
    >
      <div className="space-y-3">
        <NodeField label="Wait Duration">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={value}
              onFocus={() => setTouched(true)}
              onChange={(e) => handleValueChange(e.target.value)}
              className="h-9 w-20 text-sm font-semibold bg-gray-50 border-gray-200 focus:bg-white dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              min={1}
            />
            <select
              value={unit}
              onChange={(e) => handleUnitChange(e.target.value)}
              className="h-9 flex-1 text-xs font-semibold rounded-md border border-gray-200 bg-white dark:bg-(--page-body-bg) dark:border-(--card-border-color) px-2"
            >
              <option value="days">Days (Drip)</option>
              <option value="hours">Hours</option>
              <option value="minutes">Minutes</option>
            </select>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <button
              type="button"
              onClick={() => applyPreset(1, "days")}
              className={`px-2 py-0.5 text-[10px] rounded-full border transition-all ${
                unit === "days" && value === 1
                  ? "bg-emerald-500 text-white border-emerald-600 font-bold"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              1 Day
            </button>
            <button
              type="button"
              onClick={() => applyPreset(2, "days")}
              className={`px-2 py-0.5 text-[10px] rounded-full border transition-all ${
                unit === "days" && value === 2
                  ? "bg-emerald-500 text-white border-emerald-600 font-bold shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              ★ 2 Days (Alternate Day)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(3, "days")}
              className={`px-2 py-0.5 text-[10px] rounded-full border transition-all ${
                unit === "days" && value === 3
                  ? "bg-emerald-500 text-white border-emerald-600 font-bold"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              3 Days
            </button>
          </div>
        </NodeField>

        {/* Preferred Dispatch Time (Business Hours) */}
        {unit === "days" && (
          <NodeField label="Preferred Delivery Time (Optional)">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <Input
                type="time"
                value={sendAtTime}
                onChange={(e) => updateNodeData("send_at_time", e.target.value)}
                placeholder="10:00"
                className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5">Sends at this time on the scheduled day (e.g. 10:00 AM)</p>
          </NodeField>
        )}

        {/* Smart Stop on Contact Reply Toggle */}
        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <span className="text-[11px] font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
              <MessageSquareOff className="w-3 h-3 text-emerald-600" />
              <span>Cancel if user replies</span>
            </span>
            <p className="text-[10px] text-gray-400 leading-tight">
              Stops sequence if customer replies
            </p>
          </div>
          <Switch
            checked={cancelOnReply}
            onCheckedChange={(checked) => updateNodeData("cancel_on_reply", checked)}
          />
        </div>
      </div>
    </BaseNode>
  );
}
