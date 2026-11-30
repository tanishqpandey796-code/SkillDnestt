export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_REGEX = /^\d{10}$/;

export function normalizeEmail(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function sanitizePhoneInput(value) {
    return typeof value === "string" ? value.replace(/\D/g, "").slice(0, 10) : "";
}

export function isValidEmail(value) {
    return EMAIL_REGEX.test(normalizeEmail(value));
}

export function isValidPhone(value) {
    return typeof value === "string" && PHONE_REGEX.test(value.trim());
}
