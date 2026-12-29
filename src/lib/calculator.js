export const standardCredit = { percent: 40, months: 24 };
const shortCredit = { percent: 50, months: 12 };

// The sales table specifies the monthly amount separately from the total price.
const apartmentPlans = [
  { rooms: 2, area: 82.10, price: 233985, monthly: 9749, ...shortCredit },
  { rooms: 2, area: 89.12, price: 231712, monthly: 5792, ...standardCredit },
  { rooms: 3, area: 90.65, price: 240222.50, monthly: 6005, ...standardCredit },
  { rooms: 3, area: 96.66, price: 275481, monthly: 11478, ...shortCredit },
  { rooms: 3, area: 113.10, price: 282750, monthly: 7068, ...standardCredit },
  { rooms: 3, area: 114.95, price: 287375, monthly: 7184, ...standardCredit },
  { rooms: 3, area: 116.35, price: 296692.50, monthly: 7417, ...standardCredit },
  { rooms: 3, area: 119.98, price: 299950, monthly: 7498, ...standardCredit },
  { rooms: 3, area: 138.30, price: 331920, monthly: 8298, ...standardCredit },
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

export function calculatePayment(price, downPayment, months, plan = null) {
  const values = [price, downPayment, months];
  if (values.some((value) => value === "" || value === null || !Number.isFinite(Number(value)))) return null;
  const [total, down, term] = values.map(Number);
  if (total <= 0 || down < 0 || down > total || !Number.isInteger(term) || term <= 0) return null;
  const remaining = total - down;
  const matchesPlan = plan && total === plan.price && term === plan.months &&
    down === creditDownPayment(total, plan.percent);
  const monthly = matchesPlan ? plan.monthly : remaining / term;
  return { remaining, monthly, percent: Math.round(down / total * 100), months: term };
}

// Round only for display. Subtract the displayed amounts so two half-manat
// instalments never add up to one manat more than the apartment price.
export function wholeManatAmounts(price, downPayment, result) {
  const total = price === "" || price == null ? "" : Math.round(price);
  const down = downPayment === null ? "" : Math.round(downPayment);
  return {
    price: total,
    downPayment: down,
    remaining: result ? total - down : null,
    monthly: result ? Math.round(result.monthly) : null,
  };
}
