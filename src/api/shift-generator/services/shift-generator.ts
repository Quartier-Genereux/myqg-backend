import type { Core } from "@strapi/strapi";
import { matchesWeekDay } from "./matchWeekDay";

const UID = {
  recurrence: "api::shift-recurrence.shift-recurrence",
  shift: "api::shift.shift",
  shiftRequirement: "api::shift-requirement.shift-requirement",
  closingPeriod: "api::closing-period.closing-period",
} as const;

const GENERATION_HORIZON_DAYS = 30;

function formatDate(date: Date): string {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function getHoursAndMinutesFromTimePeriod(period: string) {
  const [hours, minutes, seconds] = period.split(":", 3);
  return {
    hours: parseInt(hours),
    minutes: parseInt(minutes),
    seconds: parseInt(seconds),
  };
}

export async function generateShifts(strapi: Core.Strapi) {
  const today = new Date();

  // On travaille sur des dates calendaires, sans notion de fuseau horaire.
  const startDate = new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  const endDate = addDays(startDate, GENERATION_HORIZON_DAYS - 1);

  const start = startDate.toISOString();
  const end = endDate.toISOString();

  strapi.log.info(
    `[shift-generator] Generating shifts from ${start} to ${end}`,
  );

  // Récupération des récurrences publiées et actives.
  const recurrences = await strapi.documents(UID.recurrence).findMany({
    status: "published",
    filters: {
      isActive: { $eq: true },
      startDate: { $lte: end },
      $or: [{ endDate: { $null: true } }, { endDate: { $gte: start } }],
    },
    populate: {
      requirements: {
        populate: {
          role: true,
        },
      },
      periods: true,
    },
  });

  // Récupération des fermetures qui chevauchent la période.
  const closures = await strapi.documents(UID.closingPeriod).findMany({
    filters: {
      from: { $lte: end },
      to: { $gte: start },
    },
  });

  let createdCount = 0;

  for (const recurrence of recurrences) {
    for (
      let date = new Date(startDate);
      date <= endDate;
      date = addDays(date, 1)
    ) {
      const occurrenceDate = formatDate(date);

      // Vérification de la période de validité.
      if (occurrenceDate < recurrence.startDate!) continue;

      if (recurrence.endDate && occurrenceDate > recurrence.endDate) {
        continue;
      }

      // Vérification des périodes de fermeture.
      const isClosed = closures.some(
        (closure) =>
          occurrenceDate >= closure.from! && occurrenceDate <= closure.to!,
      );

      if (isClosed) {
        // Si ce jour est un jour de fermeture, on s'assure que des créneaux n'ont pas été créés par le passé pour ce jour
        const shifts = await strapi.documents(UID.shift).findMany({
          filters: {
            //date: occurrenceDate,
            startTime: { $gte: date, $lte: addDays(date, 1) },
            shiftStatus: "open",
            generationKey: { $notNull: true },
          },
        });
        for (const shift of shifts) {
          await strapi.documents(UID.shift).update({
            documentId: shift.documentId,
            data: {
              shiftStatus: "cancelled",
            },
          });
          await strapi
            .documents(UID.shift)
            .publish({ documentId: shift.documentId });
        }
        continue;
      }

      // Vérification du jour de la semaine.
      if (!matchesWeekDay(date, recurrence.weekDay!)) continue;

      // Création d'un Shift pour chaque période horaire.
      for (const period of recurrence.periods ?? []) {
        const generationKey = [
          recurrence.documentId,
          occurrenceDate,
          period.startTime,
        ].join(":");

        // Vérification de l'existence du créneau.
        const existing = await strapi.documents(UID.shift).findMany({
          filters: {
            generationKey: { $eq: generationKey },
          },
          fields: ["documentId"],
          limit: 1,
        });

        if (existing.length > 0) continue;

        const {
          hours: startHours,
          minutes: startMinutes,
          seconds: startSeconds,
        } = getHoursAndMinutesFromTimePeriod(period.startTime! as string);
        const startTime = new Date(
          Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            startHours,
            startMinutes,
            startSeconds,
            0,
          ),
        );

        const {
          hours: endHours,
          minutes: endMinutes,
          seconds: endSeconds,
        } = getHoursAndMinutesFromTimePeriod(period.endTime! as string);
        const endTime = new Date(
          Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            endHours,
            endMinutes,
            endSeconds,
            0,
          ),
        );
        if (endHours < startHours) {
          endTime.setDate(endTime.getDate() + 1);
        }

        // Création du créneau.
        const shift = await strapi.documents(UID.shift).create({
          data: {
            //date: occurrenceDate,
            startTime,
            endTime,
            shiftStatus: "open",
            generationKey,
            requirements: recurrence.requirements
              ? recurrence.requirements.map((requirement) => ({
                  role: requirement.role!,
                  minVolunteers: requirement.minVolunteers ?? 0,
                  maxVolunteers: requirement.maxVolunteers,
                }))
              : [],
            recurrence: {
              connect: [recurrence.documentId],
            },
          },
        });
        await strapi
          .documents(UID.shift)
          .publish({ documentId: shift.documentId });

        createdCount++;

        strapi.log.info(
          `[shift-generator] Created ${occurrenceDate} ${period.startTime}-${period.endTime}`,
        );
      }
    }
  }

  strapi.log.info(
    `[shift-generator] Generation completed: ${createdCount} shifts created`,
  );

  return { createdCount };
}
