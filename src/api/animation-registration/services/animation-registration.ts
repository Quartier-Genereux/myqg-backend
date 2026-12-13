/**
 * animation-registration service
 */

import { factories } from "@strapi/strapi";
import { errors } from "@strapi/utils";

export default factories.createCoreService(
  "api::animation-registration.animation-registration",
  ({ strapi }) => ({
    async registerForAnimation(
      userId: string,
      animationId: string,
      roleId: string,
    ) {
      // 0. Get Volunteer from user
      const volunteer = await strapi
        .documents("api::volunteer.volunteer")
        .findFirst({
          filters: { user: { documentId: userId } },
          populate: { roles: true, user: true },
        });
      if (!volunteer) {
        throw new errors.ValidationError(
          "Volunteer does not exist for this user",
        );
      }
      // 1. Vérifier que l'animation existe
      const animation = await strapi
        .documents("api::animation.animation")
        .findOne({
          documentId: animationId,
          populate: { requirements: { populate: { role: true } } },
        });
      if (!animation) {
        throw new errors.ValidationError("Animation does not exist");
      }

      // 2. Vérifier que le rôle est requis sur cette animation
      const animationRequirement = animation.requirements?.find(
        (requirement) => requirement.role?.documentId === roleId,
      );
      if (!animationRequirement) {
        throw new errors.ValidationError("Animation does not expect this role");
      }

      // 3. Vérifier que le bénévole possède ce rôle
      if (!volunteer.roles?.some((role) => role.documentId === roleId)) {
        throw new errors.ValidationError("User does not have the proper role");
      }

      // 4. Vérifier la capacité disponible
      const curentRegistrations = await strapi
        .documents("api::animation-registration.animation-registration")
        .findMany({
          filters: {
            animation: { documentId: { $eq: animationId } },
            role: { documentId: { $eq: roleId } },
            registrationStatus: "confirmed",
          },
          populate: { volunteer: true },
        });
      if (
        animationRequirement.maxVolunteers &&
        curentRegistrations.length >= animationRequirement.maxVolunteers
      ) {
        throw new errors.ValidationError(
          `Animation already has ${curentRegistrations.length} (${animationRequirement.maxVolunteers} max expected)`,
        );
      }

      const isVolunteerRegistered = await strapi
        .documents("api::animation-registration.animation-registration")
        .findMany({
          filters: {
            animation: { documentId: { $eq: animationId } },
            registrationStatus: { $eq: "confirmed" },
            volunteer: { documentId: { $eq: volunteer.documentId } },
          },
          limit: 1,
        });
      // 6. Vérifier qu'iel n'est pas déjà inscrit
      if (isVolunteerRegistered.length > 0) {
        throw new errors.ValidationError(
          "You are already registered on this animation",
        );
      }

      // 7. Créer l'inscription

      const registration = await strapi
        .documents("api::animation-registration.animation-registration")
        .create({
          data: {
            animation,
            volunteer,
            role: { documentId: roleId },
            registrationStatus: "confirmed",
            registeredAt: new Date(),
          },
        });

      return registration;
    },

    async cancelRegistrationForAnimation(userId: string, animationId: string) {
      // 0. Get Volunteer from user
      const volunteer = await strapi
        .documents("api::volunteer.volunteer")
        .findFirst({
          filters: { user: { documentId: userId } },
          populate: { roles: true, user: true },
        });
      if (!volunteer) {
        throw new errors.ValidationError(
          "Volunteer does not exist for this user",
        );
      }
      // 1. Vérifier que l'animation existe
      const animation = await strapi
        .documents("api::animation.animation")
        .findOne({
          documentId: animationId,
          populate: { requirements: { populate: { role: true } } },
        });
      if (!animation) {
        throw new errors.ValidationError("Animation does not exist");
      }

      // 2. Vérifier que le·a bénévole est actuellement inscrit·e sur le créneau
      const currentRegistration = await strapi
        .documents("api::animation-registration.animation-registration")
        .findFirst({
          filters: {
            animation: { documentId: { $eq: animationId } },
            registrationStatus: { $eq: "confirmed" },
            volunteer: { documentId: { $eq: volunteer.documentId } },
          },
        });
      if (!currentRegistration) {
        throw new errors.ValidationError(
          "User is not registered on this animation",
        );
      }

      // 3. Modification du statut de l'inscription au créneau
      currentRegistration.registrationStatus = "cancelled";
      currentRegistration.cancelledAt = new Date();
      await strapi
        .documents("api::animation-registration.animation-registration")
        .update({
          documentId: currentRegistration.documentId,
          data: {
            registrationStatus: "cancelled",
            cancelledAt: currentRegistration.cancelledAt,
          },
        });

      return currentRegistration;
    },
  }),
);
