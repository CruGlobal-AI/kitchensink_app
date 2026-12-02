-- Rows for test_cases/pwa_menu.js.
-- The Menu Rule page enables "Rule Edit" only while status is "created".
LOCK TABLES `AB_testkcsonCreate` WRITE;
DELETE FROM `AB_testkcsonCreate` WHERE `label` IN ("menu_created", "menu_updated");
INSERT INTO `AB_testkcsonCreate` (`uuid`, `created_at`, `updated_at`, `label`, `status`)
VALUES
  (UUID(), NOW(), NOW(), "menu_created", "created"),
  (UUID(), NOW(), NOW(), "menu_updated", "updated");
UNLOCK TABLES;
