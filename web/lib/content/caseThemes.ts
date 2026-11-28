export type CaseTheme = {
  book: string; // cover and book spines
  ink: string; // text on the cover
  glow: string; // page background of the case view
  vk: string; // text colour on the glow background
  a: string; // accent
};

const themes: Record<string, CaseTheme> = {
  traveller: {
    book: "#001431",
    ink: "#F2D718",
    glow: "#F2D718",
    vk: "#19191C",
    a: "#F2D718",
  },
  "lunch-box": {
    book: "#7C2D12",
    ink: "#FFE8D2",
    glow: "#FF9F43",
    vk: "#2A1205",
    a: "#EA580C",
  },
  "aegis-vpn": {
    book: "#1E1B4B",
    ink: "#C7D2FE",
    glow: "#818CF8",
    vk: "#0F0B2E",
    a: "#6366F1",
  },
  squaddrop: {
    book: "#07130D",
    ink: "#39F58A",
    glow: "#22C972",
    vk: "#04110A",
    a: "#39F58A",
  },
};

const fallback: CaseTheme = {
  book: "#1F2937",
  ink: "#F2D718",
  glow: "#F2D718",
  vk: "#161616",
  a: "#F2D718",
};

export function getCaseTheme(slug: string): CaseTheme {
  return themes[slug] ?? fallback;
}