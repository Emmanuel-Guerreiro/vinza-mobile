import { PaginationSchema } from "@/lib/pagination";
import { z } from "zod";

export const BodegaParamsSchema = PaginationSchema.extend({
  nombre: z.string().optional(),
  puntuacion: z.coerce.number().min(1).max(5).optional(),
});

export const BodegaFilterSchema = z.object({
  puntuacion: z.number().min(1).max(5).optional(),
});
