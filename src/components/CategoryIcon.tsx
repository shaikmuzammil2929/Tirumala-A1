"use client";

import {
  Armchair,
  BedDouble,
  Building2,
  Camera,
  Car,
  ClipboardCheck,
  Columns3,
  Crown,
  Flame,
  Flower,
  Flower2,
  Gift,
  Lightbulb,
  Music,
  Sofa,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Flower2,
  Crown,
  BedDouble,
  Car,
  UtensilsCrossed,
  Camera,
  Flame,
  Gift,
  Building2,
  Sparkles,
  Music,
  Flower,
  Sofa,
  Columns3,
  Armchair,
  Lightbulb,
  ClipboardCheck,
};

export function CategoryIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
}
