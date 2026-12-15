export type SupportedLanguage = "en" | "kn";

export interface TranslationDictionary {
  nav: {
    home: string;
    destinations: string;
    fareCalculator: string;
    services: string;
    about: string;
    contact: string;
    callAuto: string;
    whatsapp: string;
  };
  availability: {
    available: string;
    on_ride: string;
    offline: string;
    stale: string;
    lastUpdated: string;
  };
  hero: {
    pickupLabel: string;
    destinationLabel: string;
    selectDestinationPlaceholder: string;
    searchPlaceholder: string;
    checkFare: string;
    noResults: string;
    estimatedDistance: string;
    estimatedFare: string;
    fixedFareBadge: string;
    distanceFareBadge: string;
    bookWhatsapp: string;
    requestRide: string;
    callDriver: string;
    fareNote: string;
  };
  sections: {
    popularRoutesTitle: string;
    popularRoutesSubtitle: string;
    viewAllDestinations: string;
    bookNow: string;
    notSureTitle: string;
    notSureBody: string;
    calculateFareBtn: string;
    exploreCategoriesTitle: string;
    exploreCategoriesSubtitle: string;
    servicesTitle: string;
    servicesSubtitle: string;
    meetDriverTitle: string;
    vehicleLabel: string;
    languagesLabel: string;
    reviewsTitle: string;
    trustPoints: {
      quickBookingTitle: string;
      quickBookingDesc: string;
      transparentFareTitle: string;
      transparentFareDesc: string;
      localServiceTitle: string;
      localServiceDesc: string;
      directContactTitle: string;
      directContactDesc: string;
    };
  };
  footer: {
    serviceAreas: string;
    quickLinks: string;
    contactInfo: string;
    businessHours: string;
    privacyPolicy: string;
    fareDisclaimerTitle: string;
    copyright: string;
  };
}

export const dictionaries: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    nav: {
      home: "Home",
      destinations: "Destinations",
      fareCalculator: "Fare Calculator",
      services: "Services",
      about: "About",
      contact: "Contact",
      callAuto: "Call Auto",
      whatsapp: "WhatsApp",
    },
    availability: {
      available: "Available Now",
      on_ride: "On a Ride",
      offline: "Currently Offline",
      stale: "Contact Driver to Confirm",
      lastUpdated: "Updated",
    },
    hero: {
      pickupLabel: "From",
      destinationLabel: "To",
      selectDestinationPlaceholder: "Select Destination",
      searchPlaceholder: "Search place (e.g. Deralakatte, Konaje...)",
      checkFare: "Check Fare",
      noResults: "No matching destination found. Contact driver directly for a custom fare.",
      estimatedDistance: "Est. Distance",
      estimatedFare: "Estimated Fare",
      fixedFareBadge: "Fixed Route Fare",
      distanceFareBadge: "Distance Estimate",
      bookWhatsapp: "Book on WhatsApp",
      requestRide: "Request Ride",
      callDriver: "Call Driver",
      fareNote: "Estimated fare may require confirmation. Regulated or metered fares take precedence.",
    },
    sections: {
      popularRoutesTitle: "Popular Routes from Mudipu",
      popularRoutesSubtitle: "Quickly check estimated fares for frequently travelled local destinations.",
      viewAllDestinations: "View All Destinations",
      bookNow: "Book Now",
      notSureTitle: "Not sure about the fare?",
      notSureBody: "Use our fare calculator to check estimated travel charges before you travel.",
      calculateFareBtn: "Calculate Fare",
      exploreCategoriesTitle: "Explore by Category",
      exploreCategoriesSubtitle: "Find nearby hospitals, colleges, bus stands, and villages.",
      servicesTitle: "Our Services",
      servicesSubtitle: "Simple, direct local autorickshaw services tailored for Mudipu residents and visitors.",
      meetDriverTitle: "Meet Your Driver",
      vehicleLabel: "Vehicle",
      languagesLabel: "Languages",
      reviewsTitle: "Passenger Feedback",
      trustPoints: {
        quickBookingTitle: "Quick Contact",
        quickBookingDesc: "Call or WhatsApp directly",
        transparentFareTitle: "Upfront Estimates",
        transparentFareDesc: "Know approximate charges",
        localServiceTitle: "Mudipu & Nearby",
        localServiceDesc: "Local village & town coverage",
        directContactTitle: "No App Needed",
        directContactDesc: "No login or middlemen",
      },
    },
    footer: {
      serviceAreas: "Service Areas",
      quickLinks: "Quick Links",
      contactInfo: "Contact Driver",
      businessHours: "Service Hours",
      privacyPolicy: "Privacy Policy",
      fareDisclaimerTitle: "Fare Disclaimer",
      copyright: "Namma Auto Mudipu. Direct local autorickshaw service.",
    },
  },
  kn: {
    nav: {
      home: "ಮುಖಪುಟ",
      destinations: "ಸ್ಥಳಗಳು",
      fareCalculator: "ದರ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
      services: "ಸೇವೆಗಳು",
      about: "ನಮ್ಮ ಬಗ್ಗೆ",
      contact: "ಸಂಪರ್ಕ",
      callAuto: "ಆಟೋ ಕರೆ",
      whatsapp: "ವಾಟ್ಸಾಪ್",
    },
    availability: {
      available: "ಲಭ್ಯವಿದೆ",
      on_ride: "ಪ್ರಯಾಣದಲ್ಲಿದ್ದಾರೆ",
      offline: "ಸದ್ಯಕ್ಕೆ ಆಫ್‌ಲೈನ್",
      stale: "ದೃಢೀಕರಿಸಲು ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ",
      lastUpdated: "ನವೀಕರಿಸಿದ ಸಮಯ",
    },
    hero: {
      pickupLabel: "ಎಲ್ಲಿಂದ",
      destinationLabel: "ಎಲ್ಲಿಗೆ",
      selectDestinationPlaceholder: "ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      searchPlaceholder: "ಸ್ಥಳ ಹುಡುಕಿ (ಉದಾ: ದೇರಳಕಟ್ಟೆ, ಕೊಣಾಜೆ...)",
      checkFare: "ದರ ಪರಿಶೀಲಿಸಿ",
      noResults: "ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ದರಕ್ಕಾಗಿ ಚಾಲಕರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.",
      estimatedDistance: "ಅಂದಾಜು ದೂರ",
      estimatedFare: "ಅಂದಾಜು ದರ",
      fixedFareBadge: "ನಿಗದಿತ ದರ",
      distanceFareBadge: "ದೂರದ ಆಧಾರಿತ ಅಂದಾಜು",
      bookWhatsapp: "ವಾಟ್ಸಾಪ್ ಬುಕಿಂಗ್",
      requestRide: "ರೈಡ್ ವಿನಂತಿ",
      callDriver: "ಚಾಲಕರಿಗೆ ಕರೆ ಮಾಡಿ",
      fareNote: "ಅಂದಾಜು ದರಕ್ಕೆ ದೃಢೀಕರಣ ಅಗತ್ಯವಿರಬಹುದು. ನಿಯಂತ್ರಿತ ಅಥವಾ ಮೀಟರ್ ದರಗಳು ಅನ್ವಯವಾಗುತ್ತವೆ.",
    },
    sections: {
      popularRoutesTitle: "ಮುಡಿಪುವಿನಿಂದ ಪ್ರಮುಖ ಮಾರ್ಗಗಳು",
      popularRoutesSubtitle: "ಹೆಚ್ಚಾಗಿ ಪ್ರಯಾಣಿಸುವ ಸ್ಥಳಗಳ ಅಂದಾಜು ದರಗಳನ್ನು ತಕ್ಷಣ ಪರಿಶೀಲಿಸಿ.",
      viewAllDestinations: "ಎಲ್ಲಾ ಸ್ಥಳಗಳನ್ನು ನೋಡಿ",
      bookNow: "ಬುಕ್ ಮಾಡಿ",
      notSureTitle: "ದರದ ಬಗ್ಗೆ ಖಚಿತವಿಲ್ಲವೇ?",
      notSureBody: "ಪ್ರಯಾಣಿಸುವ ಮೊದಲು ಅಂದಾಜು ಆಟೋ ದರವನ್ನು ತಿಳಿಯಲು ನಮ್ಮ ದರ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಬಳಸಿ.",
      calculateFareBtn: "ದರ ಲೆಕ್ಕಹಾಕಿ",
      exploreCategoriesTitle: "ವಿಭಾಗದ ಪ್ರಕಾರ ಹುಡುಕಿ",
      exploreCategoriesSubtitle: "ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು, ಕಾಲೇಜುಗಳು, ಬಸ್ ನಿಲ್ದಾಣಗಳು ಮತ್ತು ಗ್ರಾಮಗಳನ್ನು ಹುಡುಕಿ.",
      servicesTitle: "ನಮ್ಮ ಸೇವೆಗಳು",
      servicesSubtitle: "ಮುಡಿಪು ನಿವಾಸಿಗಳು ಮತ್ತು ಪ್ರಯಾಣಿಕರಿಗಾಗಿ ಸರಳ ಮತ್ತು ನೇರ ಆಟೋ ಸೇವೆಗಳು.",
      meetDriverTitle: "ನಿಮ್ಮ ಚಾಲಕರನ್ನು ಭೇಟಿ ಮಾಡಿ",
      vehicleLabel: "ವಾಹನ",
      languagesLabel: "ಭಾಷೆಗಳು",
      reviewsTitle: "ಪ್ರಯಾಣಿಕರ ಅಭಿಪ್ರಾಯಗಳು",
      trustPoints: {
        quickBookingTitle: "ತ್ವರಿತ ಸಂಪರ್ಕ",
        quickBookingDesc: "ನೇರ ಕರೆ ಅಥವಾ ವಾಟ್ಸಾಪ್",
        transparentFareTitle: "ಪಾರದರ್ಶಕ ದರ",
        transparentFareDesc: "ಪ್ರಯಾಣದ ಮೊದಲೇ ಅಂದಾಜು ದರ",
        localServiceTitle: "ಮುಡಿಪು ಮತ್ತು ಸುತ್ತಮುತ್ತ",
        localServiceDesc: "ಗ್ರಾಮ ಮತ್ತು ಪಟ್ಟಣ ಸೇವೆ",
        directContactTitle: "ಆ್ಯಪ್ ಅಗತ್ಯವಿಲ್ಲ",
        directContactDesc: "ಲಾಗಿನ್ ಅಥವಾ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲ",
      },
    },
    footer: {
      serviceAreas: "ಸೇವಾ ಪ್ರದೇಶಗಳು",
      quickLinks: "ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು",
      contactInfo: "ಚಾಲಕರ ಸಂಪರ್ಕ",
      businessHours: "ಸೇವಾ ಸಮಯ",
      privacyPolicy: "ಗೌಪ್ಯತಾ ನೀತಿ",
      fareDisclaimerTitle: "ದರ ಸೂಚನೆ",
      copyright: "ನಮ್ಮ ಆಟೋ ಮುಡಿಪು. ನೇರ ಸ್ಥಳೀಯ ಆಟೋರಿಕ್ಷಾ ಸೇವೆ.",
    },
  },
};
