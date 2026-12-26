"use client";

import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetIsDemoModeQuery } from "@/src/redux/api/authApi";
import { DynamicLogoProps } from "@/src/types/auth";
import Image from "next/image";

import { getUrlWithBasePath } from "@/src/utils";

const API_URL = process.env.NEXT_PUBLIC_STORAGE_URL ?? "";

const resolveUrl = (url?: string): string => {
  if (!url || url.length <= 0) return getUrlWithBasePath("/assets/logos/logo3.png");
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return getUrlWithBasePath(url);
  }
  const cleanUrl = url.replace(/\\/g, "/").startsWith("/") ? url.replace(/\\/g, "/") : `/${url.replace(/\\/g, "/")}`;
  const baseUrl = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;
  return getUrlWithBasePath(`${baseUrl}${cleanUrl}`);
};

export const DynamicLogo = ({ width = 200, height = 56, className = "h-14 w-auto object-contain", skeletonClassName = "h-14 w-48 animate-pulse bg-transparent" }: DynamicLogoProps) => {
  const { data: demoModeRes, isLoading } = useGetIsDemoModeQuery();

  if (isLoading) {
    return <Skeleton className={skeletonClassName} />;
  }

  // const logoUrl = resolveUrl(demoModeRes?.logo_dark_url);
  const logoUrl = "https://res.cloudinary.com/dktrslkke/image/upload/v1796719599/wazlly_no_bg_light_xoneez.png";

  return <Image src={logoUrl} alt="App Logo" width={width} height={height} className={className} unoptimized priority />;
};
