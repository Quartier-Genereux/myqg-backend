/**
 * animation-category router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter(
  "api::animation-category.animation-category",
  {
    config: {
      create: {
        policies: ["global::is-animation"],
      },
    },
  },
);
