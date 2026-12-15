import type { Core } from "@strapi/strapi";

export async function hasRole(
  policyContext: Core.PolicyContext,
  strapi: Core.Strapi,
  roleName: string,
) {
  const user = policyContext.state?.user;

  if (!user) return false;

  const volunteer = await strapi
    .documents("api::volunteer.volunteer")
    .findFirst({
      filters: {
        user: {
          documentId: { $eq: user.documentId },
        },
      },
      populate: { roles: true },
    });

  if (!volunteer) return false;
  return volunteer.roles?.some((role) => role.name === roleName);
}
