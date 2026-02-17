import type { SlideType } from "@/lib/pitch/types";

const slideTypeKeywords: Record<SlideType, string[]> = {
  title: ["vision", "mission", "future", "company", "startup", "tagline"],
  problem: [
    "problem",
    "pain",
    "friction",
    "manual",
    "inefficient",
    "broken",
    "challenge",
  ],
  solution: ["solution", "platform", "approach", "fix", "resolve", "unlock"],
  product: ["product", "workflow", "feature", "demo", "technology", "engine"],
  market: ["market", "tam", "sam", "som", "opportunity", "segment", "industry"],
  "business-model": [
    "business model",
    "pricing",
    "revenue",
    "subscription",
    "gross margin",
    "ltv",
    "cac",
  ],
  traction: [
    "traction",
    "growth",
    "mrr",
    "arr",
    "users",
    "retention",
    "engagement",
  ],
  "go-to-market": [
    "go-to-market",
    "gtm",
    "distribution",
    "sales",
    "channel",
    "acquisition",
  ],
  competition: [
    "competition",
    "competitor",
    "positioning",
    "differentiation",
    "alternative",
  ],
  team: ["team", "founder", "leadership", "advisor", "operator", "experience"],
  financials: [
    "financial",
    "forecast",
    "projection",
    "burn",
    "runway",
    "p&l",
    "ebitda",
  ],
  ask: ["ask", "raising", "funding", "capital", "use of funds", "round"],
};

interface InferredSlideType {
  slideType: SlideType;
  confidence: number;
}

function countMatches(source: string, keyword: string): number {
  if (!keyword) {
    return 0;
  }

  let count = 0;
  let startIndex = 0;
  while (startIndex < source.length) {
    const index = source.indexOf(keyword, startIndex);
    if (index === -1) {
      break;
    }
    count += 1;
    startIndex = index + keyword.length;
  }

  return count;
}

export function inferSlideType(title: string, text: string): InferredSlideType {
  const normalized = `${title} ${text}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return { slideType: "product", confidence: 0.1 };
  }

  const scores = (
    Object.entries(slideTypeKeywords) as Array<[SlideType, string[]]>
  ).map(([slideType, keywords]) => {
    const score = keywords.reduce((total, keyword) => {
      const base = countMatches(normalized, keyword.toLowerCase());
      return total + base;
    }, 0);

    return { slideType, score };
  });

  scores.sort((a, b) => b.score - a.score);

  const best = scores[0];
  const second = scores[1];

  if (!best || best.score === 0) {
    return {
      slideType: title.trim().length < 35 ? "title" : "product",
      confidence: 0.2,
    };
  }

  const spread = Math.max(best.score - (second?.score || 0), 0);
  const confidence = Math.min(
    0.45 + spread * 0.12 + Math.min(best.score, 4) * 0.08,
    0.96,
  );

  return {
    slideType: best.slideType,
    confidence,
  };
}
