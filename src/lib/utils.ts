import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Fusionne des classes Tailwind sans doublons (convention shadcn/ui, utilisée par les composants 21st.dev). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
