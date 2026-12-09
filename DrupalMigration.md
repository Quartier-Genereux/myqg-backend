## Install MariaDB locally

```
sudo apt update
sudo apt install mariadb-server
sudo systemctl start mariadb
```

## Create database and load dump

```
sudo mariadb
CREATE DATABASE drupal_migration
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
EXIT;
sudo mariadb drupal_migration < MyQG-2026-11-24T15-19-30.mysql.gz
```

## Generate CSV from drupal database

```
sudo mariadb drupal_migration --batch --raw -e "
SELECT
    u.uid,
    u.name,
    u.mail,
    u.status,
    GROUP_CONCAT(r.name ORDER BY r.rid SEPARATOR '|') AS roles,
    fp.field_prenom_value,
    fn.field_nom_value,
    phone.field_phone_value,
    u.created,
    u.changed
FROM users u
LEFT JOIN users_roles ur ON ur.uid = u.uid
LEFT JOIN role r ON r.rid = ur.rid
LEFT JOIN field_data_field_prenom fp ON fp.entity_id = u.uid
LEFT JOIN field_data_field_nom fn ON fn.entity_id = u.uid
LEFT JOIN field_data_field_phone phone ON phone.entity_id = u.uid
WHERE u.uid > 0
  AND u.status = 1
  AND u.uid NOT IN (
      SELECT ur.uid
      FROM users_roles ur
      WHERE ur.rid = 3
  )
GROUP BY u.uid, u.name, u.mail, u.status
ORDER BY u.uid;
" > drupal-users.tsv

sudo mariadb drupal_migration --batch --raw -e "
SELECT
    u.uid,
    u.name,
    COUNT(DISTINCT past_services.nid) AS drupal_services,
    MAX(past_services.service_date) AS drupal_last_service
FROM users u
LEFT JOIN (
    SELECT
        assignments.uid,
        assignments.nid,
        MAX(d.field_date_value) AS service_date
    FROM (
        SELECT field_bg_uid AS uid, entity_id AS nid
        FROM field_data_field_bg
        WHERE entity_type = 'node'
          AND bundle = 'service'
          AND deleted = 0
          AND field_bg_uid IS NOT NULL

        UNION

        SELECT field_go_uid AS uid, entity_id AS nid
        FROM field_data_field_go
        WHERE entity_type = 'node'
          AND bundle = 'service'
          AND deleted = 0
          AND field_go_uid IS NOT NULL
    ) assignments
    INNER JOIN node n
        ON n.nid = assignments.nid
       AND n.type = 'service'
       AND n.status = 1
    INNER JOIN field_data_field_date d
        ON d.entity_id = n.nid
       AND d.entity_type = 'node'
       AND d.deleted = 0
       AND d.field_date_value < CURDATE()
    GROUP BY assignments.uid, assignments.nid
) past_services ON past_services.uid = u.uid
WHERE u.uid > 0
GROUP BY u.uid, u.name
ORDER BY drupal_services DESC;
" > drupal-users-services.tsv
```

## Run migration

```
node scripts/migration/migrate-drupal-users.cjs --apply

# in production:
docker compose --env-file .env -f compose.production.yml exec api   node scripts/migration/migrate-drupal-users.cjs --apply
```
