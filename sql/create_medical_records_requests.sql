-- Medical Records Request Tracker
-- Kanban board for tracking medical record requests

CREATE TABLE IF NOT EXISTS medical_records_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    case_id INT NOT NULL,
    provider_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    fax VARCHAR(50),
    email VARCHAR(255),
    address TEXT,

    date_requested DATE NOT NULL,
    date_paid DATE,
    date_received DATE,
    amount_paid DECIMAL(10, 2) DEFAULT 0.00,

    status ENUM('requested', 'pending', 'followup', 'received') NOT NULL DEFAULT 'requested',

    notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,

    INDEX idx_case_id (case_id),
    INDEX idx_status (status),
    INDEX idx_date_requested (date_requested),

    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
