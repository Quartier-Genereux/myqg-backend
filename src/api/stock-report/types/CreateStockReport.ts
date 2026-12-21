import { z, validateZodSchema } from "@strapi/utils";

const createStockReportSchema = z.object({
  shiftId: z.string().nullable().optional(),
  itemName: z.string(),
});

export const validateCreateStockReport = validateZodSchema(
  createStockReportSchema,
);
