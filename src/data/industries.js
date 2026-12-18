// DRAFT (pl) - pending owner approval
export const industries = [
  {
    slug: "fuel-blending-distribution",
    icon: "fuel",
    name: {
      pl: "Blending i dystrybucja paliw",
      en: "Fuel blending & distribution",
    },
    prompt: {
      pl: "Opisz rodzaj paliwa, obowiązującą specyfikację i docelową właściwość (właściwości myjące, stabilność magazynowa, właściwości niskotemperaturowe).",
      en: "Tell us your fuel type, applicable specification and target property (detergency, storage stability, cold-flow).",
    },
    briefFields: [
      { pl: "Rodzaj paliwa", en: "Fuel type" },
      { pl: "Specyfikacja docelowa", en: "Applicable specification" },
      { pl: "Docelowa właściwość", en: "Target property" },
    ],
  },
  {
    slug: "coatings-inks-adhesives",
    icon: "layers",
    name: {
      pl: "Powłoki, farby drukarskie i kleje",
      en: "Coatings, inks & adhesives",
    },
    prompt: {
      pl: "Wskaż podłoża (metal, szkło, tworzywo sztuczne), układ spoiwa oraz metodę próby adhezji wymaganą dla Twojej formulacji.",
      en: "Share the substrates (metal, glass, plastic), binder system and adhesion test your formulation must meet.",
    },
    briefFields: [
      { pl: "Podłoża", en: "Substrates" },
      { pl: "Układ spoiwa", en: "Binder system" },
      { pl: "Metoda próby adhezji", en: "Adhesion test method" },
    ],
  },
  {
    slug: "resins-polymers",
    icon: "atom",
    name: {
      pl: "Żywice i polimery",
      en: "Resins & polymers",
    },
    prompt: {
      pl: "Podaj typ chemii żywicy, warunki procesowe i wymagany czas utwardzania lub sieciowania.",
      en: "Share your resin chemistry, process conditions and required cure or crosslinking time.",
    },
    briefFields: [
      { pl: "Chemia żywicy", en: "Resin chemistry" },
      { pl: "Warunki procesowe", en: "Process conditions" },
      { pl: "Czas utwardzania", en: "Required cure time" },
    ],
  },
  {
    slug: "refining-petrochemicals",
    icon: "factory",
    name: {
      pl: "Rafinacja i petrochemia",
      en: "Refining & petrochemicals",
    },
    prompt: {
      pl: "Wskaż strumień procesowy objęty problemem oraz sposób pomiaru poprawy (np. rozdział olej-woda, kontrola osadów).",
      en: "Tell us which process stream is affected and how improvement will be measured (e.g., oil-water separation, deposit control).",
    },
    briefFields: [
      { pl: "Strumień procesowy", en: "Process stream" },
      { pl: "Zjawisko / osady", en: "Target issue" },
      { pl: "Kryterium poprawy", en: "Success metric" },
    ],
  },
  {
    slug: "oil-gas-production",
    icon: "droplets",
    name: {
      pl: "Wydobycie ropy i gazu",
      en: "Oil & gas production",
    },
    prompt: {
      pl: "Opisz układ, media oraz wyzwanie związane z ciągłością przepływu lub integralnością instalacji.",
      en: "Describe your system, fluids and the flow-assurance or asset-integrity challenge to address.",
    },
    briefFields: [
      { pl: "Układ i instalacja", en: "System / asset" },
      { pl: "Media", en: "Process fluids" },
      { pl: "Problem przepływu", en: "Flow-assurance issue" },
    ],
  },
  {
    slug: "lubricants",
    icon: "cog",
    name: {
      pl: "Środki smarne i smary plastyczne",
      en: "Lubricants & greases",
    },
    prompt: {
      pl: "Podaj olej bazowy, docelowe wymagania użytkowe oraz stosowane metody badań.",
      en: "Share your base oil, target performance criteria and applicable test methods.",
    },
    briefFields: [
      { pl: "Olej bazowy", en: "Base oil" },
      { pl: "Wymagania użytkowe", en: "Performance targets" },
      { pl: "Metody badań", en: "Test methods" },
    ],
  },
  {
    slug: "pulp-paper-textiles",
    icon: "scroll",
    name: {
      pl: "Celuloza, papier i tekstylia",
      en: "Pulp, paper & textiles",
    },
    prompt: {
      pl: "Wskaż etap procesu oraz oczekiwany efekt technologiczny.",
      en: "Tell us the process step and the target result you want to achieve.",
    },
    briefFields: [
      { pl: "Etap procesu", en: "Process step" },
      { pl: "Oczekiwany efekt", en: "Target result" },
      { pl: "Warunki pracy", en: "Operating conditions" },
    ],
  },
  {
    slug: "chemical-synthesis",
    icon: "flask",
    name: {
      pl: "Synteza chemiczna",
      en: "Chemical synthesis",
    },
    prompt: {
      pl: "Opisz typ reakcji, warunki prowadzenia procesu oraz docelową wydajność lub czystość.",
      en: "Share the reaction type, process conditions and target yield or purity.",
    },
    briefFields: [
      { pl: "Typ reakcji", en: "Reaction type" },
      { pl: "Warunki procesu", en: "Process conditions" },
      { pl: "Wydajność / czystość", en: "Target yield or purity" },
    ],
  },
];
