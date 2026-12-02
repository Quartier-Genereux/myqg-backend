import type { Core } from "@strapi/strapi";
import cronTasks from "./cron-tasks";

const config = ({
  env,
}: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  url: env("PUBLIC_URL", ""),
  app: {
    keys: env.array("APP_KEYS")!,
  },
  cron: {
    enabled: true,
    tasks: cronTasks,
  },
  proxy: {
    koa: true,
    maxIpsCount: 1,
  },
  webhooks: {
    populateRelations: env.bool("WEBHOOKS_POPULATE_RELATIONS", false),
  },
});

export default config;
