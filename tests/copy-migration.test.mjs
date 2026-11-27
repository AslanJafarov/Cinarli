import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import * as defaults from "../src/data/mock.js";

test("deployment copy update: backup, conflicts, preserved business data and later admin edits", async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "cinarli-copy-test-"));
  process.env.DATA_DIR = directory;
  const { applySavedCopyMigration } = await import("../src/lib/savedCopyMigration.js");
  const { readStore, saveData } = await import("../src/lib/store.js");
  t.after(async () => {
    assert.ok(path.resolve(directory).startsWith(path.resolve(os.tmpdir()) + path.sep));
    assert.ok(path.basename(directory).startsWith("cinarli-copy-test-"));
    await fs.rm(directory, { recursive: true, force: true });
  });
  const siteFile = path.join(directory, "site.json");
  assert.equal((await applySavedCopyMigration()).status, "no-saved-content");
  await assert.rejects(fs.stat(siteFile), { code: "ENOENT" });

  const data = structuredClone({ ...defaults });
  data.projectStats[0].value = "9";
  data.projectStats[2].value = "901";
  data.projectOverview.stats[0].value = "9";
  data.projectOverview.stats[1].value = "901";
  data.advantages.items[0].label = "Yeraltı parking";
  data.advantages.items.forEach(item => { item.description = "Daha rahat yaşayış üçün praktik həll."; });
  data.advantages.items[3].value = "Yaşıl sahələr";
  data.advantages.items[3].label = "Həyətin əsas elementi";
  data.footer.description = "Nömrənizi bölüşün — satış komandamız iş saatlarında sizinlə əlaqə saxlayacaq.";
  data.footer.links.push({ label: "Custom link", href: "/custom" });
  data.contactPage.office.details.unshift({ label: "Telefon", value: "*3553" });
  data.contactPage.office.details.find(item => item.label === "İş saatları:").value = "9:00 - 18:00";
  data.contactPage.office.details.find(item => item.label === "Ünvan:").value = "3121 Abay Kunanbayev St, Baku";
  data.contactPage.faqs[0].answer = "Qiymət mənzilin sahəsi və mərtəbəsi əsasında hesablanır. Seçdiyiniz mənzilin dəqiq qiymətini satış menecerimiz təqdim edəcək.";
  data.contactPage.faqs[1].question = "Hansı ödəmə şərtləri var?";
  data.seo.siteName = "Çınarlı Park";
  data.seo.home.title = "Çınarlı Park — Bakıda yeni tikili mənzillər";
  data.customAdminSection = { title: "Custom admin text", href: "https://example.com/Çınarlı", count: 912 };
  data.apartments[0].planImage = { src: "/media/00000000-0000-4000-8000-000000000000.webp", width: 600, height: 400 };
  const original = {
    mode: "production", data, revision: 17, savedAt: "2026-01-01T00:00:00.000Z",
    translations: { ru: { "Custom admin text": "Свой текст", "Çınarlı Park": "Çınarlı Park" }, en: { "Custom admin text": "Own text" } },
    customMetadata: "Keep this too",
  };
  const originalBytes = JSON.stringify(original);
  await fs.writeFile(siteFile, originalBytes);
  await fs.writeFile(path.join(directory, "leads.json"), '[{"id":"preserve-lead"}]');
  await fs.writeFile(path.join(directory, "maintenance.json"), '{"enabled":false}');
  const uploads = path.join(directory, "uploads");
  await fs.mkdir(uploads);
  const orphan = path.join(uploads, "00000000-0000-4000-8000-000000000001.webp");
  await fs.writeFile(orphan, "untouched image");
  const oldTime = new Date(Date.now() - 3 * 86400000);
  await fs.utimes(orphan, oldTime, oldTime);

  const result = await applySavedCopyMigration();
  assert.equal(result.status, "applied");
  assert.equal(result.revision, 18);
  assert.equal(await fs.readFile(result.backupFile, "utf8"), originalBytes, "backup contains the exact original bytes");
  if (process.platform !== "win32") assert.equal((await fs.stat(result.backupFile)).mode & 0o777, 0o600);
  const updated = readStore({ strict: true });
  assert.equal(updated.mode, "production");
  assert.deepEqual(updated.appliedMigrations, ["2026-11-27-excel-copy-v1"]);
  assert.equal(JSON.parse(await fs.readFile(siteFile, "utf8")).customMetadata, "Keep this too");
  assert.equal(updated.data.advantages.items[0].label, "Yeraltı parkinq");
  assert.equal(updated.data.advantages.items[3].label, "Yaşıl sahələr");
  assert.equal(updated.data.seo.siteName, "Çinarlı Park");
  assert.equal(updated.data.seo.home.title, "Çinarlı Park — Bakıda yeni tikili mənzillər");
  assert.deepEqual(updated.data.projectStats.filter((_, index) => index === 0 || index === 2), data.projectStats.filter((_, index) => index === 0 || index === 2));
  assert.deepEqual(updated.data.constructionProgress, data.constructionProgress);
  assert.deepEqual(updated.data.customAdminSection, data.customAdminSection);
  assert.deepEqual(updated.data.footer.links, data.footer.links);
  assert.equal(updated.data.contactPage.faqs[0].answer, data.contactPage.faqs[0].answer, "custom correct price facts are preserved");
  assert.doesNotMatch(updated.translations.en[data.contactPage.faqs[0].answer], /\bview\b/);
  assert.doesNotMatch(updated.translations.ru[data.contactPage.faqs[0].answer], /вида|вид из/);
  assert.deepEqual(updated.data.contactPage.office.details.slice(0, 3), data.contactPage.office.details.slice(0, 3), "phone entries keep their positions and values");
  assert.equal(updated.data.contactPage.office.details[3].value, "09:00–18:00");
  assert.equal(updated.data.contactPage.office.details[4].value, "Bakı şəhəri, Abay Kunanbayev küçəsi");
  const withoutRoomNames = apartments => apartments.map(apartment => ({ ...apartment, layout: apartment.layout.map(({ name, ...room }) => room) }));
  assert.deepEqual(withoutRoomNames(updated.data.apartments), withoutRoomNames(data.apartments));
  const hallIndex = data.apartments[0].layout.findIndex(room => room.name === "Holl");
  assert.ok(hallIndex >= 0);
  assert.equal(updated.data.apartments[0].layout[hallIndex].name, "Hol");
  assert.equal(updated.translations.en.Hol, "Hall");
  assert.equal(updated.translations.ru.Hol, "Холл");
  assert.equal(updated.translations.en[updated.data.footer.description], "Leave your number — our sales team will contact you during working hours.");
  assert.equal(updated.translations.ru[updated.data.footer.description], "Оставьте номер — отдел продаж свяжется с вами в рабочее время.");
  assert.equal(updated.translations.ru["Custom admin text"], "Свой текст");
  assert.equal(await fs.readFile(path.join(directory, "leads.json"), "utf8"), '[{"id":"preserve-lead"}]');
  assert.equal(await fs.readFile(path.join(directory, "maintenance.json"), "utf8"), '{"enabled":false}');
  assert.equal(await fs.readFile(orphan, "utf8"), "untouched image", "migration does not clean up uploads");

  // A later intentional admin edit survives both another save and another restart.
  const editedData = structuredClone(updated.data);
  editedData.footer.description = "Later admin wording";
  const editedTranslations = structuredClone(updated.translations);
  editedTranslations.en.Hol = "Later custom room term";
  const edited = await saveData(editedData, editedTranslations, 18);
  assert.deepEqual(edited.appliedMigrations, updated.appliedMigrations);
  const laterBytes = await fs.readFile(siteFile, "utf8");
  assert.equal((await applySavedCopyMigration()).status, "already-applied");
  assert.equal(await fs.readFile(siteFile, "utf8"), laterBytes);
  assert.equal((await fs.readdir(path.join(directory, "backups"))).length, 1);

  // A conflicting draft, corrupt store or reordered card is never partially migrated.
  for (const input of [
    { ...original, data: { ...data, projectFeatures: data.projectFeatures.map((item, index) => index === 2 ? { ...item, description: "New unreviewed copy" } : item) } },
    { ...original, data: { ...data, advantages: { ...data.advantages, items: [...data.advantages.items].reverse() } } },
  ]) {
    const bytes = JSON.stringify(input);
    await fs.writeFile(siteFile, bytes);
    await assert.rejects(applySavedCopyMigration(), /needs review/);
    assert.equal(await fs.readFile(siteFile, "utf8"), bytes);
    assert.equal((await fs.readdir(path.join(directory, "backups"))).length, 1);
  }
  await fs.writeFile(siteFile, "{broken");
  await assert.rejects(applySavedCopyMigration());
  assert.equal(await fs.readFile(siteFile, "utf8"), "{broken");
});
