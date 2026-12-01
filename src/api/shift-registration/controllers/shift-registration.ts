/**
 * shift-registration controller
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreController(
  "api::shift-registration.shift-registration",
  ({ strapi }) => ({
    async register(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const { id: shiftId } = ctx.params;
      const { roleId } = ctx.request.body;

      const response = await strapi
        .service("api::shift-registration.shift-registration")
        .registerForShift(user.documentId, shiftId, roleId);

      return ctx.send(response);
    },
    async cancelRegistration(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const { id: shiftId } = ctx.params;

      const response = await strapi
        .service("api::shift-registration.shift-registration")
        .cancelRegistrationForShift(user.documentId, shiftId);

      return ctx.send(response);
    },
  }),
);
