import type { Core } from "@strapi/strapi";
import { generateShifts } from "../services/shift-generator";

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async generate(ctx: Parameters<Core.ControllerHandler>[0]) {
    try {
      const result = await generateShifts(strapi);

      ctx.body = {
        success: true,
        ...result,
      };
    } catch (error) {
      strapi.log.error("[shift-generator] Manual generation failed", error);

      ctx.throw(500, "Shift generation failed");
    }
  },
});
