"use client";

import {
  Briefcase,
  Building,
  CarFront,
  Factory,
  GraduationCap,
  HandHeart,
  House,
  Landmark,
  LayoutDashboard,
  Scale,
  Shapes,
  ShoppingBag,
  Stethoscope,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { PresetIconKey } from "@/data/webConceptPresets";

export const PRESET_ICONS: Record<PresetIconKey, LucideIcon> = {
  saas: LayoutDashboard,
  korporat: Factory,
  agensi: Briefcase,
  klinik: Stethoscope,
  kuliner: UtensilsCrossed,
  ritel: ShoppingBag,
  properti: House,
  fintech: Landmark,
  edukasi: GraduationCap,
  hukum: Scale,
  otomotif: CarFront,
  sosial: HandHeart,
  kustom: Shapes,
};

export const FALLBACK_ICON: LucideIcon = Building;

/** Pilih kelas sesuai mode pratinjau desktop / mobile. */
export function dm(desktop: boolean, desktopClass: string, mobileClass: string): string {
  return desktop ? desktopClass : mobileClass;
}
