/**
 * code router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter("api::code.code", {
  config: {
    find: {
      policies: ["global::is-go"],
    },
    findOne: {
      policies: ["global::is-go"],
    },
    create: {
      policies: ["global::is-codes"],
    },
    update: {
      policies: ["global::is-codes"],
    },
  },
});
