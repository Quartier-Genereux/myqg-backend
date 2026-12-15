import type { Core } from "@strapi/strapi";

const FORBIDDEN_ROLES = [
  "Administratif",
  "Codes",
  "Finances",
  "Juridique",
  "Communication",
];

export default async (
  policyContext: any,
  _config: unknown,
  { strapi }: { strapi: Core.Strapi },
) => {
  const requestedRoles = policyContext.request.body?.data?.roles;

  // Aucun changement de rôle demandé
  if (requestedRoles === undefined) {
    return true;
  }

  if (!Array.isArray(requestedRoles)) {
    return false;
  }

  // Récupérer le bénévole et ses rôles actuels
  const volunteer = await strapi.documents("api::volunteer.volunteer").findOne({
    documentId: policyContext.params.id,
    populate: ["roles"],
  });

  if (!volunteer) {
    return false;
  }

  const existingRoleIds = new Set(
    (volunteer.roles ?? []).map((role: any) => role.documentId),
  );

  const newRequestedRoles = requestedRoles.filter(
    (role) => !existingRoleIds.has(role.documentId),
  );

  if (newRequestedRoles.length === 0) return true;

  // Récupération des rôles concernés
  const roleDocumentIds = newRequestedRoles
    .map((role: any) => {
      if (typeof role === "string") return role;
      return role?.documentId;
    })
    .filter(Boolean);

  const roleIds = newRequestedRoles
    .map((role: any) => {
      if (typeof role === "number") return role;
      return role?.id;
    })
    .filter(Boolean);

  const roles = await strapi.documents("api::user-role.user-role").findMany({
    filters: {
      $or: [
        ...(roleDocumentIds.length
          ? [{ documentId: { $in: roleDocumentIds } }]
          : []),
        ...(roleIds.length ? [{ id: { $in: roleIds } }] : []),
      ],
    },
  });

  // Refuser si un rôle demandé n'existe pas
  if (roles.length !== newRequestedRoles.length) {
    return false;
  }

  return !roles.some((role) => FORBIDDEN_ROLES.includes(role.name!));
};
