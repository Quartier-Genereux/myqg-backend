/**
 * animation-registration controller
 */

import { factories } from "@strapi/strapi";

export default factories.createCoreController(
  "api::animation-registration.animation-registration",
  ({ strapi }) => ({
    async register(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const { id: animationId } = ctx.params;
      const { roleId } = ctx.request.body;

      const response = await strapi
        .service("api::animation-registration.animation-registration")
        .registerForAnimation(user.documentId, animationId, roleId);

      return ctx.send(response);
    },
    async cancelRegistration(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const { id: animationId } = ctx.params;

      const response = await strapi
        .service("api::animation-registration.animation-registration")
        .cancelRegistrationForAnimation(user.documentId, animationId);

      return ctx.send(response);
    },
  }),
);
