import test from "node:test";
import assert from "node:assert/strict";
import { csvCell } from "../src/lib/csv.js";
import { normalizePhoneDigits, formatLocalPhone, isValidLocalPhone } from "../src/lib/phone.js";
import { apartmentCreditPlan, calculatePayment, creditDownPayment, wholeManatAmounts } from "../src/lib/calculator.js";
import { withOfficeWhatsApp, withPublicContacts } from "../src/lib/publicContacts.js";
import { validateContent } from "../src/lib/contentValidation.js";
import { createLeadLimiter, leadClient } from "../src/lib/leadLimit.js";
import { readJsonBody, BodyTooLarge } from "../src/lib/requestBody.js";
import { createSession, verifySession } from "../src/lib/session.js";
import * as defaults from "../src/data/mock.js";

test("CSV formula-like and control-prefixed cells are text; quoting survives", () => {
  for (const value of ["=1+1", "+1+1", "-1+1", "@SUM(A1)", " \t=2", "\ttext", "\r=2", "\n=2"]) {
    assert.ok(csvCell(value).startsWith("\"'"), JSON.stringify(value));
  }
  assert.equal(csvCell('a,"b"\nc'), '"a,""b""\nc"');
  assert.equal(csvCell(null), '""');
  assert.equal(csvCell("normal"), '"normal"');
});

test("phone normalization preserves excess digits for rejection", () => {
  for (const input of ["501234567", "+994 50 123 45 67", "0501234567"]) {
    assert.equal(normalizePhoneDigits(input), "501234567");
    assert.ok(isValidLocalPhone(normalizePhoneDigits(input)));
  }
  const extra = normalizePhoneDigits("+994 50 123 45 678");
  assert.equal(extra, "5012345678");
  assert.equal(isValidLocalPhone(extra), false);
  assert.equal(formatLocalPhone(extra).replaceAll(" ", ""), extra);
  assert.equal(isValidLocalPhone("221234567"), false);
});

test("calculator recalculates and rejects invalid bounds", () => {
  assert.equal(Math.round(calculatePayment(250000, 37000, 36).monthly), 5917);
  assert.equal(calculatePayment(100, 100, 1).monthly, 0);
  for (const values of [[0,0,1], ["",0,1], [100,101,1], [100,-1,1], [100,0,0], [100,0,1.5], [Infinity,0,1], [100,0,""]]) {
    assert.equal(calculatePayment(...values), null, JSON.stringify(values));
  }
});

test("apartment prices and in-house credit terms match all nine sales quotes", () => {
  for (const [rooms, area, rate, total, percent, down, months, monthly] of [
    [2, "82.10", 2850, 233985, 50, 116992.50, 12, 9749],
    [2, "89.12", 2600, 231712, 40, 92684.80, 24, 5792],
    [3, "90.65", 2650, 240222.50, 40, 96089, 24, 6005],
    [3, "96.66", 2850, 275481, 50, 137740.50, 12, 11478],
    [3, "113.10", 2500, 282750, 40, 113100, 24, 7068],
    [3, "114.95", 2500, 287375, 40, 114950, 24, 7184],
    [3, "116.35", 2550, 296692.50, 40, 118677, 24, 7417],
    [3, "119.98", 2500, 299950, 40, 119980, 24, 7498],
    [3, "138.30", 2400, 331920, 40, 132768, 24, 8298],
  ]) {
    const plan = apartmentCreditPlan({ rooms, area });
    assert.equal(plan.price, total, area);
    assert.equal(plan.percent, percent, area);
    assert.equal(plan.months, months, area);
    assert.equal(Math.round(Number(area) * 100) * rate, total * 100, area);
    const initial = creditDownPayment(plan.price, plan.percent);
    assert.equal(initial, down, area);
    const result = calculatePayment(plan.price, initial, plan.months, plan);
    assert.equal(result.percent, percent, area);
    assert.equal(result.remaining, total - down, area);
    assert.equal(result.monthly, monthly, area);
    const display = wholeManatAmounts(plan.price, initial, result);
    assert.equal(display.price, Math.round(total), area);
    assert.equal(display.downPayment, Math.round(down), area);
    assert.equal(display.downPayment + display.remaining, display.price, area);
    assert.equal(display.monthly, monthly, area);
  }
});

test("show whole manat amounts without changing the underlying credit calculation", () => {
  const plan = apartmentCreditPlan({ rooms: 2, area: "89.12" });
  const down = creditDownPayment(plan.price, plan.percent);
  const result = calculatePayment(plan.price, down, plan.months, plan);
  assert.deepEqual(wholeManatAmounts(plan.price, down, result), {
    price: 231712, downPayment: 92685, remaining: 139027, monthly: 5792,
  });
  assert.equal(result.remaining, 139027.20);
  assert.equal(wholeManatAmounts(plan.price, down, calculatePayment(plan.price, down, 24)).monthly, 5793);
  assert.deepEqual(wholeManatAmounts("", null, null), {
    price: "", downPayment: "", remaining: null, monthly: null,
  });
});

test("the sales quote applies only while the original price and terms match", () => {
  const plan = apartmentCreditPlan({ rooms: 2, area: "89.12" });
  assert.equal(calculatePayment("231712", "92684.80", 24, plan).monthly, 5792);
  assert.equal(calculatePayment(231712, 92684.80, 24).monthly, 5792.80);
  assert.equal(calculatePayment(240000, 96000, 24, plan).monthly, 6000);
  assert.equal(calculatePayment(231712, 92684.80, 12, plan).monthly, 11585.60);
  assert.equal(calculatePayment(231712, 100000, 24, plan).monthly, 5488);
});

test("calculator only quotes matching plans and accepts decimal separators and edited prices", () => {
  assert.equal(apartmentCreditPlan({ rooms: 2, area: "82,10" }).percent, 50);
  assert.equal(apartmentCreditPlan({ rooms: 3, area: 113.1 }).price, 282750);
  assert.equal(apartmentCreditPlan({ rooms: 1, area: "57.15" }), null);
  assert.equal(apartmentCreditPlan({ rooms: 3, area: "82.10" }), null);
  assert.equal(apartmentCreditPlan({ rooms: 2, area: "82.101" }), null);
  assert.equal(apartmentCreditPlan(undefined), null);
  assert.equal(creditDownPayment("185000"), 74000);
  assert.equal(creditDownPayment("12345.67"), 4938.27);
  assert.equal(creditDownPayment("12345.67", 50), 6172.84);
  for (const price of ["", null, "invalid", 0, -1, Infinity]) {
    assert.equal(creditDownPayment(price), null);
  }
});

test("public contacts come from the admin content; only the sample placeholder is hidden", () => {
  const hidden = withPublicContacts(defaults);
  assert.equal(hidden.contactPage.office.phoneHref, "");
  assert.equal(hidden.contactPage.office.whatsappHref, "");
  assert.ok(!JSON.stringify(hidden.contactPage.office).includes("000 00 00"));
  assert.ok(!hidden.footer.links.some((link) => /^tel:|wa\.me/.test(link.href)));
  const withOffice = (office, links = defaults.footer.links) => withPublicContacts({
    ...defaults,
    contactPage: { ...defaults.contactPage, office: { ...defaults.contactPage.office, ...office } },
    footer: { ...defaults.footer, links },
  });
  const shown = withOffice(
    { phoneHref: "tel:+994 50 123 45 67", whatsappHref: "https://wa.me/994551234567" },
    [{ label: "+994 50 123 45 67", href: "tel:+994501234567" }, { label: "WhatsApp", href: "https://wa.me/994551234567" }],
  );
  assert.equal(shown.contactPage.office.phoneHref, "tel:+994 50 123 45 67");
  assert.equal(shown.contactPage.office.whatsappHref, "https://wa.me/994551234567");
  assert.equal(shown.footer.links.length, 2);
  assert.ok(shown.contactPage.office.details.some((detail) => /telefon/i.test(detail.label)));
  assert.equal(withOffice({ phoneHref: "tel:+99412" }).contactPage.office.phoneHref, "");
  assert.equal(withOffice({ whatsappHref: "https://wa.me/994500000000" }).contactPage.office.whatsappHref, "");
});

test("an office WhatsApp edit updates existing footer links and buttons without changing calls", () => {
  const data = structuredClone({ ...defaults });
  const office = data.contactPage.office;
  const previous = "https://wa.me/994501234567";
  office.whatsappHref = "https://wa.me/994551234567";
  office.phoneHref = "tel:+994501234567";
  const call = { label: "Telefon", href: office.phoneHref };
  data.footer.links = [call, { label: "WhatsApp", href: previous }, { label: "Home", href: "/" }];
  data.footer.actions = [{ label: "Message us", href: "https://api.whatsapp.com/send?phone=994501234567", style: "light" }];

  const { footer, contactPage } = withPublicContacts(data);
  assert.deepEqual(withOfficeWhatsApp(data).footer, footer);
  assert.equal(contactPage.office.phoneHref, call.href);
  assert.deepEqual(footer.links, [call, { label: "WhatsApp", href: office.whatsappHref }, data.footer.links[2]]);
  assert.deepEqual(footer.actions, [{ ...data.footer.actions[0], href: office.whatsappHref }]);
  assert.equal(data.footer.links[1].href, previous);

  for (const disabled of ["", "https://wa.me/99412", defaults.contactPage.office.whatsappHref]) {
    office.whatsappHref = disabled;
    const hidden = withPublicContacts(data);
    assert.deepEqual(hidden.footer.links, [call, data.footer.links[2]]);
    assert.deepEqual(hidden.footer.actions, []);
  }

  office.whatsappHref = "";
  const cleared = withOfficeWhatsApp(data);
  assert.equal(cleared.contactPage.office.whatsappHref, "");
  assert.ok(!JSON.stringify(cleared.footer).includes(previous));
  cleared.contactPage.office.whatsappHref = "https://wa.me/994771234567";
  assert.equal(withPublicContacts(cleared).footer.links[1].href, cleared.contactPage.office.whatsappHref);
});

test("valid legacy and uploaded content passes; malformed sections/IDs are rejected", () => {
  assert.doesNotThrow(() => validateContent(defaults));
  const uploaded = structuredClone({ ...defaults });
  uploaded.apartments[0].planImage = { src: "/media/12345678-1234-1234-1234-123456789abc.webp", width: 100, height: 200 };
  uploaded.apartments[0].photos = [{ ...uploaded.apartments[0].planImage, alt: "Photo" }];
  delete uploaded.apartments[0].plan;
  uploaded.news[0].cover = null;
  uploaded.contactPage.faqs = [];
  uploaded.gallery.photos = [];
  assert.doesNotThrow(() => validateContent(uploaded, { ru: {}, en: {} }));
  for (const change of [
    (data) => { data.apartments = null; },
    (data) => { data.gallery = 42; },
    (data) => { data.contactPage.faqs = ["oops"]; },
    (data) => { data.apartments[0].id = ""; },
    (data) => { data.news[1].id = data.news[0].id; },
    (data) => { data.apartments[0].area = "NaN"; },
    (data) => { data.paymentCalculator.months = 0; },
    (data) => { data.footer.links[0].href = "javascript:alert(1)"; },
    (data) => { data.apartments[0].photos = [null]; },
    (data) => { data.apartmentFilters[0].options = []; },
  ]) {
    const data = structuredClone({ ...defaults }); change(data);
    assert.throws(() => validateContent(data));
  }
  assert.throws(() => validateContent(defaults, { ru: [] }));
});

test("limiter expires entries, is bounded, and refuses arbitrary forwarded identity", () => {
  const limit = createLeadLimiter({ limit: 2, windowMs: 100, maxEntries: 2 });
  assert.equal(limit("a", 0), 0);
  assert.equal(limit("a", 1), 0);
  assert.equal(limit("a", 2), 98);
  assert.equal(limit("b", 2), 0);
  assert.equal(limit("c", 3), 100);
  assert.equal(limit("c", 103), 0);
  const defaults = createLeadLimiter();
  for (let i = 0; i < 120; i++) assert.equal(defaults("shared", 0), 0);
  assert.equal(defaults("shared", 1), 59_999);
  assert.equal(defaults("shared", 60_000), 0);
  for (let i = 0; i < 5; i++) assert.equal(defaults("192.0.2.1", 60_000), 0);
  assert.equal(defaults("192.0.2.1", 60_001), 59_999);
  const previous = process.env.TRUSTED_CLIENT_IP_HEADER;
  try {
    delete process.env.TRUSTED_CLIENT_IP_HEADER;
    assert.equal(leadClient(new Headers({ "x-forwarded-for": "1.2.3.4" })), "shared");
    process.env.TRUSTED_CLIENT_IP_HEADER = "x-test-client-ip";
    assert.equal(leadClient(new Headers()), "shared");
    assert.equal(leadClient(new Headers({ "x-test-client-ip": "invalid" })), "shared");
    assert.equal(leadClient(new Headers({ "x-test-client-ip": "1.2.3.4, 192.0.2.1" })), "192.0.2.1");
  } finally {
    if (previous === undefined) delete process.env.TRUSTED_CLIENT_IP_HEADER;
    else process.env.TRUSTED_CLIENT_IP_HEADER = previous;
  }
});

test("body cap counts streamed bytes with missing/forged length", async () => {
  const request = (chunks, headers = {}) => new Request("http://local.test", {
    method: "POST", duplex: "half", headers,
    body: new ReadableStream({ start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    } }),
  });
  assert.deepEqual(await readJsonBody(request(['{"ok":', 'true}'])), { ok: true });
  await assert.rejects(readJsonBody(request(["x".repeat(17)], { "content-length": "1" }), 16), BodyTooLarge);
  await assert.rejects(readJsonBody(request(["x".repeat(17)]), 16), BodyTooLarge);
  await assert.rejects(readJsonBody(request(["{"])), SyntaxError);
});

test("session cookies verify only when signed with the current secret and unexpired", () => {
  const saved = { ...process.env };
  try {
    Object.assign(process.env, { ADMIN_USERNAME: "a", ADMIN_PASSWORD: "b", ADMIN_SESSION_SECRET: "secret-one" });
    const { value, expires } = createSession(1_000_000);
    assert.ok(expires instanceof Date);
    assert.equal(verifySession(value, 1_000_001), true);
    assert.equal(verifySession(value, expires.getTime() + 1), false, "expired");
    assert.equal(verifySession(value + "x", 1_000_001), false, "tampered signature");
    assert.equal(verifySession(value.replace(/^\d+/, (n) => String(Number(n) + 1)), 1_000_001), false, "tampered expiry");
    for (const bad of [undefined, "", "garbage", "abc.def", "123"]) assert.equal(verifySession(bad, 1_000_001), false);
    process.env.ADMIN_SESSION_SECRET = "secret-two";
    assert.equal(verifySession(value, 1_000_001), false, "rotating the secret revokes sessions");
    delete process.env.ADMIN_SESSION_SECRET;
    assert.equal(verifySession(value, 1_000_001), false, "unconfigured auth never verifies");
  } finally {
    for (const key of ["ADMIN_USERNAME", "ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"]) {
      if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key];
    }
  }
});
