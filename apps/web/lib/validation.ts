/** Normalise a Nigerian phone number to E.164 (+234XXXXXXXXXX). Returns null if invalid. */
export function normaliseNgPhone(input: string): string | null {
  const d = input.replace(/[\s()-]/g, "");
  let national: string;
  if (/^\+234\d{10}$/.test(d)) national = d.slice(4);
  else if (/^234\d{10}$/.test(d)) national = d.slice(3);
  else if (/^0\d{10}$/.test(d)) national = d.slice(1);
  else if (/^\d{10}$/.test(d)) national = d;
  else return null;
  return /^[789]\d{9}$/.test(national) ? "+234" + national : null;
}
export const isValidOtp = (v: string) => /^\d{6}$/.test(v);
export const isValidName = (v: string) => v.trim().length >= 2;
