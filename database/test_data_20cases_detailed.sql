-- Detailed Test Data: 20 Cases for MBDS Calculator
-- With comprehensive medical bills, insurance, and attorney fees data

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

-- Insert detailed draft data for all 20 cases with medical bills, insurance, and attorney fees
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
-- Case 1: Car accident with ER visit and physical therapy
(1, 'Initial Calculation', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "City Hospital ER", "service_date": "2024-06-15", "amount": 8500, "paid_by": "Health Insurance", "notes": "Emergency room treatment"},
      {"provider_name": "Orthopedic Clinic", "service_date": "2024-06-20", "amount": 3200, "paid_by": "Health Insurance", "notes": "Follow-up consultation"},
      {"provider_name": "Physical Therapy Center", "service_date": "2024-07-01", "amount": 4500, "paid_by": "Health Insurance", "notes": "12 sessions"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 12800},
    "third_party": {"policy_limit": 100000, "initial_offer": 25000, "counter_offer": 45000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Court filing fees", "amount": 450},
      {"description": "Medical records", "amount": 250},
      {"description": "Expert witness", "amount": 2000}
    ]
  }
}', FALSE, 2),

-- Case 2: Medical malpractice with surgery complications
(2, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Memorial Hospital", "service_date": "2024-08-20", "amount": 45000, "paid_by": "Health Insurance", "notes": "Initial surgery"},
      {"provider_name": "Memorial Hospital", "service_date": "2024-09-05", "amount": 38000, "paid_by": "Health Insurance", "notes": "Corrective surgery"},
      {"provider_name": "Pain Management Clinic", "service_date": "2024-09-15", "amount": 6500, "paid_by": "Health Insurance", "notes": "Ongoing treatment"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 78000},
    "third_party": {"policy_limit": 250000, "initial_offer": 85000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Medical expert consultation", "amount": 5000},
      {"description": "Medical records review", "amount": 800}
    ]
  }
}', FALSE, 2),

-- Case 3: Slip and fall with fracture
(3, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Quick Care Urgent Care", "service_date": "2024-09-10", "amount": 2800, "paid_by": "Health Insurance", "notes": "Initial treatment"},
      {"provider_name": "Bone & Joint Specialists", "service_date": "2024-09-12", "amount": 12000, "paid_by": "Health Insurance", "notes": "Fracture repair surgery"},
      {"provider_name": "Home Health Services", "service_date": "2024-09-20", "amount": 3500, "paid_by": "Health Insurance", "notes": "In-home care"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 15200},
    "third_party": {"policy_limit": 50000, "initial_offer": 18000, "counter_offer": 32000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Investigation costs", "amount": 1200},
      {"description": "Property inspection", "amount": 750}
    ]
  }
}', FALSE, 3),

-- Case 4: Rear-end collision with whiplash
(4, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Emergency Medical Center", "service_date": "2024-10-05", "amount": 4200, "paid_by": "Health Insurance", "notes": "ER visit"},
      {"provider_name": "Chiropractic Care Center", "service_date": "2024-10-10", "amount": 5600, "paid_by": "Health Insurance", "notes": "24 sessions"},
      {"provider_name": "Imaging Center", "service_date": "2024-10-08", "amount": 1800, "paid_by": "Health Insurance", "notes": "MRI scans"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 9400},
    "third_party": {"policy_limit": 75000, "initial_offer": 12000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Accident reconstruction", "amount": 1500}
    ]
  }
}', FALSE, 2),

-- Case 5: Construction injury - SETTLED
(5, 'Final Settlement', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Trauma Center", "service_date": "2024-11-01", "amount": 62000, "paid_by": "Health Insurance", "notes": "Emergency surgery"},
      {"provider_name": "Rehabilitation Hospital", "service_date": "2024-11-15", "amount": 28000, "paid_by": "Health Insurance", "notes": "Inpatient rehab"},
      {"provider_name": "Prosthetics Center", "service_date": "2024-12-01", "amount": 15000, "paid_by": "Third Party", "notes": "Custom prosthetic"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 90000},
    "third_party": {"total_recovery": 250000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "OSHA investigation report", "amount": 2500},
      {"description": "Engineering expert", "amount": 4000},
      {"description": "Life care plan", "amount": 3500}
    ]
  },
  "settlement": {"amount": 250000, "date": "2024-12-15"}
}', TRUE, 3),

-- Case 6: Surgical error
(6, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "General Hospital", "service_date": "2023-03-15", "amount": 52000, "paid_by": "Health Insurance", "notes": "Original surgery"},
      {"provider_name": "Specialist Surgical Center", "service_date": "2023-04-10", "amount": 68000, "paid_by": "Health Insurance", "notes": "Revision surgery"},
      {"provider_name": "Wound Care Clinic", "service_date": "2023-05-01", "amount": 12000, "paid_by": "Health Insurance", "notes": "Ongoing treatment"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 125000},
    "third_party": {"policy_limit": 1000000, "initial_offer": 150000, "counter_offer": 275000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Medical expert review", "amount": 8000},
      {"description": "Hospital records", "amount": 1200}
    ]
  }
}', FALSE, 3),

-- Case 7: Commercial property slip and fall
(7, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Walk-In Clinic", "service_date": "2023-07-22", "amount": 1800, "paid_by": "Health Insurance", "notes": "Initial exam"},
      {"provider_name": "Spine Center", "service_date": "2023-07-25", "amount": 28000, "paid_by": "Health Insurance", "notes": "Spinal surgery"},
      {"provider_name": "Pain Management", "service_date": "2023-08-15", "amount": 8500, "paid_by": "Health Insurance", "notes": "Injections"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 34500},
    "third_party": {"policy_limit": 500000, "initial_offer": 45000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Premises inspection", "amount": 2000},
      {"description": "Video analysis", "amount": 1500}
    ]
  }
}', FALSE, 2),

-- Case 8: Pedestrian accident - SETTLED
(8, 'Final Settlement', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Level 1 Trauma Center", "service_date": "2024-01-10", "amount": 125000, "paid_by": "Health Insurance", "notes": "Multiple surgeries"},
      {"provider_name": "Inpatient Rehab", "service_date": "2024-02-01", "amount": 45000, "paid_by": "Health Insurance", "notes": "30 days rehab"},
      {"provider_name": "Outpatient Therapy", "service_date": "2024-03-01", "amount": 18000, "paid_by": "Health Insurance", "notes": "Physical therapy"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 175000},
    "third_party": {"total_recovery": 340000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Accident reconstruction", "amount": 3500},
      {"description": "Economic expert", "amount": 4000},
      {"description": "Medical illustrations", "amount": 2000}
    ]
  },
  "settlement": {"amount": 340000, "date": "2024-08-20"}
}', TRUE, 2),

-- Case 9: Workplace injury
(9, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Industrial Medicine Clinic", "service_date": "2024-02-28", "amount": 3200, "paid_by": "Workers Comp", "notes": "Initial evaluation"},
      {"provider_name": "Orthopedic Surgery Center", "service_date": "2024-03-15", "amount": 22000, "paid_by": "Workers Comp", "notes": "Shoulder surgery"},
      {"provider_name": "Work Conditioning Program", "service_date": "2024-04-01", "amount": 6500, "paid_by": "Workers Comp", "notes": "Return to work prep"}
    ]
  },
  "insurance": {
    "workers_comp": {"total_paid": 31700},
    "third_party": {"policy_limit": 100000, "initial_offer": 35000}
  },
  "attorney_fees": {
    "contingency_rate": 25,
    "expenses": [
      {"description": "Vocational expert", "amount": 2500}
    ]
  }
}', FALSE, 3),

-- Case 10: Product liability
(10, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Burn Center", "service_date": "2024-04-05", "amount": 95000, "paid_by": "Health Insurance", "notes": "Burn treatment"},
      {"provider_name": "Plastic Surgery", "service_date": "2024-05-20", "amount": 42000, "paid_by": "Health Insurance", "notes": "Skin grafts"},
      {"provider_name": "Scar Revision Clinic", "service_date": "2024-07-10", "amount": 18000, "paid_by": "Third Party", "notes": "Cosmetic surgery"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 137000},
    "third_party": {"policy_limit": 2000000, "initial_offer": 200000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Product testing", "amount": 8000},
      {"description": "Engineering expert", "amount": 6000}
    ]
  }
}', FALSE, 2),

-- Case 11: T-bone collision
(11, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "County Hospital ER", "service_date": "2024-05-12", "amount": 15000, "paid_by": "Health Insurance", "notes": "Emergency treatment"},
      {"provider_name": "Neurosurgery Associates", "service_date": "2024-05-15", "amount": 85000, "paid_by": "Health Insurance", "notes": "Brain injury surgery"},
      {"provider_name": "Neuro Rehab Center", "service_date": "2024-06-01", "amount": 65000, "paid_by": "Health Insurance", "notes": "Cognitive therapy"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 158000},
    "third_party": {"policy_limit": 250000, "initial_offer": 175000, "counter_offer": 240000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Neuropsych evaluation", "amount": 3500},
      {"description": "Life care planner", "amount": 4500}
    ]
  }
}', FALSE, 2),

-- Case 12: Dog bite incident
(12, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Emergency Room", "service_date": "2024-06-18", "amount": 6500, "paid_by": "Health Insurance", "notes": "Wound treatment"},
      {"provider_name": "Plastic Surgery Center", "service_date": "2024-07-01", "amount": 12000, "paid_by": "Health Insurance", "notes": "Reconstructive surgery"},
      {"provider_name": "Infectious Disease Clinic", "service_date": "2024-06-20", "amount": 2800, "paid_by": "Health Insurance", "notes": "Infection treatment"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 19500},
    "third_party": {"policy_limit": 100000, "initial_offer": 28000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Animal control report", "amount": 200},
      {"description": "Psychological evaluation", "amount": 1500}
    ]
  }
}', FALSE, 3),

-- Case 13: Misdiagnosis claim
(13, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Primary Care Clinic", "service_date": "2024-07-25", "amount": 800, "paid_by": "Health Insurance", "notes": "Initial misdiagnosis"},
      {"provider_name": "Specialist Hospital", "service_date": "2024-08-10", "amount": 145000, "paid_by": "Health Insurance", "notes": "Emergency treatment"},
      {"provider_name": "Cancer Treatment Center", "service_date": "2024-09-01", "amount": 285000, "paid_by": "Health Insurance", "notes": "Chemotherapy"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 420000},
    "third_party": {"policy_limit": 3000000, "initial_offer": 500000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Medical expert oncologist", "amount": 12000},
      {"description": "Medical records analysis", "amount": 3000}
    ]
  }
}', FALSE, 2),

-- Case 14: Motorcycle accident - SETTLED
(14, 'Final Settlement', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Trauma Hospital", "service_date": "2024-08-30", "amount": 78000, "paid_by": "Health Insurance", "notes": "Multiple fractures"},
      {"provider_name": "Orthopedic Hospital", "service_date": "2024-09-15", "amount": 42000, "paid_by": "Health Insurance", "notes": "Reconstructive surgery"},
      {"provider_name": "Physical Therapy", "service_date": "2024-10-01", "amount": 12000, "paid_by": "Health Insurance", "notes": "Intensive PT"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 125000},
    "third_party": {"total_recovery": 185000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Accident reconstruction", "amount": 2800},
      {"description": "Biomechanical expert", "amount": 3500}
    ]
  },
  "settlement": {"amount": 185000, "date": "2024-11-15"}
}', TRUE, 3),

-- Case 15: Repetitive stress injury
(15, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Occupational Health", "service_date": "2024-09-14", "amount": 1500, "paid_by": "Workers Comp", "notes": "Initial evaluation"},
      {"provider_name": "Hand Surgery Center", "service_date": "2024-09-25", "amount": 18000, "paid_by": "Workers Comp", "notes": "Carpal tunnel surgery"},
      {"provider_name": "Occupational Therapy", "service_date": "2024-10-10", "amount": 4200, "paid_by": "Workers Comp", "notes": "Hand therapy"}
    ]
  },
  "insurance": {
    "workers_comp": {"total_paid": 23700},
    "third_party": {"policy_limit": 50000, "initial_offer": 28000}
  },
  "attorney_fees": {
    "contingency_rate": 25,
    "expenses": [
      {"description": "Ergonomic assessment", "amount": 1200}
    ]
  }
}', FALSE, 2),

-- Case 16: Restaurant slip and fall
(16, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Urgent Care", "service_date": "2024-10-20", "amount": 2200, "paid_by": "Health Insurance", "notes": "Initial treatment"},
      {"provider_name": "Hip Replacement Center", "service_date": "2024-11-05", "amount": 55000, "paid_by": "Health Insurance", "notes": "Hip surgery"},
      {"provider_name": "Home Health Care", "service_date": "2024-11-20", "amount": 8500, "paid_by": "Health Insurance", "notes": "Post-op care"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 62000},
    "third_party": {"policy_limit": 1000000, "initial_offer": 75000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Premises inspection", "amount": 1800},
      {"description": "Safety expert", "amount": 2500}
    ]
  }
}', FALSE, 3),

-- Case 17: Multi-vehicle accident
(17, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Regional Trauma Center", "service_date": "2024-11-05", "amount": 98000, "paid_by": "Health Insurance", "notes": "ICU stay"},
      {"provider_name": "Surgical Associates", "service_date": "2024-11-10", "amount": 65000, "paid_by": "Health Insurance", "notes": "Multiple surgeries"},
      {"provider_name": "Rehab Hospital", "service_date": "2024-12-01", "amount": 38000, "paid_by": "Health Insurance", "notes": "Inpatient rehab"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 195000},
    "third_party": {"policy_limit": 500000, "initial_offer": 225000, "counter_offer": 380000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Multi-vehicle reconstruction", "amount": 5000},
      {"description": "Economic damages expert", "amount": 4500}
    ]
  }
}', FALSE, 2),

-- Case 18: Defective appliance - SETTLED
(18, 'Final Settlement', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Burn Unit", "service_date": "2023-12-08", "amount": 185000, "paid_by": "Health Insurance", "notes": "Severe burns"},
      {"provider_name": "Plastic Surgery Institute", "service_date": "2024-01-20", "amount": 95000, "paid_by": "Health Insurance", "notes": "Skin grafts"},
      {"provider_name": "Pain Management Center", "service_date": "2024-03-01", "amount": 22000, "paid_by": "Third Party", "notes": "Chronic pain treatment"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 280000},
    "third_party": {"total_recovery": 425000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Product defect analysis", "amount": 12000},
      {"description": "Fire investigation", "amount": 8000},
      {"description": "Engineering expert", "amount": 7000}
    ]
  },
  "settlement": {"amount": 425000, "date": "2024-09-30"}
}', TRUE, 3),

-- Case 19: Bicycle vs vehicle
(19, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Emergency Department", "service_date": "2024-01-22", "amount": 12000, "paid_by": "Health Insurance", "notes": "ER treatment"},
      {"provider_name": "Orthopedic Trauma", "service_date": "2024-01-24", "amount": 48000, "paid_by": "Health Insurance", "notes": "Leg surgery"},
      {"provider_name": "Outpatient Rehab", "service_date": "2024-02-15", "amount": 15000, "paid_by": "Health Insurance", "notes": "Physical therapy"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 72000},
    "third_party": {"policy_limit": 100000, "initial_offer": 85000, "counter_offer": 95000}
  },
  "attorney_fees": {
    "contingency_rate": 33.33,
    "expenses": [
      {"description": "Bicycle expert witness", "amount": 2200},
      {"description": "Accident scene photos", "amount": 800}
    ]
  }
}', FALSE, 2),

-- Case 20: Prescription error
(20, 'Auto-save', 1, '{
  "medical_bills": {
    "providers": [
      {"provider_name": "Community Hospital", "service_date": "2024-03-17", "amount": 28000, "paid_by": "Health Insurance", "notes": "Drug reaction treatment"},
      {"provider_name": "Nephrology Center", "service_date": "2024-03-25", "amount": 45000, "paid_by": "Health Insurance", "notes": "Kidney damage treatment"},
      {"provider_name": "Dialysis Center", "service_date": "2024-04-01", "amount": 65000, "paid_by": "Health Insurance", "notes": "Ongoing dialysis"}
    ]
  },
  "insurance": {
    "health_insurance": {"total_paid": 135000},
    "third_party": {"policy_limit": 1000000, "initial_offer": 175000}
  },
  "attorney_fees": {
    "contingency_rate": 40,
    "expenses": [
      {"description": "Pharmacy expert", "amount": 5000},
      {"description": "Medical records review", "amount": 2000},
      {"description": "Nephrology expert", "amount": 6000}
    ]
  }
}', FALSE, 3);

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
