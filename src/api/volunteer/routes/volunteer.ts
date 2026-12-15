/**
 * volunteer router
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreRouter("api::volunteer.volunteer", {
  config: {
    create: {
      policies: [
        "global::is-capitainerie",
        "api::volunteer.can-assign-volunteer-roles",
      ],
    },
    update: {
      policies: [
        "global::is-capitainerie",
        "api::volunteer.can-assign-volunteer-roles",
      ],
    },
  },
});
