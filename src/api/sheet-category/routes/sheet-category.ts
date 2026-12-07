/**
 * sheet-category router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter(
  "api::sheet-category.sheet-category",
  {
    config: {
      create: {
        policies: ["global::is-capitainerie"],
      },
    },
  },
);
