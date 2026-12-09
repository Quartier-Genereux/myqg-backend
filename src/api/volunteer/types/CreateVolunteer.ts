import { z, validateZodSchema } from "@strapi/utils";

const createVolunteerSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(1).max(30).optional().nullable(),
  pronouns: z.string().trim().min(1).max(30).optional().nullable(),
  birthday: z.coerce.date().optional().nullable(),
});

export const validateCreateVolunteer = validateZodSchema(createVolunteerSchema);
