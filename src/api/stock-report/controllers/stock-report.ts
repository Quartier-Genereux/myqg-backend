/**
 * stock-report controller
 */

import { factories } from "@strapi/strapi";
import { validateCreateStockReport } from "../types/CreateStockReport";

export default factories.createCoreController(
  "api::stock-report.stock-report",
  ({ strapi }) => ({
    async createStockReport(ctx) {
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
      const { shiftId, ...payload } = validateCreateStockReport(
        ctx.request.body.data ?? {},
      );
      const report = await strapi
        .documents("api::stock-report.stock-report")
        .create({
          data: {
            volunteer: volunteer.documentId,
            shift: shiftId,
            active: true,
            ...payload,
          },
        });

      ctx.created(report);
    },
  }),
);
