/**
 * shift-registration service
 */

import { factories } from "@strapi/strapi";
import { errors } from "@strapi/utils";

export default factories.createCoreService(
  "api::shift-registration.shift-registration",
  ({ strapi }) => ({
    async registerForShift(userId: string, shiftId: string, roleId: string) {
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
      // 1. Vérifier que le shift existe
      const shift = await strapi.documents("api::shift.shift").findOne({
        documentId: shiftId,
        populate: { requirements: { populate: { role: true } } },
      });
      if (!shift) {
        throw new errors.ValidationError("Shift does not exist");
      }

      // 2. Vérifier qu'il est ouvert aux inscriptions
      if (shift.shiftStatus !== "open") {
        throw new errors.ValidationError("Shift is not open to registration");
      }

      // 3. Vérifier que le rôle est requis sur ce shift
      const shiftRequirement = shift.requirements?.find(
        (requirement) => requirement.role?.documentId === roleId,
      );
      if (!shiftRequirement) {
        throw new errors.ValidationError("Shift does not expect this role");
      }

      // 4. Vérifier que le bénévole possède ce rôle
      if (!volunteer.roles?.some((role) => role.documentId === roleId)) {
        throw new errors.ValidationError("User does not have the proper role");
      }

      // 5. Vérifier la capacité disponible
      const curentRegistrations = await strapi
        .documents("api::shift-registration.shift-registration")
        .findMany({
          filters: {
            shift: { documentId: { $eq: shiftId } },
            role: { documentId: { $eq: roleId } },
            registrationStatus: "confirmed",
          },
          populate: { volunteer: true },
        });
      if (
        shiftRequirement.maxVolunteers &&
        curentRegistrations.length >= shiftRequirement.maxVolunteers
      ) {
        throw new errors.ValidationError(
          `Shift already has ${curentRegistrations.length} (${shiftRequirement.maxVolunteers} max expected)`,
        );
      }

      const isVolunteerRegistered = await strapi
        .documents("api::shift-registration.shift-registration")
        .findMany({
          filters: {
            shift: { documentId: { $eq: shiftId } },
            registrationStatus: { $eq: "confirmed" },
            volunteer: { documentId: { $eq: volunteer.documentId } },
          },
          limit: 1,
        });
      // 6. Vérifier qu'il n'est pas déjà inscrit
      if (isVolunteerRegistered.length > 0) {
        throw new errors.ValidationError(
          "You are already registered on this shift",
        );
      }

      // 7. Créer l'inscription

      const registration = await strapi
        .documents("api::shift-registration.shift-registration")
        .create({
          data: {
            shift,
            volunteer,
            role: { documentId: roleId },
            registrationStatus: "confirmed",
            registeredAt: new Date(),
          },
        });
      await strapi
        .documents("api::shift-registration.shift-registration")
        .publish({ documentId: registration.documentId });

      return registration;
    },

    async cancelRegistrationForShift(userId: string, shiftId: string) {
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
      // 1. Vérifier que le shift existe
      const shift = await strapi.documents("api::shift.shift").findOne({
        documentId: shiftId,
        populate: { requirements: { populate: { role: true } } },
      });
      if (!shift) {
        throw new errors.ValidationError("Shift does not exist");
      }

      // 2. Vérifier que le·a bénévole est actuellement inscrit·e sur le créneau
      const currentRegistration = await strapi
        .documents("api::shift-registration.shift-registration")
        .findFirst({
          filters: {
            shift: { documentId: { $eq: shiftId } },
            registrationStatus: { $eq: "confirmed" },
            volunteer: { documentId: { $eq: volunteer.documentId } },
          },
        });
      if (!currentRegistration) {
        throw new errors.ValidationError(
          "User is not registered on this shift",
        );
      }

      // 3. Modification du statut de l'inscription au créneau
      currentRegistration.registrationStatus = "cancelled";
      currentRegistration.cancelledAt = new Date();
      await strapi
        .documents("api::shift-registration.shift-registration")
        .update({
          documentId: currentRegistration.documentId,
          data: {
            registrationStatus: "cancelled",
            cancelledAt: currentRegistration.cancelledAt,
          },
        });
      await strapi
        .documents("api::shift-registration.shift-registration")
        .publish({ documentId: currentRegistration.documentId });

      return currentRegistration;
    },
  }),
);
