import { Core } from "@strapi/strapi";
import { generateShifts } from "../src/api/shift-generator/services/shift-generator";

export default {
  generateUpcomingShifts: {
    task: async ({ strapi }: { strapi: Core.Strapi }) => {
      try {
        await generateShifts(strapi);
      } catch (error) {
        strapi.log.error("[generateUpcomingShifts] Generation failed", error);
      }
    },
    options: {
      // Tous les lundis à 2 h.
      //rule: "0 0 2 * * 1",
      // Tous les jours à 12 h.
      rule: "0 0 12 * * *",
      tz: "Europe/Paris",
    },
  },
};
