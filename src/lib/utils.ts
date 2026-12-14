import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(price);
}

export function formatTimeSlot(start: string, end: string): string {
  const cleanStart = start.slice(0, 5);
  const cleanEnd = end.slice(0, 5);
  return `${cleanStart} - ${cleanEnd}`;
}
