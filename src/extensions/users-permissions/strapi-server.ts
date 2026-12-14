import type { Core } from "@strapi/strapi";
import { EventType } from "../../api/user-event/services/user-event";

async function logEvent(ctx: any, eventType: EventType) {
  const jwt = ctx.body?.jwt;

  if (!jwt) {
    strapi.log.warn(`No JWT found for event ${eventType}`);
    return;
  }
  try {
    // Vérifier le nouveau JWT et récupérer son payload
    const payload = await strapi
      .plugin("users-permissions")
      .service("jwt")
      .verify(jwt);

    const userId = payload.id;
    const sessionId = payload.sessionId;
    const userAgent = ctx.get("user-agent") || null;
    const ipAddress = ctx.ip || null;

    await strapi.service("api::user-event.user-event").logEvent(userId, {
      eventType,
      sessionId,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    // Ne pas faire échouer le refresh si le logging rencontre un problème
    strapi.log.error("Unable to register token refresh", error);
  }
}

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
    const originalRefresh = authController.refresh;
    const originalLogout = authController.logout;

    authController.callback = async (ctx: any) => {
      await originalCallback(ctx);
      await logEvent(ctx, "login");

      if (!ctx.body?.user) {
        return;
      }

      const user = ctx.body.user;

      const volunteer = await strapi
        .service("api::volunteer.volunteer")
        .findByUserId(user.documentId);

      ctx.body.user.volunteer = volunteer;
    };

    authController.logout = async (ctx: any) => {
      const userId = ctx.state.user?.id;
      await originalLogout(ctx);
      if (!userId) {
        strapi.log.warn("Unable to register logout: no authenticated user");
        return;
      }
      try {
        await strapi.service("api::user-event.user-event").logEvent(userId, {
          eventType: "logout",
          sessionId: null,
          ipAddress: ctx.ip || null,
          userAgent: ctx.get("user-agent") || null,
        });
      } catch (e) {
        strapi.log.error("Unable to register logout", e);
      }
    };

    authController.refresh = async (ctx: any) => {
      // Exécuter d'abord le refresh natif de Strapi
      await originalRefresh(ctx);
      await logEvent(ctx, "token_refresh");
    };

    return authController;
  };

  return plugin;
};
