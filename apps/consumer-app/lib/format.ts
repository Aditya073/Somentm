export function formatINR(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const s = String(rupees);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const body = rest ? `${rest},${last3}` : last3;
  const p = paise % 100;
  return `₹${body}${p ? '.' + String(p).padStart(2, '0') : ''}`;
}