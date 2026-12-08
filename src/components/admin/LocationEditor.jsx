"use client";

import { useEffect, useRef, useState } from "react";
import { calculateLocationRoute } from "../../app/admin/actions";
import { distanceBetween, moveLocationPoint, savedWalkingRoute } from "../../lib/walkingRoutes";
import MapPointPicker from "./MapPointPicker";
import { moveItem } from "./adminConfig";
import { buttonClass, IconButton, inputClass, labelClass } from "./ui";

function TextField({ id, label, value, onChange }) {
  return <label className={labelClass} htmlFor={id}>{label}<input id={id} className={`${inputClass} mt-1`} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

export default function LocationEditor({ value, onChange }) {
  const [selected, setSelected] = useState("origin"), [busy, setBusy] = useState(null), [notice, setNotice] = useState("");
  const current = useRef(value);
  const pickerSection = useRef(null);
  useEffect(() => { current.current = value; }, [value]);
  const active = value.nearby.find((place) => place.key === selected);
  const point = active?.location ?? value.origin;
  const update = (field, next) => onChange((info) => ({...info, [field]:next}));
  const updatePlace = (key, patch) => onChange((info) => ({...info, nearby:info.nearby.map((place) => place.key === key ? {...place, ...patch} : place)}));
  const move = (next) => onChange((info) => moveLocationPoint(info, selected, next));
  const buildRoute = async (place) => {
    const from = {...value.origin}, to = {...place.location};
    setBusy(place.key); setNotice("");
    try {
      const result = await calculateLocationRoute(from, to);
      const latest = current.current.nearby.find((item) => item.key === place.key);
      if (!latest || latest.inBuilding || distanceBetween(current.current.origin, from) > 1 || distanceBetween(latest.location, to) > 1) {
        setNotice("Nöqtə dəyişib. Yeni nöqtə üçün marşrutu yenidən qurun.");
      } else if (result.error) setNotice(result.error);
      else {
        onChange((info) => ({...info,nearby:info.nearby.map((item) => item.key === place.key && !item.inBuilding && distanceBetween(info.origin,from)<=1 && distanceBetween(item.location,to)<=1 ? {...item, walkingRoute:result.route} : item)}));
        setNotice("Marşrut qaralamaya əlavə olundu. Sayta tətbiq etmək üçün «Yadda saxla» düyməsinə basın.");
      }
    } catch { setNotice("Marşrut alınmadı. Daha sonra yenidən yoxlayın."); }
    finally { setBusy(null); }
  };

  return <div className="space-y-5" data-location-editor>
    <section className="rounded-2xl bg-white p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        {[['title','Başlıq'],['description','Təsvir'],['address','Ünvan'],['nearbyTitle','Yaxınlıqda başlığı'],['routeLabel','Satış ofisinə keçid']].map(([key,label]) => <TextField key={key} id={`location-${key}`} label={label} value={value[key]} onChange={(next) => update(key,next)} />)}
      </div>
    </section>
    <section ref={pickerSection} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7 scroll-mt-28">
      <h3 className="text-lg font-bold">Xəritədə nöqtə seçin</h3>
      <label htmlFor="location-picker-target" className={labelClass}>Dəyişdirdiyiniz nöqtə</label>
      <select id="location-picker-target" value={selected} onChange={(event) => setSelected(event.target.value)} className={inputClass}>
        <option value="origin">Çinarlı Park — layihənin girişi</option>
        {value.nearby.filter((place) => !place.inBuilding).map((place) => <option key={place.key} value={place.key}>{place.label}: {place.name}</option>)}
      </select>
      <MapPointPicker origin={value.origin} point={point} onChange={move} />
      <div className="grid gap-4 sm:grid-cols-2">
        {[['lat','En dairəsi (latitude)',-90,90],['lng','Uzunluq dairəsi (longitude)',-180,180]].map(([key,label,min,max]) => <label key={key} htmlFor={`location-point-${key}`} className={labelClass}>{label}<input key={`${selected}-${point[key]}`} id={`location-point-${key}`} className={`${inputClass} mt-1`} type="number" step="any" min={min} max={max} defaultValue={point[key]} onBlur={(event) => {
          const next = Number(event.target.value);
          if (event.target.value.trim() && Number.isFinite(next) && next>=min && next<=max) move({...point,[key]:next});
          else event.target.value=String(point[key]);
        }} /></label>)}
      </div>
      <p className="text-xs leading-relaxed text-[#65685f]">Nöqtəni dəyişdikdən sonra həmin məkanın piyada marşrutunu yeniləyin. Layihənin girişini dəyişəndə bütün marşrutlar yenilənməlidir.</p>
    </section>
    {value.nearby.map((place, index) => {
      const route = savedWalkingRoute(value.origin, place);
      return <section key={place.key} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7" data-edit-place={place.key}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-bold">{place.label}</h3><div className="flex gap-2"><IconButton label={`${place.label}: yuxarı daşı`} icon="up" disabled={index===0} onClick={()=>onChange((info)=>({...info,nearby:moveItem(info.nearby,index,index-1)}))} /><IconButton label={`${place.label}: aşağı daşı`} icon="down" disabled={index===value.nearby.length-1} onClick={()=>onChange((info)=>({...info,nearby:moveItem(info.nearby,index,index+1)}))} />{!place.inBuilding && <button type="button" onClick={() => {setSelected(place.key);pickerSection.current?.scrollIntoView({block:"start"});}} className={buttonClass.secondary}>Xəritədə seç</button>}<button type="button" className={buttonClass.secondary} onClick={() => {
          onChange((info) => ({...info, nearby:info.nearby.filter((item) => item.key !== place.key)}));
          if (selected === place.key) setSelected("origin");
        }}>Sil</button></div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id={`location-${place.key}-label`} label="Kateqoriya" value={place.label} onChange={(label) => updatePlace(place.key,{label})} />
          <TextField id={`location-${place.key}-name`} label="Məkanın adı" value={place.name ?? ""} onChange={(name) => updatePlace(place.key,{name})} />
          <TextField id={`location-${place.key}-time`} label="Saytda göstərilən vaxt / mətn" value={place.time} onChange={(time) => updatePlace(place.key,{time})} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!place.inBuilding} onChange={(event) => {
          const inBuilding = event.target.checked;
          updatePlace(place.key,{inBuilding,walkingRoute:null,...(inBuilding?{location:{...value.origin},time:"Binanın altında"}:{})});
          if (selected === place.key && inBuilding) setSelected("origin");
        }} />Layihənin binasındadır (ayrıca piyada marşrutu yoxdur)</label>
        {!place.inBuilding && <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={!!busy} onClick={() => buildRoute(place)} className={buttonClass.secondary}>{busy === place.key ? "Marşrut hazırlanır…" : "Piyada marşrutunu yenilə"}</button>
          <p className="text-xs text-[#65685f]">{route ? `Saxlanmış yol: ${Math.round(route.distanceMeters)} m · xəritənin hesabı: ${Math.round(route.durationSeconds/60)} dəq. Saytda yuxarıdakı mətn göstərilir.` : "Bu nöqtələr üçün saxlanmış marşrut yoxdur."}</p>
        </div>}
      </section>;
    })}
    <button type="button" className={buttonClass.add} onClick={() => {
      let index = value.nearby.length + 1;
      while (value.nearby.some((place) => place.key === `place_${index}`)) index++;
      const key = `place_${index}`;
      onChange((info) => ({...info,nearby:[...info.nearby,{key,label:"Yeni məkan",name:"",time:"0 dəq",location:{...info.origin},types:[]}]}));
      setSelected(key);
    }}>Məkan əlavə et</button>
    <p role="status" className="text-sm text-[#24503a]">{notice}</p>
  </div>;
}
