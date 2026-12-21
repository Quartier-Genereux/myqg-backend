/**
 * shift-report controller
 */

import { factories } from "@strapi/strapi";
import { validateCreateShiftReport } from "../types/CreateShiftReport";

export default factories.createCoreController(
  "api::shift-report.shift-report",
  ({ strapi }) => ({
    async createReport(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized();
      }

      const volunteer = await strapi.db
        .query("api::volunteer.volunteer")
        .findOne({
          where: {
            user: {
              id: user.id,
            },
          },
        });

      if (!volunteer) {
        return ctx.badRequest("A volunteer profile must exist");
      }
      const { shiftId, ...payload } = validateCreateShiftReport(
        ctx.request.body.data ?? {},
      );
      const report = await strapi
        .documents("api::shift-report.shift-report")
        .create({
          data: {
            volunteer: volunteer.documentId,
            shift: shiftId,
            ...payload,
          },
        });

      ctx.created(report);
    },
  }),
);
