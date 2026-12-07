/**
 * memo-sheet router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter("api::memo-sheet.memo-sheet", {
  config: {
    create: {
      policies: ["global::is-capitainerie"],
    },
    update: {
      policies: ["global::is-capitainerie"],
    },
    delete: {
      policies: ["global::is-capitainerie"],
    },
  },
});
