export function formatAdminPhone(value) {
  if (value == null || !String(value).trim()) return "—";
  const text = String(value).trim();
  if (text.startsWith("+")) return text;
  const digits = text.replace(/\D/g, "");
  if (digits.length === 10) return "+91 " + digits;
  if (digits.length === 12 && digits.startsWith("91")) return "+91 " + digits.slice(2);
  return text;
}
