-- Simple Test Data for MBDS Calculator
-- 5 additional test cases without complex JSON that causes errors

USE mbds_calculator;

-- Insert 5 additional test cases
INSERT INTO cases (case_number, client_name, client_email, client_phone, incident_date, case_type, status, assigned_to, created_by, notes) VALUES
('CASE-2025-006', 'Sarah Martinez', 'sarah.m@example.com', '555-0106', '2023-03-15', 'Medical Malpractice', 'in_progress', 3, 1, 'Surgical error case'),
('CASE-2025-007', 'Michael Chen', 'michael.c@example.com', '555-0107', '2023-07-22', 'Slip and Fall', 'in_progress', 2, 1, 'Commercial property accident'),
('CASE-2025-008', 'Emily Rodriguez', 'emily.r@example.com', '555-0108', '2024-01-10', 'Personal Injury', 'settled', 2, 1, 'Pedestrian accident settled'),
('CASE-2025-009', 'David Thompson', 'david.t@example.com', '555-0109', '2024-02-28', 'Workers Compensation', 'in_progress', 3, 1, 'Workplace injury case'),
('CASE-2025-010', 'Jennifer Lee', 'jennifer.l@example.com', '555-0110', '2024-04-05', 'Product Liability', 'open', 2, 1, 'Defective product injury');

-- Insert simple draft data for the new cases
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(6, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(7, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(8, 'Final Settlement', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}, "settlement": {"amount": 340000}}', TRUE, 2),
(9, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(10, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2);

-- Insert activity logs for the new cases
INSERT INTO activity_log (user_id, case_id, action, description, ip_address) VALUES
(3, 6, 'case_created', 'Created new case CASE-2025-006', '127.0.0.1'),
(2, 7, 'case_created', 'Created new case CASE-2025-007', '127.0.0.1'),
(2, 8, 'case_created', 'Created new case CASE-2025-008', '127.0.0.1'),
(2, 8, 'case_settled', 'Case settled for $340,000', '127.0.0.1'),
(3, 9, 'case_created', 'Created new case CASE-2025-009', '127.0.0.1'),
(2, 10, 'case_created', 'Created new case CASE-2025-010', '127.0.0.1');
