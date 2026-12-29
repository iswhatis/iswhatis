import { DEVICE_CATEGORIES } from "@/lib/types";
import { isVariantType } from "@/lib/variants";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BLOCKED_LOCAL = ["test@", "fake@", "asdf@"];
const BLOCKED_DOMAINS = [
  "example.com",
  "example.org",
  "mailinator.com",
  "guerrillamail.com",
  "yopmail.com",
  "10minutemail.com",
  "trashmail.com",
];
const BLOCKED_SNIPPETS = [
  "tempmail",
  "guerrillamail",
  "yopmail",
  "10minutemail",
  "trashmail",
  "mailinator",
];

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email) && email.length <= 254;
}

export function isJunkEmail(email: string): boolean {
  const value = email.trim().toLowerCase();
  if (BLOCKED_LOCAL.some((prefix) => value.startsWith(prefix))) return true;
  const domain = value.split("@")[1] ?? "";
  if (BLOCKED_DOMAINS.includes(domain)) return true;
  if (BLOCKED_SNIPPETS.some((snippet) => value.includes(snippet))) return true;
  if (domain === "example.com" || domain.endsWith(".example.com")) return true;
  if (domain === "example.org" || domain.endsWith(".example.org")) return true;
  return false;
}

export function asTrimmed(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isOwnerVerifiedSource(sourceLabel: string, sourceUrl = ""): boolean {
  return sourceLabel === "Andrew's own tests" && sourceUrl.trim() === "";
}

export function hasAcceptableSource(sourceUrl: string, sourceLabel: string): boolean {
  if (isHttpUrl(sourceUrl)) return true;
  return isOwnerVerifiedSource(sourceLabel, sourceUrl);
}

export function isDeviceCategory(value: string): boolean {
  return (DEVICE_CATEGORIES as string[]).includes(value);
}

export function isAllowedVariantType(value: string): boolean {
  return isVariantType(value);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function uaCategory(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (!ua) return "unknown";
  if (/bot|crawl|spider|slurp|bingpreview/.test(ua)) return "bot";
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/mobi|iphone|android/.test(ua)) return "mobile";
  return "desktop";
}
