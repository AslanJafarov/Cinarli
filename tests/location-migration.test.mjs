import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import * as defaults from "../src/data/mock.js";

test("location migration backs up old content, preserves unrelated records and later admin edits", async (t) => {
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),"cinarli-location-test-"));
  process.env.DATA_DIR=directory;
  const {applySavedLocationMigration,updateSavedLocations,locationMigrationId}=await import("../src/lib/savedLocationMigration.js");
  const {readStore,saveData}=await import("../src/lib/store.js");
  t.after(async()=>{
    assert.ok(path.resolve(directory).startsWith(path.resolve(os.tmpdir())+path.sep));
    assert.ok(path.basename(directory).startsWith("cinarli-location-test-"));
    await fs.rm(directory,{recursive:true,force:true});
  });
  const file=path.join(directory,"site.json");
  assert.equal((await applySavedLocationMigration()).status,"no-saved-content");
  const data=structuredClone({...defaults});
  const old={
    transit:{name:"Azadlıq prospekti metro stansiyası",location:{lat:40.425962,lng:49.842926}},
    supermarket:{name:"Araz Supermarket",location:{lat:40.4269246,lng:49.8495032},time:"6 dəq"},
    park:{name:"Azadlıq prospekti parkı",location:{lat:40.435333,lng:49.843626}},
    clinic:{name:"Laçın Tibb Mərkəzi",location:{lat:40.4264963,lng:49.8501233}},
  };
  for(const place of data.locationInfo.nearby){Object.assign(place,old[place.key]);delete place.walkingRoute;delete place.inBuilding;}
  data.locationInfo.nearby.reverse();
  data.locationInfo.nearby.find((place)=>place.key==="transit").time="Custom estimate";
  const conflict=structuredClone(data);conflict.locationInfo.nearby[0].location={lat:40.4,lng:49.8};
  assert.throws(()=>updateSavedLocations(conflict),/needs review/);
  const original=JSON.stringify({mode:"production",data,translations:{en:{Custom:"Keep me"}},revision:4,customMetadata:"preserved"});
  await fs.writeFile(file,original);
  await fs.writeFile(path.join(directory,"leads.json"),'[{"id":"keep-lead"}]');
  const first=await applySavedLocationMigration();
  assert.equal(first.status,"applied");assert.equal(first.revision,5);
  assert.equal(await fs.readFile(first.backupFile,"utf8"),original);
  const saved=readStore({strict:true});
  assert.equal(JSON.parse(await fs.readFile(file,"utf8")).customMetadata,"preserved");
  assert.deepEqual(saved.data.apartments,data.apartments);
  assert.equal(await fs.readFile(path.join(directory,"leads.json"),"utf8"),'[{"id":"keep-lead"}]');
  assert.deepEqual(saved.appliedMigrations,[locationMigrationId]);
  assert.equal(saved.data.locationInfo.nearby.find((place)=>place.key==="transit").time,"Custom estimate");
  assert.equal(saved.data.locationInfo.nearby.find((place)=>place.key==="park").name,"Heydər Əliyev Parkı");
  assert.equal(saved.data.locationInfo.nearby.find((place)=>place.key==="supermarket").time,"Binanın altında");
  assert.equal(saved.translations.en.Custom,"Keep me");
  const edit=structuredClone(saved.data);edit.locationInfo.nearby.find((place)=>place.key==="clinic").name="Later admin edit";
  await saveData(edit,saved.translations,5);
  assert.equal((await applySavedLocationMigration()).status,"already-applied");
  assert.equal(readStore({strict:true}).data.locationInfo.nearby.find((place)=>place.key==="clinic").name,"Later admin edit");
});
