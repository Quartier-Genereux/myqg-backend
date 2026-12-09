"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_FILE = path.join(__dirname, "drupal-users.tsv");
const SERVICES_DATA_FILE = path.join(__dirname, "drupal-users-services.tsv");

const VOLUNTEER_UID = "api::volunteer.volunteer";
const USER_ROLE_UID = "api::user-role.user-role";
const UP_USER_UID = "plugin::users-permissions.user";
const UP_ROLE_UID = "plugin::users-permissions.role";

const APPLY = process.argv.includes("--apply");

// Drupal role names -> our application roles
const ROLE_MAPPING = {
  BG: ["BG"],
  GO: ["GO", "BG"], // Every GO is also BG
  Capitainerie: ["Capitainerie"],
  Juridique: ["Juridique"],
  Animation: ["Animation"],
  Appro: ["Appro"],
  Finances: ["Finances"],
  Communication: ["Communication"],
  Administratif: ["Administratif"],
  Codes: ["Codes"],
};

const ALL_USER_ROLES = [
  "BG",
  "GO",
  "Capitainerie",
  "Juridique",
  "Animation",
  "Appro",
  "Finances",
  "Communication",
  "Administratif",
  "Codes",
];

function parseTSV(filePath, services) {
  const content = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");

  const lines = content.split(/\r?\n/).filter((line) => line.trim() !== "");

  if (lines.length < 2) {
    throw new Error("TSV vide ou sans données.");
  }

  const headers = lines[0].split("\t");

  const expectedHeaders = [
    "uid",
    "name",
    "mail",
    "status",
    "roles",
    "field_prenom_value",
    "field_nom_value",
    "field_phone_value",
    "created",
    "changed",
  ];

  for (const header of expectedHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`Colonne TSV manquante : ${header}`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const values = line.split("\t");
    const row = Object.fromEntries(
      headers.map((header, i) => [header, values[i] ?? ""]),
    );
    return {
      line: index + 2,
      uid: Number(row.uid),
      username: row.name.trim(),
      firstName: row.field_prenom_value,
      lastName: row.field_nom_value,
      phone: row.field_phone_value,
      created: new Date(parseInt(row.created) * 1000),
      changed: new Date(parseInt(row.changed) * 1000),
      email: row.mail.trim().toLowerCase(),
      drupalRoles: row.roles
        .split("|")
        .map((role) => role.trim())
        .filter(Boolean),
      drupalServices: services[row.uid]?.total ?? 0,
      drupalLastService: services[row.uid]?.last ?? null,
    };
  });
}

function parseServicesTSV(filePath) {
  const content = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");

  const lines = content.split(/\r?\n/).filter((line) => line.trim() !== "");

  if (lines.length < 2) {
    throw new Error("TSV vide ou sans données.");
  }

  const headers = lines[0].split("\t");

  const expectedHeaders = [
    "uid",
    "name",
    "drupal_services",
    "drupal_last_service",
  ];

  for (const header of expectedHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`Colonne TSV manquante : ${header}`);
    }
  }

  return lines
    .slice(1)
    .map((line, index) => {
      const values = line.split("\t");
      const row = Object.fromEntries(
        headers.map((header, i) => [header, values[i] ?? ""]),
      );
      return {
        uid: Number(row.uid),
        drupal_services: Number(row.drupal_services),
        drupal_last_service:
          row.drupal_last_service === "NULL"
            ? null
            : new Date(row.drupal_last_service),
      };
    })
    .reduce((acc, line) => {
      acc[line.uid] = {
        last: line.drupal_last_service,
        total: line.drupal_services,
      };
      return acc;
    }, {});
}

function resolveRoles(drupalRoles) {
  const roles = new Set();

  for (const drupalRole of drupalRoles) {
    const mapped = ROLE_MAPPING[drupalRole];

    if (mapped) {
      mapped.forEach((role) => roles.add(role));
    }
  }

  return [...roles];
}

function validateUsers(users) {
  const errors = [];
  const seenEmails = new Map();
  const seenUsernames = new Map();
  const seenUids = new Set();

  for (const user of users) {
    if (!Number.isInteger(user.uid) || user.uid <= 0) {
      errors.push(`Ligne ${user.line} : UID invalide "${user.uid}"`);
    }

    if (!user.username || user.username.length < 3) {
      errors.push(`Ligne ${user.line} : username invalide`);
    }

    if (!user.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      errors.push(`Ligne ${user.line} : e-mail invalide "${user.email}"`);
    }

    if (seenUids.has(user.uid)) {
      errors.push(`UID Drupal dupliqué : ${user.uid}`);
    }
    seenUids.add(user.uid);

    const emailKey = user.email.toLowerCase();
    if (seenEmails.has(emailKey)) {
      errors.push(
        `E-mail dupliqué : ${user.email} (lignes ${seenEmails.get(emailKey)} et ${user.line})`,
      );
    }
    seenEmails.set(emailKey, user.line);

    const usernameKey = user.username.toLowerCase();
    if (seenUsernames.has(usernameKey)) {
      errors.push(
        `Username dupliqué : ${user.username} (lignes ${seenUsernames.get(usernameKey)} et ${user.line})`,
      );
    }
    seenUsernames.set(usernameKey, user.line);
  }

  return errors;
}

function printSummary(users) {
  const roleCounts = new Map();
  let activeCount = 0;
  let goCount = 0;
  let bgCount = 0;

  for (const user of users) {
    const roles = resolveRoles(user.drupalRoles);

    for (const role of roles) {
      roleCounts.set(role, (roleCounts.get(role) ?? 0) + 1);
    }

    if (user.drupalRoles.includes("Actif")) activeCount++;
    if (roles.includes("GO")) goCount++;
    if (roles.includes("BG")) bgCount++;
  }

  console.log("\n========== MIGRATION SUMMARY ==========");
  console.log(`Users found: ${users.length}`);
  console.log(`BG: ${bgCount}`);
  console.log(`GO: ${goCount}`);
  console.log(`Actifs: ${activeCount}`);
  console.log("\nBusiness role distribution:");

  for (const role of ALL_USER_ROLES) {
    console.log(`  ${role.padEnd(18)} ${roleCounts.get(role) ?? 0}`);
  }

  console.log("===================================\n");
}

function randomPassword() {
  return crypto.randomBytes(32).toString("base64url");
}

async function ensureUserRoles(strapi) {
  const service = strapi.documents(USER_ROLE_UID);

  // Fetch both drafts and published records to avoid duplicate creation
  const published = await service.findMany({ status: "published" });
  const drafts = await service.findMany({ status: "draft" });

  const existing = new Map();

  for (const role of [...published, ...drafts]) {
    existing.set(role.name, role);
  }

  const roleDocuments = {};

  for (const name of ALL_USER_ROLES) {
    let role = existing.get(name);

    if (!role) {
      console.log(`[UserRole] Creating: ${name}`);

      role = await service.create({
        data: { name },
        status: "published",
      });
    } else if (!role.publishedAt && typeof service.publish === "function") {
      console.log(`[UserRole] Publishing draft: ${name}`);

      await service.publish({ documentId: role.documentId });

      role = await service.findOne({
        documentId: role.documentId,
      });
    }

    roleDocuments[name] = role;
  }

  return roleDocuments;
}

async function findVolunteerByDrupalUid(strapi, uid) {
  return strapi.db.query(VOLUNTEER_UID).findOne({
    where: { drupalUid: uid },
    populate: {
      user: true,
      roles: true,
    },
  });
}

async function findExistingUser(strapi, username, email) {
  const byUsername = await strapi.db.query(UP_USER_UID).findOne({
    where: { username },
  });

  const byEmail = await strapi.db.query(UP_USER_UID).findOne({
    where: { email },
  });

  if (byUsername && byEmail && byUsername.id !== byEmail.id) {
    throw new Error(
      `Username "${username}" et e-mail "${email}" appartiennent à deux comptes distincts.`,
    );
  }

  return byUsername || byEmail || null;
}

async function getTechnicalVolunteerRole(strapi) {
  const role = await strapi.db.query(UP_ROLE_UID).findOne({
    where: { name: "Volunteer" },
  });

  if (!role) {
    console.log(await strapi.db.query(UP_ROLE_UID).findMany());
    throw new Error(
      'Le rôle Users & Permissions "Volunteer" (type volunteer) est introuvable. Crée-le dans Strapi avant l’import.',
    );
  }

  return role;
}

async function createUser(strapi, source, technicalRole) {
  const userService = strapi.plugin("users-permissions").service("user");

  return userService.add({
    username: source.username,
    email: source.email,
    password: randomPassword(),
    provider: "local",
    confirmed: true,
    blocked: false,
    role: technicalRole.id,
  });
}

async function importUser(strapi, source, roleDocuments, technicalRole) {
  const existingVolunteer = await findVolunteerByDrupalUid(strapi, source.uid);

  const businessRoles = resolveRoles(source.drupalRoles);
  const roles = businessRoles.map((name) => roleDocuments[name]);

  if (existingVolunteer) {
    console.log({
      drupalUid: source.uid,
      isActive: true,
      drupalServices: source.drupalServices,
      firstName: source.firstName,
      lastName: source.lastName,
      phone: source.phone,
      lastServiceDate: source.drupalLastService,
      createdAt: source.created,
      updatedAt: source.changed,
      roles: {
        connect: roles.map((role) => role.documentId),
      },
    });
    await strapi.db.query(VOLUNTEER_UID).update({
      where: {
        documentId: existingVolunteer.documentId,
      },
      data: {
        drupalUid: source.uid,
        isActive: true,
        drupalServices: source.drupalServices,
        firstName: source.firstName,
        lastName: source.lastName,
        phone: source.phone,
        lastServiceDate: source.drupalLastService,
        createdAt: source.created,
        updatedAt: source.changed,
        roles: {
          connect: roles.map((role) => role.id),
        },
      },
      status: "published",
    });

    return { status: "already-imported", source };
  }

  let user = await findExistingUser(strapi, source.username, source.email);

  if (user) {
    console.log(
      `[User] Existing account detected: ${source.username} (${source.email})`,
    );
  } else {
    user = await createUser(strapi, source, technicalRole);
    console.log(`[User] Created: ${source.username}`);
  }

  // Verify that the existing account is not already linked to another volunteer
  const linkedVolunteer = await strapi.db.query(VOLUNTEER_UID).findOne({
    where: { user: { id: user.id } },
  });

  if (linkedVolunteer) {
    throw new Error(
      `Le compte ${source.username} est déjà lié à un bénévole Drupal UID ${linkedVolunteer.drupalUid}.`,
    );
  }

  const volunteerData = {
    drupalUid: source.uid,
    isActive: true,
    user: user.documentId,
    drupalServices: source.drupalServices,
    firstName: source.firstName,
    lastName: source.lastName,
    phone: source.phone,
    lastServiceDate: source.drupalLastService,
    createdAt: source.created,
    updatedAt: source.changed,
    roles: {
      connect: roles.map((role) => role.documentId),
    },
  };

  const volunteer = await strapi.db.documents(VOLUNTEER_UID).create({
    data: volunteerData,
    status: "published",
  });

  return {
    status: "imported",
    source,
    user,
    volunteer,
  };
}

async function main() {
  const services = parseServicesTSV(SERVICES_DATA_FILE);
  const users = parseTSV(DATA_FILE, services);

  console.log(`Loaded ${users.length} Drupal accounts from TSV.`);
  printSummary(users);

  const validationErrors = validateUsers(users);

  if (validationErrors.length) {
    console.error("\nValidation errors:");

    for (const error of validationErrors) {
      console.error(`  - ${error}`);
    }

    process.exitCode = 1;
    return;
  }

  if (!APPLY) {
    console.log("DRY-RUN: no data has been written.");
    console.log("Run with --apply to execute the migration.");

    /*for (const user of users) {
      console.log(
        `${user.username} - ${user.firstName} - ${user.lastName} - ${user.created} - ${user.drupalServices} - ${user.drupalLastService}`,
      );
    }*/
    return;
  }

  const strapi = require("@strapi/strapi");
  const appContext = await strapi.compileStrapi();
  const app = strapi.createStrapi(appContext);

  await app.load();

  try {
    const technicalRole = await getTechnicalVolunteerRole(app);
    const roleDocuments = await ensureUserRoles(app);

    const results = {
      imported: 0,
      alreadyImported: 0,
      errors: [],
    };

    for (const source of users) {
      try {
        const result = await importUser(
          app,
          source,
          roleDocuments,
          technicalRole,
        );

        if (result.status === "imported") {
          results.imported++;
        } else {
          results.alreadyImported++;
        }
      } catch (error) {
        results.errors.push({
          uid: source.uid,
          username: source.username,
          error: error.message,
        });

        console.error(
          `[ERROR] UID ${source.uid} (${source.username}): ${error.message}`,
        );
      }
    }

    console.log("\n========== IMPORT RESULT ==========");
    console.log(`Imported: ${results.imported}`);
    console.log(`Already imported: ${results.alreadyImported}`);
    console.log(`Errors: ${results.errors.length}`);

    if (results.errors.length) {
      console.table(results.errors);
    }
  } finally {
    await app.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
