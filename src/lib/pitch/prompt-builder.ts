import type { PromptBuildInput } from "@/lib/pitch/types";

function formatOptionalList(values: string[]): string {
  if (!values.length) {
    return "- none provided";
  }

  return values.map((value) => `- ${value}`).join("\n");
}

export function buildPitchDeckImagePrompt(input: PromptBuildInput): string {
  const {
    template,
    deckContext,
    slideContext,
    referenceAssets,
    extraDirection,
  } = input;

  const proofPoints = formatOptionalList(slideContext.proofPoints);
  const references = formatOptionalList(
    referenceAssets.map((asset) => `${asset.name}: ${asset.note || "no note"}`),
  );
  const customDirection = extraDirection?.trim()
    ? extraDirection.trim()
    : "none provided";

  return `
Create one photorealistic, investor-ready pitch deck visual in 16:9 ratio.

Startup context:
- startup name: ${deckContext.startupName}
- industry: ${deckContext.industry}
- stage: ${deckContext.startupStage}
- audience: ${deckContext.targetAudience}
- brand tone: ${deckContext.brandTone}

Slide objective:
- slide type: ${slideContext.slideType}
- key message: ${slideContext.keyMessage}
- proof points:\n${proofPoints}
- style direction: ${slideContext.styleDirection}

Template strategy:
- template: ${template.name}
- intent: ${template.intent}
- visual approach:\n${formatOptionalList(template.visualApproach)}
- composition:\n${formatOptionalList(template.composition)}
- lighting: ${template.lighting}
- palette: ${template.palette}

Reference assets:
${references}

Additional creative direction:
- ${customDirection}

Output requirements:
- no text inside the image
- no logos or trademarks
- crisp detail suitable for a startup fundraising deck
- cohesive, modern, premium visual language
- avoid: ${template.negativePrompt}
`.trim();
}
