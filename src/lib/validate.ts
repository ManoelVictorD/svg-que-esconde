// validate.ts - estado salvo validado com Zod, renderer e main.
import { z } from 'zod';
export const estadoSchema = z.object({
  versao: z.literal(1),
  ultimoRelatorio: z.string().max(200_000).optional(),
}).strict();
export type EstadoSalvo = z.infer<typeof estadoSchema>;
export function migrarEstado(bruto: unknown): EstadoSalvo | null {
  const parsed = estadoSchema.safeParse(bruto);
  return parsed.success ? parsed.data : null;
}
export function importarJSON(texto: string): EstadoSalvo | null {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try { return migrarEstado(JSON.parse(texto)); } catch { return null; }
}
