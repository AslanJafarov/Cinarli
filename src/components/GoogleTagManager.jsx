import Script from "next/script";

// Google Tag Manager container for the public site (not the admin panel, not the
// "under construction" page), requested by the marketing team. Same approach as YandexMetrika.jsx:
// the snippet is loaded after hydration, production builds only, so local development doesn't
// pollute the statistics. Tags inside the container are managed by marketing in GTM; page views on
// client-side navigation need GTM's "History Change" trigger (or GA4 enhanced measurement).
const CONTAINER_ID = "GTM-M7K54FQ";

export default function GoogleTagManager() {
  if (process.env.NODE_ENV !== "production") return null;

  return (
    <>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${CONTAINER_ID}');
        `}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${CONTAINER_ID}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}
