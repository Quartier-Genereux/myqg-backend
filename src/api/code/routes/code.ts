/**
 * code router
 */

import { factories } from "@strapi/strapi";

async function codeAccessEvent(ctx: any) {
  // Ne journaliser que les accès réussis
  if (ctx.status < 200 || ctx.status >= 300 || !ctx.state.user) {
    return;
  }

  try {
    await strapi
      .service("api::user-event.user-event")
      .logEvent(ctx.state.user.id, {
        eventType: "codes_access",
        sessionId: null,
        ipAddress: ctx.ip || null,
        userAgent: ctx.get("user-agent") || null,
      });
  } catch (error) {
    strapi.log.error("Unable to register codes access", error);
  }
}

export default factories.createCoreRouter("api::code.code", {
  config: {
    find: {
      policies: ["global::is-go"],
      middlewares: [
        async (ctx: any, next: () => Promise<unknown>) => {
          await next();
          codeAccessEvent(ctx);
        },
      ],
    },
    findOne: {
      policies: ["global::is-go"],
      middlewares: [
        async (ctx: any, next: () => Promise<unknown>) => {
          await next();
          codeAccessEvent(ctx);
        },
      ],
    },
    create: {
      policies: ["global::is-codes"],
    },
    update: {
      policies: ["global::is-codes"],
    },
  },
});
