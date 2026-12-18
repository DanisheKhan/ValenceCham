// All structured manufacturing fields start empty at launch.
// Empty fields are hidden automatically; the entire facts block stays hidden
// until at least one field is populated with confirmed, site-specific facts.
//
// Process stages (distinguished separately when confirmed):
//   synthesis: { pl, en } | string | null
//   blending:  { pl, en } | string | null
//   repacking: { pl, en } | string | null
//
// capacity shape: { value, unit, date } | null
// externalManufacturer shape: { name, location, role, note } | null
// images shape: [{ src, alt: { pl, en }, caption: { pl, en } }]
// certificates shape: [{ name, issuer, validUntil, url }]

export const manufacturing = {
  showPlans: true,
  siteOperator: null,
  location: null,
  productionStatus: null,
  process: {
    synthesis: null,
    blending: null,
    repacking: null,
  },
  capacity: null,
  qualityChecks: null,
  packaging: null,
  certificates: [],
  externalManufacturer: null,
  sourcingNote: null,
  images: [],
};
