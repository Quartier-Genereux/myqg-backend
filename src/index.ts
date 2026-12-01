import type { Core } from "@strapi/strapi";
import { generateShifts } from "./api/shift-generator/services/shift-generator";

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  //bootstrap(/* { strapi }: { strapi: Core.Strapi } */) {},
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    if (process.env.RUN_SHIFT_GENERATOR === "true") {
      await generateShifts(strapi);
    }
  },
};
