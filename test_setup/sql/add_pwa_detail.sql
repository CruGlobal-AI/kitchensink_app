-- Rows for test_cases/pwa_detail.js.
LOCK TABLES `AB_testkcsonCreate` WRITE;
DELETE FROM `AB_testkcsonCreate` WHERE `label` IN ("detail_one", "detail_two");
INSERT INTO `AB_testkcsonCreate` (`uuid`, `created_at`, `updated_at`, `label`, `text`, `status`)
VALUES
  (UUID(), NOW(), NOW(), "detail_one", "first text", "created"),
  (UUID(), NOW(), NOW(), "detail_two", "second text", "updated");
UNLOCK TABLES;
