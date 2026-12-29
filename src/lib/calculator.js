export const standardCredit = { percent: 40, months: 24 };
const shortCredit = { percent: 50, months: 12 };

// Prices in AZN and the in-house financing terms for each layout.
const apartmentPlans = [
  { rooms: 2, area: 82.10, price: 233985, ...shortCredit },
  { rooms: 2, area: 89.12, price: 231712, ...standardCredit },
  { rooms: 3, area: 90.65, price: 240222.50, ...standardCredit },
  { rooms: 3, area: 96.66, price: 275481, ...shortCredit },
  { rooms: 3, area: 113.10, price: 282750, ...standardCredit },
  { rooms: 3, area: 114.95, price: 287375, ...standardCredit },
  { rooms: 3, area: 116.35, price: 296692.50, ...standardCredit },
  { rooms: 3, area: 119.98, price: 299950, ...standardCredit },
  { rooms: 3, area: 138.30, price: 331920, ...standardCredit },
];

export function apartmentCreditPlan(apartment) {
  if (!apartment) return null;
  const area = Number(String(apartment.area).replace(",", "."));
  return apartmentPlans.find((row) => row.rooms === apartment.rooms && row.area === area) ?? null;
}

export function creditDownPayment(price, percent = standardCredit.percent) {
  const total = Number(price);
  if (!Number.isFinite(total) || total <= 0) return null;
  // Work in qəpik so an odd last digit rounds correctly at 50%.
  const totalQepik = Math.round(total * 100);
  return Math.round(totalQepik * percent / 100) / 100;
}

export function calculatePayment(price, downPayment, months) {
  const values = [price, downPayment, months];
  if (values.some((value) => value === "" || value === null || !Number.isFinite(Number(value)))) return null;
  const [total, down, term] = values.map(Number);
  if (total <= 0 || down < 0 || down > total || !Number.isInteger(term) || term <= 0) return null;
  const remaining = total - down;
  const monthly = remaining / term;
  // The sales table rounds only the quoted monthly amount down to whole AZN.
  return { remaining, monthly, quotedMonthly: Math.floor(monthly), percent: Math.round(down / total * 100), months: term };
}
