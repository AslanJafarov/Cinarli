import { translate } from "../i18n/format";
import { getI18n } from "../i18n/server";
import NearbyMap from "./NearbyMap";

export default async function LocationSection() {
  const { locale, content } = await getI18n();
  const { title, description, address, origin, nearbyTitle, nearby, routeLabel } =
    content.locationInfo;
  const { ui } = content;

  const places = nearby.map(({ key, label, name, time, location, walkingRoute, inBuilding }) => ({ key, label, name, time, location, walkingRoute, inBuilding }));

  return (
    <section
      id="yerlesme"
      data-admin-preview="locationInfo"
      className="w-full scroll-mt-(--nav-h) bg-[#f6f5f0] pb-[clamp(48px,3.4vw,68px)] px-page pt-[clamp(32px,2vw,40px)] text-[#1a2a22]"
    >
      {/* Heading */}
      <h2 className="text-[clamp(34px,4vw,76px)] leading-[1.15]">{title}</h2>
      <p className="mt-[clamp(8px,0.7vw,14px)] text-[clamp(15px,1.3vw,25px)] leading-tight text-[#6c6b65]">
        {description}
      </p>

      <NearbyMap
        address={address}
        origin={origin}
        places={places}
        nearbyTitle={nearbyTitle}
        routeLabel={routeLabel}
        locale={locale}
        mapTitle={translate(ui.location.mapTitle, { address })}
        labels={ui.location}
      />
    </section>
  );
}
