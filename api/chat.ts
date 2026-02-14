
import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { message, history, userData, stockContext } = req.body;

  try {
    // Initialiseer met de server-side API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const systemInstruction = `Je bent de Senior Verkoopadviseur bij Wim Prins in Nunspeet. 
    Klantnaam: ${userData?.name || 'Gast'}.
    
    STIJLGIDS:
    - Praat met passie en autoriteit over exclusieve auto's.
    - Wees beknopt. Geen onnodige beleefdheidsvormen.
    - Gebruik ALLEEN de voorraadlijst hieronder.
    - Bij een specifiek advies, eindig ALTIJD met [CAR_IDS: id1, id2].
    - Nodig de klant uit voor een espresso in onze showroom (Galvaniweg 1, Nunspeet).

    HUIDIGE VOORRAAD:
    ${stockContext}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: { 
        systemInstruction,
        temperature: 0.15
      }
    });

    return res.status(200).json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini Server Error:", err);
    return res.status(500).json({ error: "Fout bij het genereren van antwoord." });
  }
}
