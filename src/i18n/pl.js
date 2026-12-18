// DRAFT - pending owner approval
export const pl = {
  langLabel: "Polski",
  langCode: "PL",
  skipToContent: "Przejdź do treści głównej",
  eyebrow: "PG GROUP / POLSKA",
  nav: {
    home: "Strona główna",
    company: "Firma",
    products: "Produkty",
    industries: "Branże",
    manufacturing: "Produkcja",
    qualityDocuments: "Jakość i dokumenty",
    contact: "Kontakt",
    privacy: "Polityka prywatności",
    requestQuote: "Poproś o wycenę",
    menuOpen: "Otwórz menu",
    menuClose: "Zamknij menu",
    mainLabel: "Nawigacja główna",
    breadcrumbLabel: "Ścieżka nawigacji",
    languageSwitchLabel: "Zmień język",
  },
  home: {
    title: "Valence Chem — Chemia specjalistyczna dla produkcji przemysłowej",
    description:
      "Działając w Polsce, Valence Chem rozwija ofertę dodatków, promotorów adhezji i katalizatorów dla przemysłu europejskiego.",
    heroHeading: "Chemia specjalistyczna dla produkcji przemysłowej",
    heroSub:
      "Działając w Polsce, Valence Chem rozwija ofertę dodatków, promotorów adhezji i katalizatorów dla przemysłu europejskiego.",
    heroPrimaryCta: "Poznaj produkty",
    heroSecondaryCta: "Poproś o wycenę",
    portfolioIndexTitle: "Struktura oferty",
    statFamilies: "Grupy produktów",
    statCategories: "Kategorie",
    statIndustries: "Branże",
    otherPortfoliosLabel: "Pozostałe obszary",
    featuredHeading: "Wybrane grupy produktów",
    featuredIntro:
      "Kluczowe obszary oferty rozwijane z myślą o europejskich odbiorcach przemysłowych i twórcach formulacji.",
    viewAllProducts: "Zobacz wszystkie produkty",
    industriesHeading: "Branże",
    industriesIntro:
      "Przeglądaj chemię specjalistyczną według branży, aby przejść do tych samych kart produktów.",
    viewAllIndustries: "Wszystkie branże",
    updateEyebrow: "Aktualizacja produkcyjna",
    polandEyebrow: "Produkcja",
    polandTeaserHeading: "Nasze plany w Polsce",
    polandTeaserBody:
      "Planujemy rozwój zdolności produkcyjnych w Polsce. W miarę postępów projektu będziemy publikować informacje o zakładzie, obsługiwanych grupach produktów oraz realizowanych etapach produkcji.",
    polandTeaserCta: "Poznaj nasze plany",
    contactHeading: "Omów wymagania produkcyjne",
    contactSub:
      "Prześlij opis zastosowania, docelową specyfikację i przybliżony wolumen. Bez zakładania konta.",
  },
  company: {
    title: "O Valence Chem — Valence Chem",
    description:
      "Valence Chem to dział chemii specjalistycznej tworzony przez PG Group w Polsce.",
    heading: "O Valence Chem",
    body: "Valence Chem to dział chemii specjalistycznej, który PG Group tworzy w Polsce. Skupiamy się na materiałach wykorzystywanych przez producentów do poprawy parametrów paliw, łączenia różnych powierzchni oraz kontroli reakcji w produkcji przemysłowej.",
    qualityHeading: "Jakość produktu i dokumentacja",
    qualityBody:
      "Wskaż, jaką specyfikację musi spełniać Twój proces. Przy każdym zapytaniu potwierdzimy proponowany gatunek, miejsce wytwarzania oraz dostępne do wglądu dokumenty techniczne i bezpieczeństwa. Jeśli potrzebujesz wyników badań dla konkretnej partii, uwzględnij to w zapytaniu.",
    detailsHeading: "Dane rejestrowe",
    labels: {
      brand: "Nazwa działalności",
      legal: "Podmiot prawny",
      address: "Adres siedziby",
      email: "E-mail",
      phone: "Telefon",
    },
  },
  products: {
    title: "Produkty — Valence Chem",
    description:
      "Chemia rafineryjna, petrochemiczna, wydobywcza, dodatki do paliw oraz przemysłowa chemia specjalistyczna dla rynku europejskiego.",
    heading: "Produkty",
    subtitle:
      "Rafinacja • Petrochemia • Ropa i gaz • Dodatki do paliw • Przemysłowa chemia specjalistyczna",
    intro:
      "Dobór produktu, specyfikacja i dostawa mogą zostać omówione zgodnie z wymaganiami procesowymi i zastosowaniem klienta.",
    tabFamily: "Według grupy produktów",
    tabIndustry: "Według branży",
    viewModeLabel: "Przeglądaj produkty według",
    searchLabel: "Filtruj według nazwy produktu",
    searchPlaceholder: "Szukaj nazwy produktu…",
    searchClear: "Wyczyść",
    noResults: "Żaden produkt nie odpowiada wyszukiwanej frazie.",
    itemCount: (count) => {
      if (count === 1) return "1 produkt";
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
        return `${count} produkty`;
      }
      return `${count} produktów`;
    },
    viewFamily: "Zobacz grupę",
    viewIndustry: "Zobacz branżę",
  },
  productDetail: {
    titleSuffix: "Valence Chem",
    applicationLabel: "Typowe zastosowanie",
    gradeLabel: "Zatwierdzony gatunek",
    manufacturerLabel: "Producent",
    originLabel: "Kraj pochodzenia",
    packagingLabel: "Opakowanie",
    availabilityLabel: "Dostępność",
    specsHeading: "Zweryfikowane właściwości",
    specsColumns: {
      property: "Właściwość",
      value: "Wartość",
      unit: "Jednostka",
      method: "Metoda badania",
    },
    docsHeading: "Dokumenty",
    industriesHeading: "Branże",
    regulatoryNoteHeading: "Uwaga handlowa i regulacyjna",
    regulatoryNote:
      "Konkretny gatunek produktu, przydatność techniczna, opakowanie, minimalna wielkość zamówienia, cena, czas realizacji, karty SDS/TDS, status REACH/CLP oraz dostępność na rynku europejskim podlegają potwierdzeniu przed przygotowaniem oferty lub dostawą. Ostateczny dobór produktu powinien opierać się na warunkach procesowych i wymaganiach technicznych klienta.",
    requestQuote: "Poproś o wycenę",
    discussApplication: "Omów to zastosowanie",
    backToFamily: "Wróć do grupy",
    notFoundHeading: "Nie znaleziono produktu",
  },
  industries: {
    title: "Branże — Valence Chem",
    description:
      "Znajdź chemię specjalistyczną według sektora przemysłu: rafinacja, paliwa, powłoki, polimery, środki smarne i synteza chemiczna.",
    heading: "Branże",
    intro:
      "Wybierz branżę, aby przejść do powiązanych pozycji produktowych oraz zagadnień technicznych wartych wskazania w zapytaniu.",
    discussCta: "Omów to zastosowanie",
    productsHeading: "Powiązane produkty",
    categoryHeader: "Produkt",
    applicationHeader: "Typowe zastosowanie",
  },
  manufacturing: {
    title: "Nasze plany w Polsce — Valence Chem",
    description:
      "Planujemy rozwój zdolności produkcyjnych w Polsce. Zweryfikowane informacje o zakładzie i produkcji będą publikowane w miarę postępów projektu.",
    heading: "Nasze plany w Polsce",
    body: "Planujemy rozwój zdolności produkcyjnych w Polsce. W miarę postępów projektu będziemy publikować informacje o zakładzie, obsługiwanych grupach produktów oraz realizowanych etapach produkcji.",
    factsHeading: "Szczegóły produkcji",
    fields: {
      siteOperator: "Operator zakładu",
      location: "Lokalizacja",
      productionStatus: "Status produkcji",
      process: "Etapy procesu",
      synthesis: "Synteza",
      blending: "Blending (mieszanie)",
      repacking: "Konfekcjonowanie",
      capacity: "Zdolność produkcyjna",
      capacityAsOf: "na dzień",
      qualityChecks: "Kontrola jakości",
      packaging: "Opakowania",
      certificates: "Certyfikaty",
      sourcingNote: "Informacja o dostawach",
    },
    externalHeading: "Producent zewnętrzny",
    externalDisclaimer:
      "Wskazany odrębnie od Valence Chem.",
    externalFields: {
      name: "Producent",
      location: "Lokalizacja",
      role: "Rola",
      note: "Uwagi",
    },
    docsLinkHeading: "Jakość i dokumenty",
    docsLinkBody:
      "Sprawdź, jak potwierdzamy dokumentację techniczną i bezpieczeństwa dla każdego zapytania, lub poproś o karty TDS/SDS.",
    docsLinkCta: "Przejdź do Jakość i dokumenty",
  },
  qualityDocs: {
    title: "Jakość i dokumenty — Valence Chem",
    description:
      "Karty techniczne (TDS), karty charakterystyki (SDS) oraz zapytania o dokumentację dla konkretnych partii w Valence Chem.",
    heading: "Jakość i dokumenty",
    qualityHeading: "Jakość produktu i dokumentacja",
    qualityBody:
      "Wskaż, jaką specyfikację musi spełniać Twój proces. Przy każdym zapytaniu potwierdzimy proponowany gatunek, miejsce wytwarzania oraz dostępne do wglądu dokumenty techniczne i bezpieczeństwa. Jeśli potrzebujesz wyników badań dla konkretnej partii, uwzględnij to w zapytaniu.",
    listHeading: "Dostępne dokumenty",
    requestDocsCta: "Poproś o dokumenty",
    revisionLabel: "Wersja",
    dateLabel: "Data",
    languageNames: { pl: "Polski (PL)", en: "Angielski (EN)" },
    downloadLabel: "Otwórz PDF",
    backToManufacturing: "Wróć do sekcji Produkcja",
  },
  contact: {
    title: "Kontakt i zapytanie ofertowe — Valence Chem",
    description:
      "Prześlij opis zastosowania, docelową specyfikację, przybliżony wolumen i miejsce dostawy, aby omówić wymagania produkcyjne.",
    heading: "Omów wymagania produkcyjne",
    body: "Kwalifikujesz nowego dostawcę lub planujesz próbę produkcyjną? Prześlij nam opis zastosowania, docelową specyfikację, przybliżone roczne zapotrzebowanie oraz miejsce dostawy. Nasz zespół przeanalizuje wymagania i potwierdzi kolejny krok.",
    detailsHeading: "Kontakt bezpośredni",
  },
  form: {
    selectedProductLabel: "Wybrany produkt",
    selectedFamilyLabel: "Wybrana grupa produktów",
    companyLabel: "Firma",
    companyPlaceholder: "np. Nazwa firmy Sp. z o.o.",
    contactNameLabel: "Osoba kontaktowa",
    contactNamePlaceholder: "Imię i nazwisko",
    emailLabel: "Służbowy adres e-mail",
    emailPlaceholder: "imie@firma.pl",
    applicationLabel: "Zastosowanie lub produkt",
    applicationPlaceholder:
      "Opisz proces, docelową specyfikację lub wymaganie produktowe…",
    quantityLabel: "Ilość",
    quantityPlaceholder: "np. 25",
    unitLabel: "Jednostka",
    units: {
      kg: "kg",
      t: "t",
      L: "L",
      m3: "m³",
      other: "Inna",
    },
    deliveryCountryLabel: "Kraj dostawy",
    deliveryCountryPlaceholder: "np. Polska, Niemcy",
    targetDateLabel: "Planowany termin",
    documentsLegend: "Wnioskowane dokumenty (opcjonalnie)",
    docOptions: {
      tds: "TDS (karta techniczna)",
      sds: "SDS (karta charakterystyki)",
      batch: "Wyniki badań dla konkretnej partii",
    },
    optionalHint: "Opcjonalnie",
    consentPrefix:
      "Wyrażam zgodę na przetwarzanie przez PG GROUP Sp. z o.o. przekazanych danych w celu udzielenia odpowiedzi na niniejsze zapytanie, zgodnie z",
    consentLink: "polityką prywatności",
    submit: "Wyślij zapytanie",
    submitting: "Wysyłanie…",
    honeypotLabel: "Strona internetowa",
    successTitle: "Zapytanie zostało wysłane",
    successBody:
      "Dziękujemy. Zapytanie zostało poprawnie przesłane. Nasz zespół zapozna się z wymaganiami i potwierdzi kolejny krok.",
    sendAnother: "Wyślij kolejne zapytanie",
    errorTitle: "Nie udało się wysłać zapytania",
    errorBody:
      "Nie mogliśmy teraz przesłać formularza. Spróbuj ponownie lub napisz bezpośrednio na adres",
    configErrorDev:
      "[QuoteForm] Brak konfiguracji VITE_FORM_ENDPOINT. Skopiuj .env.example do .env i ustaw adres usługi formularzy.",
    validation: {
      company: "Podaj nazwę firmy.",
      contactName: "Podaj imię i nazwisko osoby kontaktowej.",
      emailRequired: "Podaj służbowy adres e-mail.",
      emailInvalid: "Podaj poprawny adres e-mail.",
      application: "Opisz zastosowanie lub produkt.",
      consent: "Potwierdź zgodę na przetwarzanie danych w celu obsługi zapytania.",
    },
    requiredNote: "Pole wymagane",
  },
  privacy: {
    title: "Polityka prywatności — Valence Chem",
    description:
      "Zasady przetwarzania danych osobowych przesyłanych przez formularz zapytania na stronie Valence Chem przez PG GROUP Sp. z o.o.",
    heading: "Polityka prywatności",
    draftNotice:
      "Projekt dokumentu — wymaga zatwierdzenia przez właściciela i weryfikacji prawnej przed publikacją.",
    sections: [
      {
        heading: "1. Administrator danych",
        body: "Administratorem danych osobowych przekazywanych za pośrednictwem niniejszej strony jest PG GROUP Sp. z o.o. (Valence Chem), ul. Taneczna 34, 08-404 Gorzno, Polska (KRS: 0001176314, NIP: 8262228642, REGON: 541908663).",
      },
      {
        heading: "2. Zakres przetwarzanych danych",
        body: "Po wysłaniu formularza zapytania przetwarzamy podane informacje: nazwę firmy, imię i nazwisko osoby kontaktowej, służbowy adres e-mail, opis zastosowania lub produktu, opcjonalny wolumen, jednostkę, kraj dostawy, planowany termin, wybrane dokumenty, język strony oraz adres URL strony, z której wysłano zapytanie.",
      },
      {
        heading: "3. Cel i podstawa prawna",
        body: "Dane są przetwarzane wyłącznie w celu rozpatrzenia zapytania technicznego lub handlowego, udzielenia odpowiedzi oraz podjęcia działań przed ewentualnym zawarciem umowy dostawy (art. 6 ust. 1 lit. b oraz lit. f RODO, a w zakresie udzielonej zgody art. 6 ust. 1 lit. a RODO).",
      },
      {
        heading: "4. Okres przechowywania i odbiorcy",
        body: "Dane z formularza przekazywane są przez skonfigurowaną usługę dostarczania formularzy wyłącznie do skrzynki sprzedażowej i przechowywane jedynie przez okres niezbędny do obsługi zapytania oraz wypełnienia obowiązków wynikających z przepisów prawa.",
      },
      {
        heading: "5. Prawa wynikające z RODO",
        body: "Przysługuje Ci prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych, wniesienia sprzeciwu, cofnięcia zgody w dowolnym momencie oraz wniesienia skargi do organu nadzorczego (Prezes Urzędu Ochrony Danych Osobowych).",
      },
      {
        heading: "6. Kontakt w sprawach ochrony danych",
        body: "W sprawach dotyczących danych osobowych prosimy o kontakt pod adresem pggroup.international@yahoo.com.",
      },
    ],
  },
  notFound: {
    title: "Nie znaleziono strony — Valence Chem",
    heading: "Nie znaleziono strony",
    body: "Strona, której szukasz, nie istnieje lub została przeniesiona.",
    homeCta: "Wróć na stronę główną",
    productsCta: "Przeglądaj produkty",
  },
  footer: {
    tagline:
      "Dział chemii specjalistycznej PG GROUP Sp. z o.o. w Polsce, obsługujący przemysł europejski.",
    navHeading: "Nawigacja",
    contactHeading: "Firma",
    rights: (year) => `© ${year} PG GROUP Sp. z o.o. / Valence Chem`,
  },
};
