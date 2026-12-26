/**
 * closing-period router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter(
  "api::closing-period.closing-period",
  {
    config: {
      create: {
        policies: ["global::is-animation"],
      },
      update: {
        policies: ["global::is-animation"],
      },
      delete: {
        policies: ["global::is-animation"],
      },
    },
  },
);
