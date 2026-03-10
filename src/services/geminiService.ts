import { GoogleGenAI, Type } from "@google/genai";
import { Game } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getGameRecommendations(userPrompt: string, availableGames: Game[]): Promise<string[]> {
  const model = "gemini-3-flash-preview";
  
  const gamesContext = availableGames.map(g => ({
    id: g.id,
    title: g.title,
    genre: g.genre,
    description: g.description
  }));

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Você é um especialista em recomendação de jogos. 
            Abaixo está uma lista de jogos disponíveis no nosso catálogo:
            ${JSON.stringify(gamesContext)}
            
            O usuário disse o seguinte sobre o que deseja: "${userPrompt}"
            
            Com base no desejo do usuário, recomende até 5 IDs de jogos da lista acima que melhor se encaixam.
            Retorne APENAS um array JSON com os IDs dos jogos, por exemplo: ["1", "5", "10"].
            Se nenhum jogo da lista for adequado, retorne um array vazio [].`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Error parsing Gemini response:", error);
    return [];
  }
}
