export function computeUpcACheckDigit(twelveOrEleven: string): string | null {
  const digits = twelveOrEleven.replace(/\D/g, "");
  if (digits.length !== 11 && digits.length !== 12) return null;
  const base = digits.slice(0, 11);
  let oddSum = 0;
  let evenSum = 0;
  for (let i = 0; i < 11; i++) {
    const n = Number(base[i]);
    if (i % 2 === 0) oddSum += n;
    else evenSum += n;
  }
  const total = oddSum * 3 + evenSum;
  const check = (10 - (total % 10)) % 10;
  return String(check);
}

export function isValidUpcA(code: string): boolean {
  const digits = code.replace(/\D/g, "");
  if (digits.length !== 12) return false;
  return computeUpcACheckDigit(digits.slice(0, 11)) === digits[11];
}
