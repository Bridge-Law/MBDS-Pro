-- Create tab permissions table
CREATE TABLE IF NOT EXISTS `user_tab_permissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `tab_name` varchar(50) NOT NULL,
  `has_access` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_tab` (`user_id`, `tab_name`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_tab_permissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default permissions for existing users (all tabs enabled by default)
INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'status-report', 1 FROM users u WHERE u.role IN ('manager', 'staff');

INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'insurance', 1 FROM users u WHERE u.role IN ('manager', 'staff');

INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'expenses', 1 FROM users u WHERE u.role IN ('manager', 'staff');

INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'medical-bills', 1 FROM users u WHERE u.role IN ('manager', 'staff');

INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'negotiation', 1 FROM users u WHERE u.role IN ('manager', 'staff');

INSERT IGNORE INTO `user_tab_permissions` (`user_id`, `tab_name`, `has_access`)
SELECT u.id, 'settlement-summary', 1 FROM users u WHERE u.role IN ('manager', 'staff');
