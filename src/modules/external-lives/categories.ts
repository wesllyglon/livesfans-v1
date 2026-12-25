export interface LiveSubcategory {
  name: string;
  slug: string;
  keywords: string[];
  bellooTag?: string;
}

export const LIVE_SUBCATEGORIES: LiveSubcategory[] = [
  {
    name: "Amador",
    slug: "amador",
    keywords: ["amador", "amateur", "homemade", "real", "natural", "girl next door"],
    bellooTag: "girls",
  },
  {
    name: "Casal",
    slug: "casal",
    keywords: ["casal", "couple", "couples", "boyfriend", "husband", "duo"],
    bellooTag: "couples",
  },
  {
    name: "Mature",
    slug: "mature",
    keywords: ["mature", "madura", "40+", "50+", "older", "cougar"],
    bellooTag: "girls",
  },
  {
    name: "Milf",
    slug: "milf",
    keywords: ["milf", "mom", "mommy", "curvy", "hotwife"],
    bellooTag: "girls",
  },
  {
    name: "Group",
    slug: "group",
    keywords: ["group", "grupo", "threesome", "orgy", "party", "menage"],
    bellooTag: "couples",
  },
  {
    name: "Sexo",
    slug: "sexo",
    keywords: ["sexo", "sex", "fuck", "hardcore", "pussy", "cock", "cum", "oral"],
    bellooTag: "girls",
  },
  {
    name: "Consolo",
    slug: "consolo",
    keywords: ["consolo", "dildo", "toy", "toys", "vibrator", "lovense", "lush"],
    bellooTag: "girls",
  },
  {
    name: "Lesbian",
    slug: "lesbian",
    keywords: ["lesbian", "lesbica", "girls", "two girls", "girl on girl", "pussy licking"],
    bellooTag: "couples",
  },
  {
    name: "Blonde",
    slug: "blonde",
    keywords: ["blonde", "loira", "blond"],
    bellooTag: "girls",
  },
  {
    name: "Ebone",
    slug: "ebone",
    keywords: ["ebone", "ebony", "black", "negra", "chocolate", "african"],
    bellooTag: "girls",
  },
  {
    name: "Asian",
    slug: "asian",
    keywords: ["asian", "asiatica", "japanese", "korean", "chinese", "thai", "pinay"],
    bellooTag: "girls",
  },
];

export function findSubcategoryBySlug(slug: string): LiveSubcategory | undefined {
  return LIVE_SUBCATEGORIES.find(
    (cat) => cat.slug.toLowerCase() === slug.trim().toLowerCase()
  );
}

export function matchesSubcategoryText(
  textCorpus: string,
  slug: string
): boolean {
  const cat = findSubcategoryBySlug(slug);
  if (!cat) return true;
  const normalized = textCorpus.toLowerCase();
  return cat.keywords.some((kw) => normalized.includes(kw));
}
