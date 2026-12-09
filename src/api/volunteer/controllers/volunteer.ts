/**
 * volunteer controller
 */

import { factories } from "@strapi/strapi";
import { validateCreateVolunteer } from "../types/CreateVolunteer";

const UID = "api::volunteer.volunteer";

export default factories.createCoreController(
  "api::volunteer.volunteer",
  ({ strapi }) => ({
    async createMe(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const existingVolunteer = await strapi.db.query(UID).findOne({
        where: {
          user: {
            id: user.id,
          },
        },
      });

      if (existingVolunteer) {
        return ctx.conflict("A volunteer profile already exists");
      }
      const payload = validateCreateVolunteer(ctx.request.body.data ?? {});
      const volunteer = await strapi.documents(UID).create({
        data: {
          firstName: payload.firstName,
          lastName: payload.lastName,
          phoneNumber: payload.phone,
          birthday: payload.birthday,
          pronouns: payload.pronouns,
          isActive: false,
          user: user.id,
        },
      });
      await strapi.documents(UID).publish({ documentId: volunteer.documentId });

      ctx.created(volunteer);
    },
  }),
);
