-- Rows for test_cases/pwa_inbox.js: two pending "test-kcs" approval forms for
-- the admin user. They use the same process definition as process_approval.js,
-- so the inbox groups them under "kitchen-sink" > "test-kcs".
SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM `AB_JOINMN_ProcessForm_USER_users` WHERE `ProcessForm` LIKE "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e00%";
DELETE FROM `SITE_PROCESS_FORM` WHERE `uuid` LIKE "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e00%";
INSERT INTO `SITE_PROCESS_FORM` (`uuid`, `created_at`, `updated_at`, `status`, `definition`, `process`, `name`, `ui`, `data`)
VALUES
  ("9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0001", NOW(), NOW(), "pending",
   "b17f815f-cadc-4829-afb0-a7a726bde018", NULL, "pwa_inbox_verify",
   '{"components":[{"type":"textfield","key":"order","label":"order","disabled":true},{"type":"number","key":"amount","label":"amount","disabled":true},{"type":"button","key":"approve","label":"Approve","action":"event","event":"approve"},{"type":"button","key":"deny","label":"Deny","action":"event","event":"deny"}]}',
   '{"order":"TKPO-0001","amount":111}'),
  ("9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0002", NOW(), NOW(), "pending",
   "b17f815f-cadc-4829-afb0-a7a726bde018", NULL, "pwa_inbox_verify",
   '{"components":[{"type":"textfield","key":"order","label":"order","disabled":true},{"type":"number","key":"amount","label":"amount","disabled":true},{"type":"button","key":"approve","label":"Approve","action":"event","event":"approve"},{"type":"button","key":"deny","label":"Deny","action":"event","event":"deny"}]}',
   '{"order":"TKPO-0002","amount":222}');
INSERT INTO `AB_JOINMN_ProcessForm_USER_users` (`USER`, `ProcessForm`)
VALUES
  ("admin", "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0001"),
  ("admin", "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0002");
SET FOREIGN_KEY_CHECKS = 1;
