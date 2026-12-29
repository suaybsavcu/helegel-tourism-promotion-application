/**
 * Builds a `tel:` link from a display phone number.
 *
 * Catalog entries may list several numbers ("444 7 888 / 0 (412) 314 66 66");
 * stripping every non-digit would glue them into one invalid number, so only
 * the first number (before "/", "," or ";") is dialed. A leading "+" is kept
 * so international numbers stay valid. Returns null when no digits remain.
 */
export function telHref(phone: string | undefined | null): string | null {
  if (!phone) return null;
  const first = phone.split(/[\/,;]/)[0].trim();
  const digits = first.replace(/\D/g, '');
  if (!digits) return null;
  return `tel:${first.startsWith('+') ? '+' : ''}${digits}`;
}
