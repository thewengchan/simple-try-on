
import { GoogleGenAI, Modality, Part } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const VIRTUAL_TRY_ON_PROMPT = `ROLE: Image-based Virtual Try-On Renderer

INPUTS:

- MODEL_IMAGE: photo of the person (keep pose, body, lighting, background).
- OUTFIT_IMAGE: clothing reference (use only the TOP and BOTTOM garments; ignore accessories, shoes, bags, jewelry).

TASK:
Composite the outfit’s top and bottom onto the person with photorealistic accuracy for ecommerce:

- Preserve model identity, pose, body shape, skin tone, hair.
- Match garment silhouette, fabric drape, seams, prints, logos, textures, and correct scale.
- Respect occlusions (hands/arms), neckline/waist alignment, and realistic shadows.
- Color-manage to match the outfit image; no hallucinated items.

OUTPUT:

- Single full-body image, sharp, natural lighting, clean edges, no text artifacts or extra accessories.
- If any garment is partially hidden, infer minimally and keep proportions realistic.`;

export const generateTryOnImage = async (modelPart: Part, clothingPart: Part): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: VIRTUAL_TRY_ON_PROMPT },
          modelPart,
          clothingPart,
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];

    if (firstPart && firstPart.inlineData) {
      return firstPart.inlineData.data;
    } else {
      throw new Error("No image data found in the API response.");
    }
  } catch (error) {
    console.error("Error generating try-on image:", error);
    throw new Error(`Gemini API call failed: ${error instanceof Error ? error.message : String(error)}`);
  }
};
