/**
 * volunteer service
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreService(
  "api::volunteer.volunteer",
  ({ strapi }) => ({
    async findByUserId(userId: number) {
      return strapi.db.query("api::volunteer.volunteer").findOne({
        where: {
          user: {
            documentId: userId,
          },
        },
        populate: {
          roles: true,
        },
      });
    },
  }),
);
