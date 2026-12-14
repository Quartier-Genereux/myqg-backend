/**
 * user-event service
 */

import { factories } from "@strapi/strapi";
import { ApiUserEventUserEvent } from "../../../../types/generated/contentTypes";

export type EventType =
  ApiUserEventUserEvent["attributes"]["eventType"]["enum"][number];

interface Payload {
  eventType: EventType;
  ipAddress: string | null;
  userAgent: string | null;
  sessionId: string | null;
}

export default factories.createCoreService(
  "api::user-event.user-event",
  ({ strapi }) => ({
    async logEvent(userId: string, payload: Payload) {
      await strapi.documents("api::user-event.user-event").create({
        data: {
          user: { id: userId },
          ...payload,
        },
      });
    },
  }),
);
