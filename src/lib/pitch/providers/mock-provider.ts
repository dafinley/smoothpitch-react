import type {
  ImageGenerationRequest,
  ImageGenerationResult,
  ImageProvider,
} from "@/lib/pitch/types";

function hashString(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function promptExcerpt(prompt: string): string {
  return prompt.split("\n").slice(0, 5).join(" ").slice(0, 260);
}

function buildMockSlide(
  prompt: string,
  request: ImageGenerationRequest,
): string {
  const seed = request.seed ?? hashString(prompt);
  const hueA = seed % 360;
  const hueB = (seed + 70) % 360;
  const hueC = (seed + 130) % 360;
  const excerpt = escapeXml(promptExcerpt(prompt));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-label="Generated mock visual">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${hueA}, 72%, 50%)" />
      <stop offset="55%" stop-color="hsl(${hueB}, 66%, 24%)" />
      <stop offset="100%" stop-color="hsl(${hueC}, 62%, 18%)" />
    </linearGradient>
    <radialGradient id="orb" cx="18%" cy="24%" r="80%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.34)" />
      <stop offset="100%" stop-color="rgba(255,255,255,0)" />
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)" />
  <rect width="1600" height="900" fill="url(#orb)" />
  <g opacity="0.28">
    <circle cx="220" cy="190" r="160" fill="white" />
    <circle cx="1430" cy="160" r="120" fill="white" />
    <circle cx="1280" cy="760" r="210" fill="white" />
  </g>
  <rect x="90" y="100" width="1420" height="700" rx="32" fill="rgba(0,0,0,0.24)" stroke="rgba(255,255,255,0.18)" />
  <text x="150" y="210" fill="white" font-family="'Avenir Next', 'Segoe UI', sans-serif" font-size="54" font-weight="700">Pitch Visual Studio Mock Output</text>
  <text x="150" y="275" fill="rgba(255,255,255,0.84)" font-family="'Avenir Next', 'Segoe UI', sans-serif" font-size="30" font-weight="500">slide type: ${request.slideType}</text>
  <text x="150" y="330" fill="rgba(255,255,255,0.84)" font-family="'Avenir Next', 'Segoe UI', sans-serif" font-size="30" font-weight="500">template: ${request.templateId}</text>
  <text x="150" y="385" fill="rgba(255,255,255,0.84)" font-family="'Avenir Next', 'Segoe UI', sans-serif" font-size="30" font-weight="500">references: ${request.references.length}</text>
  <foreignObject x="150" y="445" width="1300" height="280">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color: rgba(255,255,255,0.92); font-family: 'Avenir Next', 'Segoe UI', sans-serif; font-size: 24px; line-height: 1.45;">
      ${excerpt}
    </div>
  </foreignObject>
</svg>`;
}

async function generate(
  request: ImageGenerationRequest,
): Promise<ImageGenerationResult[]> {
  const svg = buildMockSlide(request.prompt, request);

  return [
    {
      id: crypto.randomUUID(),
      url: toDataUri(svg),
      alt: "Mock startup slide visual",
    },
  ];
}

export const mockProvider: ImageProvider = {
  id: "mock",
  name: "Local Mock",
  description:
    "Local generator for validating startup prompt quality and flow before wiring production providers.",
  configured: true,
  generate,
};
