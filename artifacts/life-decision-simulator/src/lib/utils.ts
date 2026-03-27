import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const extractJSON = (text: string): any => {
  try {
    // Attempt direct parse
    return JSON.parse(text);
  } catch (e) {
    // Attempt to extract JSON from markdown formatting if model wrapped it
    const match = text.match(/\[\s*\{.*\}\s*\]/s) || text.match(/\{\s*".*\}\s*/s);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (innerE) {
        throw new Error("Failed to parse extracted JSON");
      }
    }
    throw new Error("No JSON found in response");
  }
};
