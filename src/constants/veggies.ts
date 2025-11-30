import type { VeggieType } from "../types/game";

export const VEGGIES: VeggieType[] = [
  "chilli",
  "lettuce",
  "carrot",
  "corn",
  "onion",
  "tomato",
];

export const COLORS: Record<VeggieType, string> = {
  chilli:
    "bg-red-100 text-red-600 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-800",
  lettuce:
    "bg-green-100 text-green-600 border-green-300 dark:bg-green-900/40 dark:text-green-200 dark:border-green-800",
  carrot:
    "bg-orange-100 text-orange-600 border-orange-300 dark:bg-orange-900/40 dark:text-orange-200 dark:border-orange-800",
  corn: "bg-yellow-100 text-yellow-600 border-yellow-300 dark:bg-yellow-900/40 dark:text-yellow-200 dark:border-yellow-800",
  onion:
    "bg-purple-100 text-purple-600 border-purple-300 dark:bg-purple-900/40 dark:text-purple-200 dark:border-purple-800",
  tomato:
    "bg-rose-100 text-rose-600 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-800",
};

export const ICONS: Record<VeggieType, string> = {
  chilli: "🌶️",
  lettuce: "🥬",
  carrot: "🥕",
  corn: "🌽",
  onion: "🧅",
  tomato: "🍅",
};

export const PLAYER_COLORS = [
  {
    normal: "bg-indigo-500 text-white",
    light: "bg-indigo-100 text-indigo-700",
    dark: "bg-indigo-900 text-indigo-100",
    border: "border-indigo-400",
    ring: "ring-indigo-200",
  },
  {
    normal: "bg-rose-500 text-white",
    light: "bg-rose-100 text-rose-700",
    dark: "bg-rose-900 text-rose-100",
    border: "border-rose-400",
    ring: "ring-rose-200",
  },
  {
    normal: "bg-emerald-600 text-white",
    light: "bg-emerald-100 text-emerald-700",
    dark: "bg-emerald-900 text-emerald-100",
    border: "border-emerald-400",
    ring: "ring-emerald-200",
  },
  {
    normal: "bg-amber-500 text-white",
    light: "bg-amber-100 text-amber-800",
    dark: "bg-amber-900 text-amber-100",
    border: "border-amber-400",
    ring: "ring-amber-200",
  },
  {
    normal: "bg-cyan-600 text-white",
    light: "bg-cyan-100 text-cyan-700",
    dark: "bg-cyan-900 text-cyan-100",
    border: "border-cyan-400",
    ring: "ring-cyan-200",
  },
  {
    normal: "bg-fuchsia-600 text-white",
    light: "bg-fuchsia-100 text-fuchsia-700",
    dark: "bg-fuchsia-900 text-fuchsia-100",
    border: "border-fuchsia-400",
    ring: "ring-fuchsia-200",
  },
];

export const TURN_DURATION = 180; // 3 minutes in seconds
