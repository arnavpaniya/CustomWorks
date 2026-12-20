"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  INDIA_STATES,
  INDIA_CITIES_BY_STATE,
  lookupPincode,
} from "@/lib/india-locations";
import { Loader2, Sparkles, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface IndiaLocationFieldsProps {
  pincode: string;
  state: string;
  city: string;
  onChange: (updates: { pincode?: string; state?: string; city?: string }) => void;
  disabled?: boolean;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  showHelperBadge?: boolean;
}

export default function IndiaLocationFields({
  pincode,
  state,
  city,
  onChange,
  disabled = false,
  className,
  labelClassName,
  inputClassName,
  showHelperBadge = true,
}: IndiaLocationFieldsProps) {
  const [isLoadingPincode, setIsLoadingPincode] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState<string | null>(null);
  const [isCustomCity, setIsCustomCity] = useState(false);

  // Compute available cities for the currently selected state
  const cityOptions = useMemo(() => {
    if (!state || !INDIA_CITIES_BY_STATE[state]) {
      return city ? [city] : [];
    }
    const list = [...INDIA_CITIES_BY_STATE[state]];
    // If a city is already chosen (e.g. from pincode lookup) and not in standard list, prepend it
    if (city && !list.includes(city) && !isCustomCity) {
      list.unshift(city);
    }
    return list;
  }, [state, city, isCustomCity]);

  // Handle pincode entry & auto-detection
  const handlePincodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const cleanPin = rawVal.replace(/\D/g, "").slice(0, 6);
    onChange({ pincode: cleanPin });
    setDetectedLocation(null);

    if (cleanPin.length === 6) {
      setIsLoadingPincode(true);
      try {
        const result = await lookupPincode(cleanPin);
        if (result.success && result.state) {
          setIsCustomCity(false);
          onChange({
            pincode: cleanPin,
            state: result.state,
            city: result.city || "",
          });
          setDetectedLocation(`${result.city ? `${result.city}, ` : ""}${result.state}`);
        }
      } catch {
        // silent fallback
      } finally {
        setIsLoadingPincode(false);
      }
    }
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setIsCustomCity(false);
    const citiesInState = INDIA_CITIES_BY_STATE[newState] || [];
    // If current city is valid in new state, retain it; otherwise pick default or empty
    const newCity = citiesInState.includes(city) ? city : (citiesInState[0] || "");
    onChange({ state: newState, city: newCity });
    setDetectedLocation(null);
  };

  const handleCitySelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "__custom__") {
      setIsCustomCity(true);
      onChange({ city: "" });
    } else {
      setIsCustomCity(false);
      onChange({ city: val });
    }
  };

  const defaultInputCls = cn(
    "h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)] bg-white text-[color:var(--cw-black)] w-full transition-colors",
    inputClassName
  );

  const defaultLabelCls = cn("text-sm font-medium text-[color:var(--cw-black)]", labelClassName);

  return (
    <>
      {/* Pincode Input */}
      <div className={cn("flex flex-col gap-1.5 sm:col-span-2", className)}>
        <div className="flex items-center justify-between">
          <label htmlFor="addr-pincode" className={defaultLabelCls}>
            Pincode
          </label>
          {showHelperBadge && !detectedLocation && !isLoadingPincode && (
            <span className="text-[11px] text-[#71717A] flex items-center gap-1 font-mono">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              Auto-fills City & State
            </span>
          )}
          {isLoadingPincode && (
            <span className="text-[11px] text-amber-600 flex items-center gap-1 font-mono animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" />
              Checking PIN...
            </span>
          )}
          {detectedLocation && !isLoadingPincode && (
            <span className="text-[11px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1 font-mono">
              <Check className="w-3 h-3 text-emerald-600" />
              Auto-filled
            </span>
          )}
        </div>
        <div className="relative">
          <input
            id="addr-pincode"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="e.g. 560001"
            value={pincode}
            onChange={handlePincodeChange}
            disabled={disabled}
            className={cn(defaultInputCls, "font-mono tracking-wider")}
          />
        </div>
      </div>

      {/* State Dropdown */}
      <div className={cn("flex flex-col gap-1.5 sm:col-span-1", className)}>
        <label htmlFor="addr-state" className={defaultLabelCls}>
          State
        </label>
        <div className="relative">
          <select
            id="addr-state"
            value={state || ""}
            onChange={handleStateChange}
            disabled={disabled}
            className={cn(defaultInputCls, "appearance-none pr-8 cursor-pointer")}
          >
            <option value="" disabled>
              Select State
            </option>
            {INDIA_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* City Dropdown / Custom City Input */}
      <div className={cn("flex flex-col gap-1.5 sm:col-span-1", className)}>
        <div className="flex items-center justify-between">
          <label htmlFor="addr-city" className={defaultLabelCls}>
            City / District
          </label>
          {isCustomCity ? (
            <button
              type="button"
              onClick={() => setIsCustomCity(false)}
              className="text-[11px] text-indigo-600 hover:underline font-medium"
            >
              Select from list
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsCustomCity(true);
                onChange({ city: "" });
              }}
              className="text-[11px] text-neutral-500 hover:text-neutral-800 font-medium"
            >
              Other city?
            </button>
          )}
        </div>

        {isCustomCity ? (
          <input
            id="addr-city"
            type="text"
            placeholder="Enter city or town name"
            value={city}
            onChange={(e) => onChange({ city: e.target.value })}
            disabled={disabled}
            className={defaultInputCls}
            autoFocus
          />
        ) : (
          <div className="relative">
            <select
              id="addr-city"
              value={city || ""}
              onChange={handleCitySelectChange}
              disabled={disabled || !state}
              className={cn(
                defaultInputCls,
                "appearance-none pr-8 cursor-pointer",
                !state && "opacity-60 cursor-not-allowed bg-neutral-50"
              )}
            >
              <option value="" disabled>
                {state ? "Select City" : "Select State First"}
              </option>
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__custom__">+ Other / Enter City Manually</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
