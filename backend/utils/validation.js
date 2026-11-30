const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{10}$/;

function normalizeEmail(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function isValidEmail(value) {
    return EMAIL_REGEX.test(normalizeEmail(value));
}

function isValidPhone(value) {
    return typeof value === "string" && PHONE_REGEX.test(value.trim());
}

module.exports = {
    EMAIL_REGEX,
    PHONE_REGEX,
    normalizeEmail,
    isValidEmail,
    isValidPhone
};
