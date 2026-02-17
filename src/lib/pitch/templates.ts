import type { PromptTemplate } from "@/lib/pitch/types";

export const promptTemplates: PromptTemplate[] = [
  {
    id: "title-vision-reveal",
    name: "Title: Vision Reveal",
    slideType: "title",
    intent:
      "Set the emotional tone of the deck with a single high-confidence scene that signals mission and scale.",
    visualApproach: [
      "Create a cinematic hero image with clear directionality",
      "Make it feel ambitious but realistic for venture audiences",
      "Leave generous negative space for logo and headline",
    ],
    composition: [
      "Wide 16:9 frame with one strong focal plane",
      "Use strong horizon line or architectural vanishing point",
      "Keep center-right area visually calm for deck text overlay",
    ],
    lighting: "High-contrast cinematic light with controlled bloom",
    palette: "Deep navy and graphite with one electric accent",
    negativePrompt:
      "logo marks, text inside image, generic stock-photo look, over-saturation, low detail",
  },
  {
    id: "problem-fragmented-workflow",
    name: "Problem: Fragmented Workflow",
    slideType: "problem",
    intent:
      "Show the startup's customer losing time and money because existing workflows are chaotic.",
    visualApproach: [
      "Use one protagonist and one messy environment to make pain obvious in under two seconds",
      "Imply urgency without adding text in the image",
      "Make the scene feel expensive and emotionally draining",
    ],
    composition: [
      "16:9 cinematic framing",
      "Primary subject on left third, clutter and friction on right two-thirds",
      "Foreground object that symbolizes inefficiency (tabs, spreadsheets, sticky notes)",
    ],
    lighting: "Natural office lighting with high-contrast shadows",
    palette: "Muted neutrals with one sharp accent color",
    negativePrompt:
      "cartoon, anime, clipart, watermark, visible text, logos, low-res, extra limbs",
  },
  {
    id: "solution-clear-path",
    name: "Solution: Clear Path",
    slideType: "solution",
    intent:
      "Contrast the problem slide by visualizing clarity, confidence, and a clean process.",
    visualApproach: [
      "Use clear visual progression from chaos to order",
      "Convey momentum and precision with geometric structure",
      "Keep the scene realistic and enterprise-ready",
    ],
    composition: [
      "Strong leading lines toward a focal endpoint",
      "Balanced spacing and minimal clutter",
      "High-detail focal area and softer surrounding context",
    ],
    lighting: "Bright directional light with subtle volumetric depth",
    palette: "Clean whites, deep charcoal, and one brand-forward accent",
    negativePrompt:
      "fantasy artifacts, heavy grain, pixelation, childish style, logos, text overlays",
  },
  {
    id: "product-workflow-hero",
    name: "Product: Workflow Hero",
    slideType: "product",
    intent:
      "Present the product as the central orchestrator in a modern startup workflow.",
    visualApproach: [
      "Treat the product as the hero object",
      "Use depth and reflections to feel premium",
      "Show adjacent systems as connected nodes",
    ],
    composition: [
      "Hero object centered with radial support elements",
      "Use layered foreground/background for depth",
      "Leave negative space for optional slide text",
    ],
    lighting: "Studio-quality edge lighting with soft reflections",
    palette: "Dark slate base with cyan and amber highlights",
    negativePrompt:
      "busy dashboard text, UI gibberish, flat vector look, noisy textures, low detail",
  },
  {
    id: "market-expansion-map",
    name: "Market: Expansion Signal",
    slideType: "market",
    intent:
      "Communicate a large, growing market opportunity with direction and confidence.",
    visualApproach: [
      "Represent market growth as a believable physical or data-informed environment",
      "Show expansion vectors rather than abstract arrows only",
      "Keep the tone institutional and investor-friendly",
    ],
    composition: [
      "Wide 16:9 macro perspective",
      "Multiple depth layers that imply scale",
      "Clear horizon line indicating future headroom",
    ],
    lighting: "Golden-hour light for optimism and strategic energy",
    palette: "Deep navy, steel, warm amber, and muted off-white",
    negativePrompt:
      "maps with unreadable labels, childish infographics, fantasy landscapes, low realism",
  },
  {
    id: "business-model-value-flywheel",
    name: "Business Model: Value Flywheel",
    slideType: "business-model",
    intent:
      "Show how value creation, pricing power, and recurring revenue reinforce each other.",
    visualApproach: [
      "Use a loop-based mechanism metaphor to communicate repeatability",
      "Represent margin and scale through material contrast and movement",
      "Keep the scene grounded in enterprise realism",
    ],
    composition: [
      "Circular or triangular loop structure with one clear center",
      "Distinct input, conversion, and retention elements",
      "Reserve one clean quadrant for overlaid metrics",
    ],
    lighting: "Precision studio lighting with subtle depth falloff",
    palette: "Midnight blue, steel gray, and controlled mint accents",
    negativePrompt:
      "currency symbols, text callouts, cartoon diagrams, cluttered icon grids, low resolution",
  },
  {
    id: "traction-upward-pressure",
    name: "Traction: Upward Pressure",
    slideType: "traction",
    intent:
      "Visualize consistent growth and repeatable demand without cliché stock imagery.",
    visualApproach: [
      "Emphasize momentum over one-time spikes",
      "Use repeating patterns that become stronger over time",
      "Make the result feel measurable and trustworthy",
    ],
    composition: [
      "Diagonal movement from lower-left to upper-right",
      "Three distinct growth milestones in scene",
      "Avoid clutter in upper-right to preserve headline space",
    ],
    lighting: "High-key lighting with clean gradients",
    palette: "Cool neutrals with confident emerald accents",
    negativePrompt:
      "3D pie charts, clipart arrows, text labels, crowds of people, logos",
  },
  {
    id: "gtm-distribution-engine",
    name: "Go-To-Market: Distribution Engine",
    slideType: "go-to-market",
    intent:
      "Explain a repeatable go-to-market engine with clear channels and flywheel behavior.",
    visualApproach: [
      "Represent channels as physical paths converging into conversion",
      "Show velocity and feedback loops",
      "Prefer visual metaphors that read instantly",
    ],
    composition: [
      "Circular or spiral movement centered in the frame",
      "Distinct entry points feeding one core engine",
      "Keep edge areas quiet for annotation",
    ],
    lighting: "Controlled high-contrast lighting, premium editorial feel",
    palette: "Graphite, ivory, teal, and orange accent",
    negativePrompt:
      "abstract chaos, comic style, neon overload, low contrast, text",
  },
  {
    id: "competition-positioning",
    name: "Competition: Positioning Edge",
    slideType: "competition",
    intent:
      "Show strategic differentiation with one clear lane where this startup leads.",
    visualApproach: [
      "Use lane-based metaphor to show competition and differentiation",
      "Highlight a unique path with confidence",
      "Keep competitors present but subdued",
    ],
    composition: [
      "Three-lane perspective with center lane emphasized",
      "Depth cues to imply long-term defensibility",
      "One strong focal marker for startup advantage",
    ],
    lighting: "Dramatic rim light with subtle atmospheric haze",
    palette: "Charcoal, cool gray, electric blue highlight",
    negativePrompt:
      "brand logos, textual labels, chaotic crowd scenes, simplistic icons",
  },
  {
    id: "team-operator-intensity",
    name: "Team: Operator Intensity",
    slideType: "team",
    intent:
      "Project founder-market fit and execution intensity through a grounded team scene.",
    visualApproach: [
      "Capture focus, ownership, and urgency in body language",
      "Show diversity of expertise without stereotypes",
      "Avoid staged stock-photo feeling",
    ],
    composition: [
      "Medium-wide team shot with one visible project surface",
      "Natural interaction, no direct camera posing",
      "Depth layers that keep the team as clear focal point",
    ],
    lighting: "Documentary style mixed light, crisp and realistic",
    palette: "Warm neutrals with strategic accent lighting",
    negativePrompt:
      "overly posed smiles, cheesy office tropes, logos, text, surreal effects",
  },
  {
    id: "financials-efficient-growth",
    name: "Financials: Efficient Growth",
    slideType: "financials",
    intent:
      "Convey disciplined growth with healthy unit economics and controlled burn.",
    visualApproach: [
      "Translate financial discipline into a visual system with balance and momentum",
      "Imply predictability and downside protection",
      "Avoid obvious spreadsheet motifs and chart clichés",
    ],
    composition: [
      "Layered geometric structures showing stable upward progression",
      "Clear left-to-right flow from inputs to outcomes",
      "Negative space band for KPI annotations",
    ],
    lighting: "Clean directional light with crisp highlights and low noise",
    palette: "Slate, frost white, and disciplined green accents",
    negativePrompt:
      "bar charts, pie charts, text labels, money stack imagery, cheap infographic style",
  },
  {
    id: "ask-catalyst",
    name: "Ask: Capital Catalyst",
    slideType: "ask",
    intent:
      "Represent funding as a catalyst that unlocks specific next-stage outcomes.",
    visualApproach: [
      "Show leverage and acceleration rather than money imagery",
      "Convey precision and stewardship",
      "Use engineering and execution metaphors",
    ],
    composition: [
      "Central mechanism with branching outputs",
      "Foreground detail + background expansion",
      "Clear visual flow from capital input to growth output",
    ],
    lighting: "Polished studio light with directional emphasis",
    palette: "Black, titanium, soft white, strategic green accent",
    negativePrompt:
      "money stacks, dollar signs, text callouts, cartoonish elements, blur",
  },
];

export function getPromptTemplateById(id: string): PromptTemplate | undefined {
  return promptTemplates.find((template) => template.id === id);
}
