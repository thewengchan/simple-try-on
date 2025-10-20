
import { Part } from "@google/genai";

// Converts a File object to a GoogleGenerativeAI.Part object.
export const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            // The result includes the Base64 prefix, which we need to remove.
            // e.g., "data:image/jpeg;base64,...." -> "...."
            resolve(reader.result.split(',')[1]);
        } else {
            resolve(""); // Should not happen with readAsDataURL
        }
    };
    reader.readAsDataURL(file);
  });
  
  const base64Data = await base64EncodedDataPromise;

  return {
    inlineData: {
      data: base64Data,
      mimeType: file.type,
    },
  };
};
