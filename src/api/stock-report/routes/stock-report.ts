/**
 * stock-report router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter("api::stock-report.stock-report", {
  config: {
    create: {
      policies: ["global::is-go"],
    },
    find: {
      policies: ["global::is-go"],
    },
    update: {
      policies: ["global::is-appro"],
    },
  },
});
