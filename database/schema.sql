-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'staff') DEFAULT 'staff',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cases table
CREATE TABLE IF NOT EXISTS cases (
    id INT PRIMARY KEY AUTO_INCREMENT,
    case_number VARCHAR(50) UNIQUE NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    client_email VARCHAR(100),
    client_phone VARCHAR(20),
    incident_date DATE NOT NULL,
    case_type VARCHAR(50) NOT NULL,
    status ENUM('open', 'in_progress', 'settled', 'closed') DEFAULT 'open',
    assigned_to INT,
    created_by INT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_case_number (case_number),
    INDEX idx_status (status),
    INDEX idx_assigned_to (assigned_to),
    INDEX idx_created_by (created_by),
    INDEX idx_incident_date (incident_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Drafts table (stores calculator data as JSON)
CREATE TABLE IF NOT EXISTS drafts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    case_id INT NOT NULL,
    draft_name VARCHAR(100) DEFAULT 'Auto-save',
    version INT DEFAULT 1,
    data JSON NOT NULL,
    is_final BOOLEAN DEFAULT FALSE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_case_id (case_id),
    INDEX idx_created_by (created_by),
    INDEX idx_is_final (is_final),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity log table
CREATE TABLE IF NOT EXISTS activity_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    case_id INT NULL,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_case_id (case_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample admin user
-- Password: admin123 (hashed with PASSWORD_DEFAULT)
INSERT INTO users (username, password, email, full_name, role, status) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@mbds.com', 'System Administrator', 'admin', 'active'),
('staff1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff1@mbds.com', 'John Doe', 'staff', 'active'),
('staff2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff2@mbds.com', 'Jane Smith', 'staff', 'active');

-- Insert sample cases
INSERT INTO cases (case_number, client_name, client_email, client_phone, incident_date, case_type, status, assigned_to, created_by, notes) VALUES
('CASE-2025-001', 'Robert Johnson', 'robert.j@example.com', '555-0101', '2024-06-15', 'Personal Injury', 'in_progress', 2, 1, 'Car accident case with multiple injuries'),
('CASE-2025-002', 'Mary Williams', 'mary.w@example.com', '555-0102', '2024-08-20', 'Medical Malpractice', 'open', 2, 1, 'Hospital negligence claim'),
('CASE-2025-003', 'James Brown', 'james.b@example.com', '555-0103', '2024-09-10', 'Slip and Fall', 'in_progress', 3, 1, 'Grocery store accident'),
('CASE-2025-004', 'Patricia Davis', 'patricia.d@example.com', '555-0104', '2024-10-05', 'Personal Injury', 'open', 2, 1, 'Rear-end collision case');

-- Insert sample drafts
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(1, 'Initial Calculation', 1, '{"medical_bills": {"providers": [{"provider_name": "City Hospital", "service_date": "2024-06-15", "amount": 15000, "paid_by": "Third Party"}]}, "insurance": {"third_party": {"total_recovery": 50000}}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(2, 'Draft v1', 1, '{"medical_bills": {"providers": []}, "insurance": {}, "attorney_fees": {}}', FALSE, 2);

-- Insert sample activity logs
INSERT INTO activity_log (user_id, case_id, action, description, ip_address) VALUES
(1, NULL, 'login', 'User logged in successfully', '127.0.0.1'),
(2, 1, 'case_created', 'Created new case CASE-2025-001', '127.0.0.1'),
(2, 1, 'draft_saved', 'Saved draft: Initial Calculation', '127.0.0.1'),
(3, 3, 'case_created', 'Created new case CASE-2025-003', '127.0.0.1');
