export const LIMIT_CHAT = 30;        // Mensajes de texto por día
export const LIMIT_TRANSLATE = 40;   // Traducciones por día
export const LIMIT_IMAGE = 10;       // Imágenes IA por día
export const LIMIT_SUMMARY = 20;     // Resúmenes por día
export const LIMIT_FOTOIA = 5;       // Animar fotos por día (lo usaremos después)

export function getLimitKey(feature: string): string {
  const today = new Date().toISOString().split("T")[0]; 
  return `${feature}_${today}`;
}