import type { Core } from "@strapi/strapi";

export default (plugin: any) => {
  const originalMe = plugin.controllers.user.me;

  // ---- /api/users/me ----
  plugin.controllers.user.me = async (ctx: any) => {
    await originalMe(ctx);

    if (!ctx.state.user || !ctx.body) {
      return;
    }

    const volunteer = await strapi
      .service("api::volunteer.volunteer")
      .findByUserId(ctx.state.user.documentId);

    ctx.body.volunteer = volunteer;
  };

  // ---- /api/auth/local ----
  const originalAuthFactory = plugin.controllers.auth;

  plugin.controllers.auth = ({ strapi }: { strapi: Core.Strapi }) => {
    const authController = originalAuthFactory({ strapi });
    const originalCallback = authController.callback;

    authController.callback = async (ctx: any) => {
      await originalCallback(ctx);

      if (!ctx.body?.user) {
        return;
      }

      const user = ctx.body.user;

      const volunteer = await strapi
        .service("api::volunteer.volunteer")
        .findByUserId(user.documentId);

      ctx.body.user.volunteer = volunteer;
    };

    return authController;
  };

  return plugin;
};
