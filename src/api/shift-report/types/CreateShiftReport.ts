import { z, validateZodSchema } from "@strapi/utils";

const createShiftReportSchema = z.object({

    shiftId: z.string().nullable().optional(),
  deposedInSafeAmount: z.number(),
  envelopeNumber: z.number().nullable().optional(),
  cashFloatServiceStart: z.number().nullable().optional(),
  cashFloatServiceEnd: z.number().nullable().optional(),
  comment: z.string().nullable().optional(),
});

export const validateCreateShiftReport = validateZodSchema(createShiftReportSchema);
