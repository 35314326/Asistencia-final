import { db } from "./db";
import { logsAuditoria } from "@shared/schema";

export async function createAuditLog(
  usuarioId: string | null,
  accion: string,
  tablaAfectada: string,
  registroId?: string,
  detalles?: string
): Promise<void> {
  try {
    await db.insert(logsAuditoria).values({
      usuarioId,
      accion,
      tablaAfectada,
      registroId,
      detalles,
    });
  } catch (error) {
    console.error("Error creando log de auditoría:", error);
  }
}
