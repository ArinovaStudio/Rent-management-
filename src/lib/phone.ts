// Indian numbers: 10 digits, with an optional +91 or 0 in front, empty is allowed
export const typedPhone = (v: string) => v.replace(/[^\d+\s-]/g, "").slice(0, 18);
export const validPhone = (v: string) => !v.trim() || /^(\+91|0)?\d{10}$/.test(v.replace(/[\s-]/g, ""));
export const PHONE_ERROR = "Phone numbers need 10 digits (+91 or 0 in front is fine).";
