
import { GoogleGenAI, Type } from "@google/genai";
import { SlideData, CorrectionResult, StudentSubmission } from '../types';

// Initialize Gemini Client
// Note: process.env.API_KEY is injected by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Chat with Gemini (Multimodal Support)
 */
export const streamChat = async function* (
  history: { role: string; parts: { text: string }[] }[],
  message: string,
  modelName: string = 'gemini-2.5-flash',
  attachment?: { mimeType: string; data: string }
) {
  const chat = ai.chats.create({
    model: modelName,
    history: history,
    config: {
      systemInstruction: "Anda adalah asisten AI canggih untuk guru bernama 'NeoTeacher'. Jawablah dengan sopan, edukatif, dan menggunakan Bahasa Indonesia. Jika diberikan dokumen, analisis dengan teliti sesuai pedagogi.",
    },
  });

  let messageContent: string | any[] = message;

  // If there is an attachment, construct a multimodal message
  if (attachment) {
      messageContent = [
          {
              inlineData: {
                  mimeType: attachment.mimeType,
                  data: attachment.data
              }
          },
          { text: message || "Analisis dokumen ini." }
      ];
  }

  const result = await chat.sendMessageStream({ message: messageContent });
  for await (const chunk of result) {
    yield chunk.text;
  }
};

/**
 * Generate Infographic/Image
 */
export const generateImage = async (prompt: string): Promise<string> => {
  const enhancedPrompt = `Buatlah gambar infografis edukatif atau ilustrasi visual yang jelas tentang: ${prompt}. Gaya visual: bersih, futuristik, mudah dibaca, cocok untuk presentasi kelas.`;
  
  const imgResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
        parts: [{ text: enhancedPrompt }]
    }
  });
  
  let base64Image = '';
  for (const part of imgResponse.candidates[0].content.parts) {
      if (part.inlineData) {
          base64Image = part.inlineData.data;
      }
  }
  
  if (!base64Image) {
      throw new Error("Gagal membuat gambar. Coba lagi dengan prompt yang berbeda.");
  }

  return `data:image/png;base64,${base64Image}`;
};

/**
 * Generate Video (Veo)
 */
export const generateVideo = async (prompt: string): Promise<string> => {
    const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

    let operation = await veoAi.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await veoAi.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed");

    return `${videoUri}&key=${process.env.API_KEY}`;
};

/**
 * Generate PPT Outline
 */
export const generatePPTStructure = async (topic: string): Promise<SlideData[]> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Buat struktur presentasi powerpoint (PPT) tentang topik: "${topic}". 
                   Berikan output JSON array dimana setiap objek adalah slide dengan properti: 
                   'title' (string), 'content' (array of strings/bullet points), dan 'notes' (string, penjelasan speaker).
                   Buat 5-8 slide.`,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        content: { type: Type.ARRAY, items: { type: Type.STRING } },
                        notes: { type: Type.STRING }
                    }
                }
            }
        }
    });
    
    return JSON.parse(response.text || "[]");
};

/**
 * Auto Correction (Simple Text)
 */
export const autoCorrectText = async (text: string): Promise<CorrectionResult> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Bertindaklah sebagai guru bahasa. Koreksi teks berikut. Perbaiki tata bahasa, ejaan, dan struktur kalimat. 
                   Berikan juga penjelasan singkat dan nilai perkiraan (A-F).
                   Teks: "${text}"`,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    original: { type: Type.STRING },
                    corrected: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    grade: { type: Type.STRING }
                }
            }
        }
    });

    return JSON.parse(response.text || "{}");
};

/**
 * Pipeline Grading: Grade Student Work against a Reference Document
 */
export const gradeStudentWork = async (
    referenceFile: { data: string; mimeType: string } | null,
    studentFile: { data: string; mimeType: string },
    topic: string
): Promise<Partial<StudentSubmission>> => {
    
    const parts: any[] = [];

    // 1. Add Reference (Rubric/Answer Key) if available
    if (referenceFile) {
        parts.push({
            inlineData: {
                mimeType: referenceFile.mimeType,
                data: referenceFile.data
            }
        });
        parts.push({ text: "Ini adalah DOKUMEN REFERENSI (Kunci Jawaban/Rubrik)." });
    }

    // 2. Add Student Work
    parts.push({
        inlineData: {
            mimeType: studentFile.mimeType,
            data: studentFile.data
        }
    });
    parts.push({ text: "Ini adalah DOKUMEN SISWA yang harus dinilai." });

    // 3. Prompt
    const prompt = `
        Anda adalah asisten penilaian otomatis. Tugas anda:
        1. Baca 'DOKUMEN SISWA'. Cari nama siswa dan kelas yang tertulis di dalamnya. Jika tidak ada, tulis "Unknown".
        2. Bandingkan pekerjaan siswa dengan 'DOKUMEN REFERENSI' (jika ada) untuk topik "${topic}".
        3. Berikan nilai (0-100).
        4. Berikan feedback konstruktif (apa yang salah, apa yang perlu diperbaiki).
        
        Keluarkan hasil dalam format JSON.
    `;
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash', // Using Flash for large context window (documents)
        contents: { parts: parts },
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    studentName: { type: Type.STRING },
                    className: { type: Type.STRING },
                    score: { type: Type.NUMBER },
                    feedback: { type: Type.STRING },
                    corrections: { type: Type.STRING, description: "Detailed list of errors found" }
                }
            }
        }
    });

    return JSON.parse(response.text || "{}");
};
