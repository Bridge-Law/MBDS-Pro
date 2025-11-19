-- Test Data: 20 Cases for MBDS Calculator
-- Simple data without complex JSON to avoid SQL errors

USE mbds_calculator;

-- Insert 20 test cases (CASE-2025-001 through CASE-2025-020)
INSERT INTO cases (case_number, client_name, client_email, client_phone, incident_date, case_type, status, assigned_to, created_by, notes) VALUES
('CASE-2025-001', 'Robert Johnson', 'robert.j@example.com', '555-0101', '2024-06-15', 'Personal Injury', 'in_progress', 2, 1, 'Car accident case with multiple injuries'),
('CASE-2025-002', 'Mary Williams', 'mary.w@example.com', '555-0102', '2024-08-20', 'Medical Malpractice', 'open', 2, 1, 'Hospital negligence claim'),
('CASE-2025-003', 'James Brown', 'james.b@example.com', '555-0103', '2024-09-10', 'Slip and Fall', 'in_progress', 3, 1, 'Grocery store accident'),
('CASE-2025-004', 'Patricia Davis', 'patricia.d@example.com', '555-0104', '2024-10-05', 'Personal Injury', 'open', 2, 1, 'Rear-end collision case'),
('CASE-2025-005', 'Michael Miller', 'michael.m@example.com', '555-0105', '2024-11-01', 'Workers Compensation', 'settled', 3, 1, 'Construction site injury - settled'),
('CASE-2025-006', 'Sarah Martinez', 'sarah.m@example.com', '555-0106', '2023-03-15', 'Medical Malpractice', 'in_progress', 3, 1, 'Surgical error case'),
('CASE-2025-007', 'Michael Chen', 'michael.c@example.com', '555-0107', '2023-07-22', 'Slip and Fall', 'in_progress', 2, 1, 'Commercial property accident'),
('CASE-2025-008', 'Emily Rodriguez', 'emily.r@example.com', '555-0108', '2024-01-10', 'Personal Injury', 'settled', 2, 1, 'Pedestrian accident settled'),
('CASE-2025-009', 'David Thompson', 'david.t@example.com', '555-0109', '2024-02-28', 'Workers Compensation', 'in_progress', 3, 1, 'Workplace injury case'),
('CASE-2025-010', 'Jennifer Lee', 'jennifer.l@example.com', '555-0110', '2024-04-05', 'Product Liability', 'open', 2, 1, 'Defective product injury'),
('CASE-2025-011', 'William Garcia', 'william.g@example.com', '555-0111', '2024-05-12', 'Auto Accident', 'in_progress', 2, 1, 'T-bone collision at intersection'),
('CASE-2025-012', 'Linda Anderson', 'linda.a@example.com', '555-0112', '2024-06-18', 'Premises Liability', 'open', 3, 1, 'Dog bite incident at park'),
('CASE-2025-013', 'Richard Taylor', 'richard.t@example.com', '555-0113', '2024-07-25', 'Medical Malpractice', 'in_progress', 2, 1, 'Misdiagnosis claim'),
('CASE-2025-014', 'Barbara Thomas', 'barbara.t@example.com', '555-0114', '2024-08-30', 'Personal Injury', 'settled', 3, 1, 'Motorcycle accident - settled'),
('CASE-2025-015', 'Joseph Moore', 'joseph.m@example.com', '555-0115', '2024-09-14', 'Workers Compensation', 'in_progress', 2, 1, 'Repetitive stress injury'),
('CASE-2025-016', 'Susan Jackson', 'susan.j@example.com', '555-0116', '2024-10-20', 'Slip and Fall', 'open', 3, 1, 'Restaurant wet floor accident'),
('CASE-2025-017', 'Christopher White', 'chris.w@example.com', '555-0117', '2024-11-05', 'Auto Accident', 'in_progress', 2, 1, 'Multi-vehicle highway accident'),
('CASE-2025-018', 'Nancy Harris', 'nancy.h@example.com', '555-0118', '2023-12-08', 'Product Liability', 'settled', 3, 1, 'Defective appliance - settled'),
('CASE-2025-019', 'Daniel Martin', 'daniel.m@example.com', '555-0119', '2024-01-22', 'Personal Injury', 'in_progress', 2, 1, 'Bicycle accident with vehicle'),
('CASE-2025-020', 'Karen Clark', 'karen.c@example.com', '555-0120', '2024-03-17', 'Medical Malpractice', 'open', 3, 1, 'Prescription medication error');

-- Insert simple draft data for all 20 cases
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(1, 'Initial Calculation', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(2, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(3, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(4, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(5, 'Final Settlement', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}, "settlement": {"amount": 250000}}', TRUE, 3),
(6, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(7, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(8, 'Final Settlement', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}, "settlement": {"amount": 340000}}', TRUE, 2),
(9, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(10, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(11, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(12, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(13, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(14, 'Final Settlement', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}, "settlement": {"amount": 185000}}', TRUE, 3),
(15, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(16, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3),
(17, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(18, 'Final Settlement', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}, "settlement": {"amount": 425000}}', TRUE, 3),
(19, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 2),
(20, 'Auto-save', 1, '{"medical_bills": {"providers": []}, "insurance": {"carriers": []}, "attorney_fees": {"expenses": []}}', FALSE, 3);

-- Insert activity logs for all 20 cases
INSERT INTO activity_log (user_id, case_id, action, description, ip_address) VALUES
(2, 1, 'case_created', 'Created new case CASE-2025-001', '127.0.0.1'),
(2, 2, 'case_created', 'Created new case CASE-2025-002', '127.0.0.1'),
(3, 3, 'case_created', 'Created new case CASE-2025-003', '127.0.0.1'),
(2, 4, 'case_created', 'Created new case CASE-2025-004', '127.0.0.1'),
(3, 5, 'case_created', 'Created new case CASE-2025-005', '127.0.0.1'),
(3, 5, 'case_settled', 'Case settled for $250,000', '127.0.0.1'),
(3, 6, 'case_created', 'Created new case CASE-2025-006', '127.0.0.1'),
(2, 7, 'case_created', 'Created new case CASE-2025-007', '127.0.0.1'),
(2, 8, 'case_created', 'Created new case CASE-2025-008', '127.0.0.1'),
(2, 8, 'case_settled', 'Case settled for $340,000', '127.0.0.1'),
(3, 9, 'case_created', 'Created new case CASE-2025-009', '127.0.0.1'),
(2, 10, 'case_created', 'Created new case CASE-2025-010', '127.0.0.1'),
(2, 11, 'case_created', 'Created new case CASE-2025-011', '127.0.0.1'),
(3, 12, 'case_created', 'Created new case CASE-2025-012', '127.0.0.1'),
(2, 13, 'case_created', 'Created new case CASE-2025-013', '127.0.0.1'),
(3, 14, 'case_created', 'Created new case CASE-2025-014', '127.0.0.1'),
(3, 14, 'case_settled', 'Case settled for $185,000', '127.0.0.1'),
(2, 15, 'case_created', 'Created new case CASE-2025-015', '127.0.0.1'),
(3, 16, 'case_created', 'Created new case CASE-2025-016', '127.0.0.1'),
(2, 17, 'case_created', 'Created new case CASE-2025-017', '127.0.0.1'),
(3, 18, 'case_created', 'Created new case CASE-2025-018', '127.0.0.1'),
(3, 18, 'case_settled', 'Case settled for $425,000', '127.0.0.1'),
(2, 19, 'case_created', 'Created new case CASE-2025-019', '127.0.0.1'),
(3, 20, 'case_created', 'Created new case CASE-2025-020', '127.0.0.1');
