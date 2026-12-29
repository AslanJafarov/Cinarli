// English text only. Arrays line up with src/data/mock.js by position;
// `{}` keeps the Azerbaijani value for that position.
const en = {
  ui: {
    meta: {
      homeTitle: "Çinarlı Park",
      homeDescription:
        "Çinarlı Park is a residential complex that brings together family life, a green courtyard and easy access to the city.",
      apartmentsTitle: "Select an Apartment | Çinarlı Park",
      contactTitle: "Contact | Çinarlı Park",
      apartmentTitle: "{id} | Çinarlı Park",
      apartmentNotFound: "Apartment not found | Çinarlı Park",
    },
    common: {
      rooms: { one: "{count} room", other: "{count} rooms" },
      minutes: { other: "{count} min" },
      months: { one: "{count} month", other: "{count} months" },
      area: "{value} m²",
    },
    nav: {
      items: {
        layihe: "Project",
        menziller: "Apartments",
        ustunlukler: "Advantages",
        yerlesme: "Location",
        qalereya: "Gallery",
      },
      consult: "Get advice",
      menu: "Menu",
      close: "Close",
      menuLabel: "Menu",
      call: "Call",
      language: "Language",
    },
    hero: {
      imageAlt: "Çinarlı Park residential complex",
      titleLines: ["In the city.", "Closer to nature."],
      description:
        "Çinarlı Park is a residential complex that brings together family life, a green courtyard and easy access to the city.",
      primary: "Select an Apartment",
      secondary: "Explore the project",
    },
    quickSearch: {
      rooms: "Rooms",
      area: "Area",
      floor: "Floor",
    },
    overview: {
      imageAlt: "Çinarlı Park buildings",
      apartmentsButton: "View apartments",
      locationButton: "Location",
    },
    advantages: {
      imageAlt: "Modern residential building among trees",
    },
    location: {
      mapTitle: "Çinarlı Park on the map — {address}",
      project: "From Çinarlı Park",
      onFoot: "On foot",
      projectEstimate: "Project's estimated walking time",
      estimateNote: "Walking times are estimates provided by the project. Routes and actual walking times may differ.",
      selectPlace: "Explore the neighbourhood",
      selectPlaceHint: "Select a nearby place to see its location on the map.",
      openGoogleMaps: "Directions in Google Maps",
      resetMap: "Back to the project",
      allPlaces: "All", mapView: "Map view", inBuilding: "In the project building",
      mapUnavailable: "The interactive map could not load. An alternative map is shown; the place list and directions links remain available.",
      zoomIn: "Zoom in", zoomOut: "Zoom out", resetBearing: "Reset bearing to north",
      scrollHelp: "Use Ctrl + scroll to zoom the map", scrollHelpMac: "Use ⌘ + scroll to zoom the map",
      touchHelp: "Use two fingers to move the map", attribution: "Map attribution",
      routeUnavailable: "The walking route is currently unavailable on this map. You can open directions in Google Maps.",
    },
    empty: {
      noApartmentsTitle: "No apartments are available right now",
      noApartmentsText: "New apartments will be listed soon. Get in touch with our sales office and we'll let you know first when they go on sale.",
      noPhotosTitle: "Photos are coming soon",
      noPhotosText: "We're preparing photos of the project. Contact our sales office for details.",
      contact: "Contact us",
      call: "Call us",
    },
    gallery: {
      zoom: "Zoom in / out",
      photos: "photos",
      videos: "videos",
      back: "Home",
      all: "All",
      filter: "Filter by category",
      open: "Open photo",
      close: "Close",
      previous: "Previous photo",
      next: "Next photo",
    },
    construction: {
      imageAlt: "Residential building under construction",
    },
    payment: {
      invalid: "Enter a positive price and a whole number of months.",
      confirmPrice: "Please confirm the price of this apartment with the sales office.",
      scheduleNote: "The estimated monthly payment is rounded down to the nearest whole manat. Confirm the exact schedule and final terms with the sales office.",
      creditDownPayment: "Down payment for in-house financing ({percent}%)",
      price: "Apartment price",
      downPayment: "Down payment",
      term: "Term",
      monthsUnit: "months",
      calculate: "Calculate",
      monthly: "monthly payment",
      remaining: "Remaining amount",
      talkToManager: "Contact Our Sales Team",
    },
    apartments: {
      floorSummary: { other: "floor {count}" },
      filters: "Filters",
      view: "View",
      selected: "Selected apartment",
      floor: "Floor",
      balcony: "Balconies",
      renovation: "Finishing",
      status: "Status",
      apply: "Request this apartment",
      emptyTitle: "No apartments match the selected filters",
      emptyText: "Change or reset the filters.",
      reset: "Reset filters",
    },
    planCard: {
      roomsWord: { one: "ROOM", other: "ROOMS" },
      planAlt: "Floor plan of a {count}-room apartment",
      planSoon: "Floor plan coming soon",
    },
    apartment: {
      back: "Apartments",
      roomsTitle: "{count}-room apartment",
      building: "Building {building}",
      unit: "Apartment {unit}",
      about: "About the apartment",
      totalArea: "Total area",
      others: "Other apartments",
      paymentTitle: "Calculate your payment",
      calculator: "Payment calculator",
      talkToManager: "Contact Our Sales Team",
    },
    // Shown under every form that asks for a phone number (personal data consent).
    consent: "By clicking “Send”, you agree that our sales team may use your phone number to contact you.",
    news: {
      title: "News",
      subtitle: "Construction progress, the sales office and the latest project updates.",
      readMore: "Read more",
      back: "All news",
      others: "More news",
      emptyTitle: "No news yet",
      emptyText: "Project updates will be shared here soon.",
      breadcrumb: "News",
      allUpdates: "All updates",
    },
    leadBar: {
      success: "Thank you! We'll call you shortly.",
      title: "Like this apartment?",
      text: "Leave your phone number and our team will get in touch.",
      phoneLabel: "Phone number",
      submit: "Send",
      close: "Close",
    },
    mobileBar: {
      call: "Call",
      primary: "Apartments",
    },
    contact: {
      back: "Home",
    },
    footer: {
      navLabel: "Site links",
      shortNumber: "Short number",
    },
    seo: {
      ogLocale: "en_US",
      apartmentTitle:
        "{rooms}-room apartment, {area} m² — Building {building}",
      apartmentDescription:
        "{rooms}-room apartment of {area} m² at {siteName}: Building {building}, balconies: {balconies}, finishing: {renovation}. Status: {status}. Floor plan and room areas.",
      breadcrumbHome: "Home",
      breadcrumbApartments: "Apartments",
      breadcrumbContact: "Contact",
      breadcrumbGallery: "Gallery",
      ogSubtitle: "{location} · new residential complex",
      ogButton: "SELECT AN APARTMENT",
      ogApartmentMeta: "Building {building} · Apartment {unit}",
    },
    notFound: {
      title: "Page not found.",
      text: "The page you're looking for doesn't exist or has moved.",
      metaTitle: "Page not found",
      home: "Home",
      apartments: "Apartments",
      contact: "Contact",
    },
    leadForm: {
      rateLimited: "Too many requests. Please try again in a minute.",
      invalidPhone: "Enter the full number, e.g. 50 123 45 67.",
      failed: "Couldn't send. Please try again in a moment.",
      sending: "Sending…",
      sendAnother: "Send another number",
    },
  },

  apartmentTerms: {
    "1 balkon": "1 balcony",
    "2 balkon": "2 balconies",
    "Geniş zal": "Spacious living room",
    "Ailə planlaması": "Family layout",
    "Uşaq otağı": "Children's room",
    Təmirli: "Renovated",
    "Kompakt planlama": "Compact layout",
    "Künc mənzil": "Corner apartment",
    "Həyətə baxış": "Courtyard view",
    "Seçimə görə": "Buyer's choice",
    "Qara karkas": "Shell and core",
    "Ağ karkas": "White box",
    "Zal + mətbəx": "Living room + kitchen",
    "Yataq otağı": "Bedroom",
    Zal: "Living room",
    "Qonaq otağı": "Living room",
    Mətbəx: "Kitchen",
    Holl: "Hall",
    Balkon: "Balcony",
    "Sanitar qovşağı": "Bathroom",
    "Sanitar qovşağı 1": "Bathroom 1",
    "Sanitar qovşağı 2": "Bathroom 2",
    "2 sanitar qovşağı": "2 bathrooms",
    "Geniş holl": "Spacious hall",
    "Geniş qonaq otağı": "Spacious living room",
  },

  projectStats: [
    { label: "buildings" },
    { value: "1.5 ha", label: "enclosed courtyard" },
    { label: "apartments" },
    { value: "2 levels", label: "underground parking" },
  ],

  projectFeatures: [
    {
      title: "Apartment finder",
      description: "Live filtering by rooms, area, floor and status.",
    },
    {
      title: "Green living",
      description: "A car-free courtyard, family areas and everyday comfort.",
    },
    {
      title: "Quick contact",
      description: "WhatsApp, a call or a callback request — reach our sales manager in one click.",
    },
  ],

  apartmentPage: {
    title: "Select an Apartment",
    subtitle: "Filter and compare available apartments with ease.",
  },

  apartmentStatuses: {
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
  },

  apartmentFilters: [
    {
      label: "Building",
      options: [{ label: "All" }, { label: "Building A" }, { label: "Building B" }],
    },
    { label: "Rooms", options: [{ label: "All" }] },
    {
      label: "Area",
      options: [
        { label: "All" },
        { label: "up to 90 m²" },
        {},
        { label: "over 115 m²" },
      ],
    },
    { label: "Floor", options: [{ label: "All" }] },
    {
      label: "Status",
      options: [
        { label: "All" },
        { label: "Available" },
        { label: "Reserved" },
        { label: "Sold" },
      ],
    },
  ],

  advantages: {
    titleLines: ["Advantages designed", "for everyday comfort."],
    description: "Not just a building — an environment planned for family life.",
    highlight: {
      title: "Car-free green courtyard",
      descriptionLines: ["Safer for children,", "calmer for the whole family."],
    },
    items: [
      {
        value: "2 levels",
        label: "Underground parking",
        description: "Cars stay underground, so the courtyard is left to pedestrians.",
      },
      {
        label: "Security",
        description: "Round-the-clock security of the territory.",
      },
      {
        value: "Kids’ zones",
        label: "Play and relaxation areas",
        description: "Playgrounds and quiet places to relax.",
      },
      {
        value: "1.5 ha",
        label: "Green spaces",
        description: "The heart of the courtyard. Trees and landscaped green zones.",
      },
    ],
  },

  gallery: {
    title: "See the project up close.",
    subtitle: "Exterior, courtyard, floor plans and the atmosphere of the project.",
    images: [
      { alt: "Residential building surrounded by greenery" },
      { alt: "Facade of a residential building with balconies" },
      { alt: "Bright living room interior" },
      { alt: "3D apartment floor plan" },
      { alt: "Modern residential building with green balconies" },
    ],
    pageTitle: "Gallery",
    pageSubtitle:
      "Exterior, interiors, balconies and floor plans — every photo of the project in one place.",
    categories: [
      { label: "Exterior" },
      { label: "Interior" },
      { label: "Balconies & courtyard" },
      { label: "Floor plans" },
    ],
    // Same order as gallery.photos in src/data/mock.js.
    photos: [
      { alt: "Residential building surrounded by greenery" },
      { alt: "Spacious living room in light tones" },
      { alt: "White residential building with green terraces" },
      { alt: "Modern kitchen with marble surfaces" },
      { alt: "Green balcony with a glass railing" },
      { alt: "Çinarlı Park residential complex" },
      { alt: "Minimalist living room" },
      { alt: "Modern residential building with green balconies" },
      { alt: "Bedroom with indoor plants" },
      { alt: "Facade with glass balconies" },
      { alt: "Balcony corner with a table and chairs" },
      { alt: "Bright living room interior" },
      { alt: "Modern residential building among trees" },
      { alt: "Galley kitchen opening onto a garden" },
      { alt: "Residential building with balconies at sunset" },
      { alt: "Living room with a green sofa" },
      { alt: "Facade of a residential building with balconies" },
      { alt: "Balcony full of plants" },
      { alt: "Dining area next to the kitchen" },
      { alt: "Modern beige facade" },
      { alt: "Living room open to the kitchen" },
      { alt: "White multi-storey building" },
      { alt: "3D apartment floor plan" },
    ],
  },

  locationInfo: {
    title: "Close to everything.",
    description: "A city location that shortens your daily routes.",
    nearbyTitle: "Nearby",
    nearby: [
      {
        label: "Metro / transport",
        name: "Darnagul metro station",
        time: "12 min",
      },
      { label: "School", name: "School No. 244", time: "5 min" },
      { label: "Supermarket", name: "Araz Supermarket", time: "In the building" },
      { label: "Park", name: "Heydar Aliyev Park", time: "17 min" },
      { label: "Clinic", name: "Hayat Clinic", time: "7 min" },
    ],
    routeLabel: "Directions to the sales office",
  },

  contactPage: {
    titleLines: ["Have a question?", "Talk to our team."],
    office: {
      label: "Sales office",
      details: [
        { label: "Phone" },
        { label: "WhatsApp", value: "Message us in one click" },
        { label: "Opening hours" },
        { label: "Address", value: "Baku, Abay Kunanbayev Street" },
      ],
    },
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        question: "How is the apartment price calculated?",
        answer:
          "The price depends on the area, floor and view. Our sales manager will give you the exact price of the apartment you choose.",
      },
      {
        question: "What payment options are available?",
        answer:
          "You can buy an apartment with a cash payment, an instalment plan or a mortgage with a 20% down payment.",
      },
      {
        question: "Can I reserve an apartment online?",
        answer:
          "Yes. Choose an apartment and send a request — our manager will contact you, and the apartment will be reserved in your name for 3 business days.",
      },
      {
        question: "Are renovated apartments available?",
        answer:
          "No, apartments are handed over unfinished.",
      },
      {
        question: "When will construction be completed?",
        answer:
          "The project is scheduled for handover by January 2027.",
      },
    ],
    meetingLabel: "Book a meeting",
  },

  paymentCalculator: {
    title: "Calculate your payment.",
    subtitle: "See a sample payment plan for your chosen apartment in seconds.",
    formTitle: "Payment calculator",
    planTitle: "Sample plan",
  },

  constructionProgress: {
    title: "Construction progress.",
    subtitle: "Track our progress, date by date.",
    featured: {
      date: "September 2026",
      title: "Building B — façade and interior works completed",
      progressLabel: "Overall progress",
    },
    updates: [
      { date: "August 2026", title: "Building A" },
      { date: "July 2026", title: "Underground parking" },
      { date: "June 2026", title: "Courtyard infrastructure" },
      { date: "May 2026", title: "Building C" },
    ],
    allUpdatesLabel: "All updates",
  },

  quickSearch: {
    title: "Quick apartment search",
    buttonLabel: "Show available apartments",
  },

  footer: {
    title: "In the city. Closer to nature.",
    subtitle: "A digital experience built for choosing and buying your home.",
    description:
      "Leave your number — our sales team will contact you during working hours.",
    actions: [
      { label: "Select an Apartment" },
      { label: "Get advice" },
      { label: "Location" },
    ],
    form: {
      title: "We'll call you",
      phoneLabel: "Phone number",
      submitLabel: "Send",
      successMessage: "Thank you! Our sales team will contact you shortly.",
    },
    copyright: "Çinarlı Park. All rights reserved.",
    links: [
      { label: "Project" },
      { label: "Apartments" },
      { label: "Gallery" },
      { label: "News" },
      { label: "Contact" },
      {},
      {},
    ],
  },

  seo: {
    tagline: "In the city. Closer to nature.",
    locationLabel: "Baku, Binagadi district",
    home: {
      title: "Çinarlı Park — new-build apartments in Baku",
      description:
        "Çinarlı Park is a new residential complex with a green, car-free courtyard in Baku's Binagadi district. 2- and 3-room apartments, underground parking, close to the metro.",
    },
    apartments: {
      title: "Apartments — 2- and 3-room new-build apartments",
      description:
        "Choose apartments at Çinarlı Park by rooms, area, floor and status: floor plans, room areas and availability.",
    },
    contact: {
      title: "Contact — sales office",
      description:
        "Çinarlı Park sales office: phone, WhatsApp, opening hours and address. FAQs about price, down payment and reservations.",
    },
    news: {
      "title": "News — construction and project updates",
      "description": "The latest from Çinarlı Park: construction progress, the sales office and project updates."
    },
    gallery: {
      title: "Gallery — project photos",
      description:
        "Çinarlı Park photo gallery: building exteriors, apartment interiors, balconies, courtyard and floor plans.",
    },
  },

  projectOverview: {
    titleLines: ["In the city.", "Closer to nature."],
    description:
      "Çinarlı Park is a modern residential complex that brings together city convenience, family life and greenery.",
    stats: [
      { label: "buildings" },
      { label: "apartments" },
      { value: "1.5 ha", label: "enclosed courtyard" },
      { value: "2 levels", label: "underground parking" },
    ],
    features: [
      {
        title: "Designed for families",
        description: "A spacious courtyard, play areas and a quiet interior space.",
      },
      {
        title: "Green living",
        description: "A car-free courtyard and greenery every day.",
      },
      {
        title: "Everything within reach",
        description: "Easy access to work, schools and services.",
      },
    ],
  },
  // Same order as news in src/data/mock.js.
  news: [
    {
      "title": "Façade works have started in Building B",
      "summary": "With the structural frame complete, installation of the façade cladding and window systems has begun in Building B.",
      "body": "The structural frame of Building B was completed at the end of August, and façade works began in the first week of September. The façade uses the natural-toned cladding materials specified in the design.\n\nAt the same time, window installation and interior utility works continue in the building. You can follow construction progress in the “Construction” section of the website."
    },
    {
      "title": "The sales office is now open at weekends",
      "summary": "Our sales office now welcomes visitors on Saturdays and Sundays for apartment viewings and consultations.",
      "body": "To make things easier for buyers, the sales office has extended its opening hours. It is open 10:00–19:00 on weekdays and 11:00–17:00 on Saturdays and Sundays.\n\nTo book a meeting in advance, leave your number in the form on the website or give us a call."
    },
    {
      "title": "Underground parking works reach 92%",
      "summary": "Structural works on the two-level underground car park are almost complete.",
      "body": "Concrete and waterproofing works are nearly finished in the two-level car park beneath the complex. Ventilation, lighting and security systems will be installed next.\n\nThanks to the car park, the courtyard stays completely car-free — a safer and calmer environment for children and families."
    }
  ],
  maintenance: {
    title: "Website under construction",
    text: "The Çinarlı Park website is being updated and will be back shortly. To learn about the apartments, leave your number and our sales team will call you.",
  },
};

export default en;
