// Empty at launch.
// Add approved TDS/SDS entries here using this shape:
// {
//   id: "doc-slug",
//   title: { pl: "...", en: "..." },
//   type: "TDS" | "SDS",
//   lang: "pl" | "en",
//   date: "YYYY-MM-DD",
//   revision: "1.0",
//   url: "/docs/example.pdf",
//   productSlug: null, // optional
//   status: "published" | "draft",
//   isCurrent: true,
//   supersededBy: null, // set to new doc id to hide old revision automatically
// }
export const documents = [];
