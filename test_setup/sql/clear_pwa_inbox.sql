-- Empty inbox for test_cases/pwa_inbox.js: mark every pending form done, so
-- the admin has nothing to answer. Also runs after the inbox tests, so the
-- seeded rows don't show up in process_approval.js.
DELETE FROM `AB_JOINMN_ProcessForm_USER_users` WHERE `ProcessForm` LIKE "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e00%";
DELETE FROM `SITE_PROCESS_FORM` WHERE `uuid` LIKE "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e00%";
UPDATE `SITE_PROCESS_FORM` SET `status` = "processed" WHERE `status` = "pending";
