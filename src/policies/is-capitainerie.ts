import type { Core } from "@strapi/strapi";
import { hasRole } from "./has-role";

export default async (
  policyContext: Core.PolicyContext,
  _config: unknown,
  { strapi }: { strapi: Core.Strapi },
) => {
  return hasRole(policyContext, strapi, "Capitainerie");
};
