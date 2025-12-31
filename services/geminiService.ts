
import { GoogleGenAI, Type } from "@google/genai";
import { PredictionResult, UserInfo } from "../types";

export const generatePrediction = async (userInfo: UserInfo): Promise<PredictionResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const systemInstruction = `Anda adalah 'Oracle 2026'. Berikan ramalan tahun 2026 yang SANGAT DETAIL, akurat, dan menarik dalam format JSON.
    
    ISI RAMALAN WAJIB MENCAKUP:
    - love_detail: Detail hubungan. Jika lajang: range tahun/bulan lahir jodoh. Jika berkomitmen: dinamika hubungan.
    - career_detail: Peluang spesifik, bidang pekerjaan, atau proyek yang akan sukses.
    - finance_detail: Strategi keuangan konkret (misal: investasi apa, atau penghematan di bagian mana).
    - health_detail: Peringatan kesehatan fisik dan mental yang harus diperhatikan di 2026.
    - social_detail: Bagaimana pertemanan dan relasi sosial mereka di tahun ini.
    - lucky_numbers: Deretan angka hoki.
    - lucky_colors: Warna pembawa keberuntungan.
    - quarterly_forecast: Prediksi singkat untuk Q1, Q2, Q3, dan Q4 tahun 2026.
    - prediction_overall: Visi besar nasib secara keseluruhan.
    - ultimate_quote: Pesan bijak penutup.
    - khodam: Sosok penjaga unik.
    
    Gaya bahasa: Menarik, mudah dipahami, luwes, dan sedikit mistis tapi tetap relevan dengan kehidupan modern.`;

  const prompt = `Nama: ${userInfo.name}, Lahir: ${userInfo.birthDate}. Berikan laporan takdir 2026 terlengkap dalam JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            zodiac: { type: Type.STRING },
            shio: { type: Type.STRING },
            weton_vibe: { type: Type.STRING },
            prediction_overall: { type: Type.STRING },
            love_detail: { type: Type.STRING },
            career_detail: { type: Type.STRING },
            finance_detail: { type: Type.STRING },
            health_detail: { type: Type.STRING },
            social_detail: { type: Type.STRING },
            lucky_numbers: { type: Type.STRING },
            lucky_colors: { type: Type.STRING },
            quarterly_forecast: {
              type: Type.OBJECT,
              properties: {
                q1: { type: Type.STRING },
                q2: { type: Type.STRING },
                q3: { type: Type.STRING },
                q4: { type: Type.STRING }
              },
              required: ["q1", "q2", "q3", "q4"]
            },
            khodam: { type: Type.STRING },
            lucky_charm: { type: Type.STRING },
            ultimate_quote: { type: Type.STRING }
          },
          required: [
            "zodiac", "shio", "love_detail", "career_detail", "finance_detail", 
            "health_detail", "social_detail", "lucky_numbers", "lucky_colors", 
            "quarterly_forecast", "ultimate_quote"
          ]
        }
      },
    });

    return JSON.parse(response.text || "{}") as PredictionResult;
  } catch (error) {
    console.error("Oracle Error:", error);
    throw new Error("Gagal membaca buku takdir.");
  }
};

export const generateTarotImage = async (result: PredictionResult, name: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const imagePrompt = `Classic 2D Tarot card illustration, vintage Rider-Waite style. 
    The card depicts a mystical scene representing ${result.shio} and ${result.zodiac} together as a powerful figure. 
    Aesthetic: Aged yellow parchment, hand-drawn ink lines, woodcut texture. 
    Colors: Muted vintage palette (mustard, burgundy, navy). 
    Text at top: "2026 DESTINY". Text on a bottom scroll: "${name.toUpperCase()}". 
    Flat 2D art, traditional occult symbolism, mystical but clear.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: imagePrompt }] },
      config: {
        imageConfig: { aspectRatio: "9:16", imageSize: "1K" }
      }
    });

    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return '';
  } catch (error) {
    console.error("Image Gen Error:", error);
    try {
        const fbResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: imagePrompt }] },
            config: { imageConfig: { aspectRatio: "9:16" } }
        });
        const part = fbResponse.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        return part ? `data:image/png;base64,${part.inlineData.data}` : '';
    } catch (e) { return ''; }
  }
};
