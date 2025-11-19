-- Test Data for MBDS Calculator
-- Creates 12 complex test cases with detailed insurance, medical bills, expenses, and negotiations

USE mbds_calculator;

-- Insert 12 test cases
INSERT INTO cases (case_number, client_name, client_email, client_phone, incident_date, case_type, status, assigned_to, created_by, notes) VALUES
('CASE-2025-005', 'Daniel Kim', 'daniel.kim@example.com', '555-0105', '2022-02-01', 'Personal Injury', 'open', 2, 1, 'Multi-vehicle accident with significant injuries'),
('CASE-2025-006', 'Sarah Martinez', 'sarah.m@example.com', '555-0106', '2023-03-15', 'Medical Malpractice', 'in_progress', 3, 1, 'Surgical error leading to complications'),
('CASE-2025-007', 'Michael Chen', 'michael.c@example.com', '555-0107', '2023-07-22', 'Slip and Fall', 'in_progress', 2, 1, 'Commercial property negligence'),
('CASE-2025-008', 'Emily Rodriguez', 'emily.r@example.com', '555-0108', '2024-01-10', 'Personal Injury', 'settled', 2, 1, 'Pedestrian accident with multiple fractures'),
('CASE-2025-009', 'David Thompson', 'david.t@example.com', '555-0109', '2024-02-28', 'Workers Compensation', 'in_progress', 3, 1, 'Workplace injury with ongoing treatment'),
('CASE-2025-010', 'Jennifer Lee', 'jennifer.l@example.com', '555-0110', '2024-04-05', 'Product Liability', 'open', 2, 1, 'Defective product causing injuries'),
('CASE-2025-011', 'Christopher Wang', 'chris.w@example.com', '555-0111', '2024-05-18', 'Personal Injury', 'in_progress', 3, 1, 'Bicycle vs. car collision'),
('CASE-2025-012', 'Amanda Foster', 'amanda.f@example.com', '555-0112', '2024-06-30', 'Medical Malpractice', 'open', 2, 1, 'Misdiagnosis leading to delayed treatment'),
('CASE-2025-013', 'Robert Jackson', 'robert.j2@example.com', '555-0113', '2024-08-12', 'Slip and Fall', 'in_progress', 3, 1, 'Restaurant accident with back injury'),
('CASE-2025-014', 'Lisa Anderson', 'lisa.a@example.com', '555-0114', '2024-09-20', 'Personal Injury', 'settled', 2, 1, 'T-bone collision at intersection'),
('CASE-2025-015', 'Kevin Nguyen', 'kevin.n@example.com', '555-0115', '2024-10-15', 'Workers Compensation', 'open', 3, 1, 'Repetitive stress injury'),
('CASE-2025-016', 'Michelle Garcia', 'michelle.g@example.com', '555-0116', '2024-11-01', 'Personal Injury', 'in_progress', 2, 1, 'Dog bite incident with severe injuries');

-- Insert complex draft data for each case

-- Case 5: Daniel Kim - Multi-vehicle accident
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(5, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "State Farm",
        "policy_number": "SF-2024-789456",
        "coverage_type": "Liability",
        "policy_limits": 250000,
        "contact": "Claims Dept: 800-555-0001"
      },
      {
        "name": "Geico",
        "policy_number": "GC-2024-123789",
        "coverage_type": "Uninsured Motorist",
        "policy_limits": 100000,
        "contact": "Claims Dept: 800-555-0002"
      },
      {
        "name": "Blue Cross Blue Shield",
        "policy_number": "BCBS-789456123",
        "coverage_type": "Health Insurance",
        "policy_limits": 500000,
        "contact": "Member Services: 800-555-0003"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "City General Hospital - ER",
        "service_date": "2022-02-01",
        "amount": 28500,
        "paid_by": "Health Insurance",
        "notes": "Emergency room treatment, X-rays, CT scan"
      },
      {
        "provider_name": "City General Hospital - Surgery",
        "service_date": "2022-02-02",
        "amount": 65000,
        "paid_by": "Health Insurance",
        "notes": "Orthopedic surgery for leg fracture"
      },
      {
        "provider_name": "Dr. Smith - Orthopedic Surgery",
        "service_date": "2022-02-02",
        "amount": 15000,
        "paid_by": "Health Insurance",
        "notes": "Surgeon fees"
      },
      {
        "provider_name": "Metro Physical Therapy",
        "service_date": "2022-03-15",
        "amount": 8500,
        "paid_by": "Health Insurance",
        "notes": "12 sessions of physical therapy"
      },
      {
        "provider_name": "Advanced Imaging Center",
        "service_date": "2022-04-20",
        "amount": 3200,
        "paid_by": "Health Insurance",
        "notes": "Follow-up MRI"
      },
      {
        "provider_name": "City Pharmacy",
        "service_date": "2022-02-05",
        "amount": 1850,
        "paid_by": "Client",
        "notes": "Pain medications and antibiotics"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2022-02-15",
        "description": "Police report copies",
        "amount": 50,
        "category": "Court Costs"
      },
      {
        "date": "2022-03-01",
        "description": "Medical records from City General",
        "amount": 125,
        "category": "Medical Records"
      },
      {
        "date": "2022-04-10",
        "description": "Accident reconstruction expert",
        "amount": 5000,
        "category": "Expert Fees"
      },
      {
        "date": "2022-05-20",
        "description": "Biomechanical engineer consultation",
        "amount": 3500,
        "category": "Expert Fees"
      },
      {
        "date": "2022-06-15",
        "description": "Deposition court reporter",
        "amount": 850,
        "category": "Court Costs"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2022-08-15",
        "party": "State Farm",
        "offer_amount": 75000,
        "demand_amount": 250000,
        "notes": "Initial demand sent"
      },
      {
        "date": "2022-09-20",
        "party": "State Farm",
        "offer_amount": 125000,
        "demand_amount": 200000,
        "notes": "Counter offer after depositions"
      },
      {
        "date": "2022-10-30",
        "party": "State Farm",
        "offer_amount": 165000,
        "demand_amount": 180000,
        "notes": "Settlement negotiations ongoing"
      }
    ]
  }
}', FALSE, 2);

-- Case 6: Sarah Martinez - Medical Malpractice
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(6, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Medical Protective",
        "policy_number": "MP-DOC-456789",
        "coverage_type": "Medical Malpractice",
        "policy_limits": 1000000,
        "contact": "Claims: 800-555-1001"
      },
      {
        "name": "Aetna",
        "policy_number": "AET-2024-987654",
        "coverage_type": "Health Insurance",
        "policy_limits": 1000000,
        "contact": "Member Services: 800-555-1002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "St. Mary\\'s Hospital - Initial Surgery",
        "service_date": "2023-03-15",
        "amount": 85000,
        "paid_by": "Health Insurance",
        "notes": "Original surgical procedure"
      },
      {
        "provider_name": "St. Mary\\'s Hospital - Corrective Surgery",
        "service_date": "2023-04-20",
        "amount": 95000,
        "paid_by": "Health Insurance",
        "notes": "Corrective surgery due to complications"
      },
      {
        "provider_name": "Dr. Johnson - Surgical Fees",
        "service_date": "2023-04-20",
        "amount": 25000,
        "paid_by": "Health Insurance",
        "notes": "Surgeon fees for corrective procedure"
      },
      {
        "provider_name": "Home Health Services",
        "service_date": "2023-05-01",
        "amount": 12000,
        "paid_by": "Health Insurance",
        "notes": "30 days of home health care"
      },
      {
        "provider_name": "Dr. Williams - Pain Management",
        "service_date": "2023-06-15",
        "amount": 8500,
        "paid_by": "Health Insurance",
        "notes": "Pain management consultations and procedures"
      },
      {
        "provider_name": "Regional Physical Therapy",
        "service_date": "2023-07-01",
        "amount": 15000,
        "paid_by": "Health Insurance",
        "notes": "Extended physical therapy - 25 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2023-04-01",
        "description": "Medical records from St. Mary\\'s",
        "amount": 250,
        "category": "Medical Records"
      },
      {
        "date": "2023-05-15",
        "description": "Medical expert - Dr. Anderson",
        "amount": 15000,
        "category": "Expert Fees"
      },
      {
        "date": "2023-06-20",
        "description": "Medical expert - Dr. Thompson",
        "amount": 12000,
        "category": "Expert Fees"
      },
      {
        "date": "2023-08-10",
        "description": "Life care planner",
        "amount": 8500,
        "category": "Expert Fees"
      },
      {
        "date": "2023-09-15",
        "description": "Deposition transcripts (3 depositions)",
        "amount": 2100,
        "category": "Court Costs"
      },
      {
        "date": "2023-10-01",
        "description": "Filing fees",
        "amount": 450,
        "category": "Court Costs"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2023-11-01",
        "party": "Medical Protective",
        "offer_amount": 150000,
        "demand_amount": 750000,
        "notes": "Initial demand - ongoing medical treatment"
      },
      {
        "date": "2024-01-15",
        "party": "Medical Protective",
        "offer_amount": 300000,
        "demand_amount": 650000,
        "notes": "After all depositions completed"
      }
    ]
  }
}', FALSE, 3);

-- Case 7: Michael Chen - Slip and Fall
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(7, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Liberty Mutual",
        "policy_number": "LM-COM-789123",
        "coverage_type": "Commercial General Liability",
        "policy_limits": 500000,
        "contact": "Commercial Claims: 800-555-2001"
      },
      {
        "name": "United Healthcare",
        "policy_number": "UHC-2024-456123",
        "coverage_type": "Health Insurance",
        "policy_limits": 750000,
        "contact": "Claims: 800-555-2002"
      },
      {
        "name": "Cigna",
        "policy_number": "CIG-2024-789456",
        "coverage_type": "Disability Insurance",
        "policy_limits": 100000,
        "contact": "Disability Claims: 800-555-2003"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Northside Medical Center - ER",
        "service_date": "2023-07-22",
        "amount": 15000,
        "paid_by": "Health Insurance",
        "notes": "Emergency treatment for back injury"
      },
      {
        "provider_name": "Advanced Spine Center",
        "service_date": "2023-08-01",
        "amount": 3500,
        "paid_by": "Health Insurance",
        "notes": "Initial consultation and diagnostic tests"
      },
      {
        "provider_name": "MRI Imaging Associates",
        "service_date": "2023-08-10",
        "amount": 4200,
        "paid_by": "Health Insurance",
        "notes": "Lumbar spine MRI"
      },
      {
        "provider_name": "Dr. Davis - Pain Management",
        "service_date": "2023-09-01",
        "amount": 6500,
        "paid_by": "Health Insurance",
        "notes": "Epidural injections - 3 sessions"
      },
      {
        "provider_name": "Back in Motion Physical Therapy",
        "service_date": "2023-10-01",
        "amount": 9800,
        "paid_by": "Health Insurance",
        "notes": "18 sessions of physical therapy"
      },
      {
        "provider_name": "Northside Pharmacy",
        "service_date": "2023-07-25",
        "amount": 850,
        "paid_by": "Client",
        "notes": "Pain medications"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2023-08-15",
        "description": "Incident report from property management",
        "amount": 75,
        "category": "Investigation"
      },
      {
        "date": "2023-09-01",
        "description": "Videographer for site inspection",
        "amount": 1200,
        "category": "Investigation"
      },
      {
        "date": "2023-10-15",
        "description": "Engineering expert - premises liability",
        "amount": 7500,
        "category": "Expert Fees"
      },
      {
        "date": "2023-11-20",
        "description": "Medical records copying",
        "amount": 175,
        "category": "Medical Records"
      },
      {
        "date": "2024-01-10",
        "description": "Vocational expert",
        "amount": 4000,
        "category": "Expert Fees"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-02-15",
        "party": "Liberty Mutual",
        "offer_amount": 35000,
        "demand_amount": 150000,
        "notes": "Initial settlement demand"
      },
      {
        "date": "2024-04-01",
        "party": "Liberty Mutual",
        "offer_amount": 65000,
        "demand_amount": 125000,
        "notes": "After site inspection and expert reports"
      },
      {
        "date": "2024-06-15",
        "party": "Liberty Mutual",
        "offer_amount": 95000,
        "demand_amount": 110000,
        "notes": "Mediation scheduled"
      }
    ]
  }
}', FALSE, 2);

-- Case 8: Emily Rodriguez - Pedestrian accident (SETTLED)
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(8, 'Final Settlement', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Allstate",
        "policy_number": "ALL-2024-321654",
        "coverage_type": "Auto Liability",
        "policy_limits": 500000,
        "contact": "Claims: 800-555-3001"
      },
      {
        "name": "Kaiser Permanente",
        "policy_number": "KP-2024-654321",
        "coverage_type": "Health Insurance",
        "policy_limits": 1000000,
        "contact": "Member Services: 800-555-3002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Trauma Center - Emergency",
        "service_date": "2024-01-10",
        "amount": 45000,
        "paid_by": "Health Insurance",
        "notes": "Level 1 trauma center - multiple injuries"
      },
      {
        "provider_name": "Trauma Center - Surgery",
        "service_date": "2024-01-11",
        "amount": 78000,
        "paid_by": "Health Insurance",
        "notes": "Orthopedic surgery for multiple fractures"
      },
      {
        "provider_name": "Dr. Martinez - Orthopedic Surgeon",
        "service_date": "2024-01-11",
        "amount": 18000,
        "paid_by": "Health Insurance",
        "notes": "Surgeon professional fees"
      },
      {
        "provider_name": "Trauma Center - ICU",
        "service_date": "2024-01-12",
        "amount": 32000,
        "paid_by": "Health Insurance",
        "notes": "5 days intensive care"
      },
      {
        "provider_name": "Recovery Physical Therapy",
        "service_date": "2024-03-01",
        "amount": 14500,
        "paid_by": "Health Insurance",
        "notes": "22 sessions intensive therapy"
      },
      {
        "provider_name": "Dr. Lee - Pain Management",
        "service_date": "2024-04-15",
        "amount": 5800,
        "paid_by": "Health Insurance",
        "notes": "Pain management consultations"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-01-25",
        "description": "Police accident report",
        "amount": 50,
        "category": "Investigation"
      },
      {
        "date": "2024-02-15",
        "description": "Accident reconstruction expert",
        "amount": 8500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-03-20",
        "description": "Medical expert - orthopedist",
        "amount": 6000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-04-10",
        "description": "Life care planner",
        "amount": 7500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-05-05",
        "description": "Deposition transcripts",
        "amount": 1200,
        "category": "Court Costs"
      },
      {
        "date": "2024-06-01",
        "description": "Medical records compilation",
        "amount": 300,
        "category": "Medical Records"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-05-01",
        "party": "Allstate",
        "offer_amount": 150000,
        "demand_amount": 450000,
        "notes": "Initial demand with medical treatment ongoing"
      },
      {
        "date": "2024-06-15",
        "party": "Allstate",
        "offer_amount": 250000,
        "demand_amount": 400000,
        "notes": "After medical treatment completed"
      },
      {
        "date": "2024-07-20",
        "party": "Allstate",
        "offer_amount": 325000,
        "demand_amount": 350000,
        "notes": "Mediation conducted"
      },
      {
        "date": "2024-08-10",
        "party": "Allstate",
        "offer_amount": 340000,
        "demand_amount": 340000,
        "notes": "SETTLEMENT REACHED - Case settled for $340,000"
      }
    ]
  },
  "settlement": {
    "amount": 340000,
    "date": "2024-08-10",
    "payment_received": true,
    "payment_date": "2024-09-15"
  }
}', TRUE, 2);

-- Continue with remaining 8 cases...
-- Case 9: David Thompson - Workers Compensation
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(9, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "State Workers Comp Fund",
        "policy_number": "WC-EMP-789456",
        "coverage_type": "Workers Compensation",
        "policy_limits": 500000,
        "contact": "Claims: 800-555-4001"
      },
      {
        "name": "Blue Shield",
        "policy_number": "BS-2024-147258",
        "coverage_type": "Health Insurance",
        "policy_limits": 500000,
        "contact": "Member Services: 800-555-4002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Occupational Health Center",
        "service_date": "2024-02-28",
        "amount": 2500,
        "paid_by": "Workers Comp",
        "notes": "Initial injury evaluation"
      },
      {
        "provider_name": "Regional Orthopedic Center",
        "service_date": "2024-03-05",
        "amount": 5800,
        "paid_by": "Workers Comp",
        "notes": "Diagnostic imaging and consultation"
      },
      {
        "provider_name": "WorkMed Physical Therapy",
        "service_date": "2024-03-20",
        "amount": 8500,
        "paid_by": "Workers Comp",
        "notes": "15 sessions work conditioning program"
      },
      {
        "provider_name": "Dr. Brown - Orthopedic",
        "service_date": "2024-05-15",
        "amount": 12000,
        "paid_by": "Workers Comp",
        "notes": "Shoulder surgery"
      },
      {
        "provider_name": "Post-Op Therapy Center",
        "service_date": "2024-06-20",
        "amount": 9500,
        "paid_by": "Workers Comp",
        "notes": "Post-surgical rehabilitation - 18 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-03-15",
        "description": "Employer incident report",
        "amount": 0,
        "category": "Investigation"
      },
      {
        "date": "2024-04-20",
        "description": "Vocational rehabilitation consultant",
        "amount": 5000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-06-10",
        "description": "Independent medical examination",
        "amount": 2500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-08-05",
        "description": "Medical records from all providers",
        "amount": 200,
        "category": "Medical Records"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-07-15",
        "party": "State Workers Comp Fund",
        "offer_amount": 45000,
        "demand_amount": 125000,
        "notes": "Permanent partial disability claim"
      },
      {
        "date": "2024-09-20",
        "party": "State Workers Comp Fund",
        "offer_amount": 75000,
        "demand_amount": 100000,
        "notes": "After IME and vocational assessment"
      }
    ]
  }
}', FALSE, 3);

-- Case 10: Jennifer Lee - Product Liability
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(10, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Zurich Insurance",
        "policy_number": "ZUR-PROD-456123",
        "coverage_type": "Product Liability",
        "policy_limits": 2000000,
        "contact": "Product Claims: 800-555-5001"
      },
      {
        "name": "Anthem Blue Cross",
        "policy_number": "ANT-2024-789123",
        "coverage_type": "Health Insurance",
        "policy_limits": 1000000,
        "contact": "Claims: 800-555-5002"
      },
      {
        "name": "Travelers",
        "policy_number": "TRV-UMB-321456",
        "coverage_type": "Umbrella Policy",
        "policy_limits": 1000000,
        "contact": "Excess Claims: 800-555-5003"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Burn Center - Emergency",
        "service_date": "2024-04-05",
        "amount": 35000,
        "paid_by": "Health Insurance",
        "notes": "Emergency treatment for thermal burns"
      },
      {
        "provider_name": "Burn Center - Inpatient",
        "service_date": "2024-04-06",
        "amount": 85000,
        "paid_by": "Health Insurance",
        "notes": "10 days specialized burn unit care"
      },
      {
        "provider_name": "Plastic Surgery Associates",
        "service_date": "2024-05-20",
        "amount": 45000,
        "paid_by": "Health Insurance",
        "notes": "Skin grafts and reconstructive surgery"
      },
      {
        "provider_name": "Wound Care Specialists",
        "service_date": "2024-06-15",
        "amount": 12000,
        "paid_by": "Health Insurance",
        "notes": "Ongoing wound care - 20 visits"
      },
      {
        "provider_name": "Dr. Taylor - Plastic Surgeon",
        "service_date": "2024-08-10",
        "amount": 28000,
        "paid_by": "Health Insurance",
        "notes": "Second reconstructive procedure"
      },
      {
        "provider_name": "Physical Rehabilitation Center",
        "service_date": "2024-09-01",
        "amount": 8500,
        "paid_by": "Health Insurance",
        "notes": "Scar tissue management and PT"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-04-20",
        "description": "Product testing and analysis",
        "amount": 15000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-05-15",
        "description": "Engineering expert - product defect",
        "amount": 12000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-06-30",
        "description": "Medical expert - burn specialist",
        "amount": 8500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-07-20",
        "description": "Manufacturing records subpoena",
        "amount": 500,
        "category": "Court Costs"
      },
      {
        "date": "2024-08-15",
        "description": "Psychological expert for scarring",
        "amount": 5000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-09-10",
        "description": "Deposition transcripts (5 deps)",
        "amount": 3500,
        "category": "Court Costs"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-08-01",
        "party": "Zurich Insurance",
        "offer_amount": 200000,
        "demand_amount": 850000,
        "notes": "Initial demand - ongoing treatment"
      },
      {
        "date": "2024-10-15",
        "party": "Zurich Insurance",
        "offer_amount": 400000,
        "demand_amount": 750000,
        "notes": "After product testing completed"
      }
    ]
  }
}', FALSE, 2);

-- Case 11: Christopher Wang - Bicycle collision
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(11, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Progressive",
        "policy_number": "PRO-2024-654789",
        "coverage_type": "Auto Liability",
        "policy_limits": 300000,
        "contact": "Claims: 800-555-6001"
      },
      {
        "name": "Humana",
        "policy_number": "HUM-2024-987321",
        "coverage_type": "Health Insurance",
        "policy_limits": 500000,
        "contact": "Member Services: 800-555-6002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "County Hospital ER",
        "service_date": "2024-05-18",
        "amount": 18000,
        "paid_by": "Health Insurance",
        "notes": "Emergency treatment - head injury and fractures"
      },
      {
        "provider_name": "Neurology Associates",
        "service_date": "2024-05-20",
        "amount": 4500,
        "paid_by": "Health Insurance",
        "notes": "Neurological evaluation for concussion"
      },
      {
        "provider_name": "County Hospital - Surgery",
        "service_date": "2024-05-21",
        "amount": 42000,
        "paid_by": "Health Insurance",
        "notes": "Surgery for compound fractures"
      },
      {
        "provider_name": "Dr. Harris - Orthopedic",
        "service_date": "2024-05-21",
        "amount": 12000,
        "paid_by": "Health Insurance",
        "notes": "Surgical fees"
      },
      {
        "provider_name": "Neuro-PT Specialists",
        "service_date": "2024-07-01",
        "amount": 11000,
        "paid_by": "Health Insurance",
        "notes": "Cognitive and physical therapy - 20 sessions"
      },
      {
        "provider_name": "Sports Medicine Clinic",
        "service_date": "2024-09-15",
        "amount": 6500,
        "paid_by": "Health Insurance",
        "notes": "Return to activity program"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-06-01",
        "description": "Police traffic report",
        "amount": 50,
        "category": "Investigation"
      },
      {
        "date": "2024-07-15",
        "description": "Bicycle forensics expert",
        "amount": 4500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-08-20",
        "description": "Accident reconstruction",
        "amount": 6000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-09-30",
        "description": "Neuropsychological testing",
        "amount": 3500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-10-15",
        "description": "Medical records",
        "amount": 150,
        "category": "Medical Records"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-09-15",
        "party": "Progressive",
        "offer_amount": 75000,
        "demand_amount": 275000,
        "notes": "Initial demand submitted"
      },
      {
        "date": "2024-11-01",
        "party": "Progressive",
        "offer_amount": 135000,
        "demand_amount": 225000,
        "notes": "After all medical treatment completed"
      }
    ]
  }
}', FALSE, 3);

-- Case 12: Amanda Foster - Medical Malpractice (Misdiagnosis)
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(12, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "The Doctors Company",
        "policy_number": "TDC-MED-159753",
        "coverage_type": "Medical Malpractice",
        "policy_limits": 3000000,
        "contact": "Claims: 800-555-7001"
      },
      {
        "name": "Medicare",
        "policy_number": "MED-123456789A",
        "coverage_type": "Health Insurance",
        "policy_limits": 0,
        "contact": "Medicare: 800-555-7002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "University Hospital - Cancer Center",
        "service_date": "2024-06-30",
        "amount": 125000,
        "paid_by": "Medicare",
        "notes": "Delayed cancer treatment - Stage 3"
      },
      {
        "provider_name": "Oncology Associates",
        "service_date": "2024-07-15",
        "amount": 95000,
        "paid_by": "Medicare",
        "notes": "Chemotherapy - 12 cycles"
      },
      {
        "provider_name": "Radiation Oncology Center",
        "service_date": "2024-09-01",
        "amount": 78000,
        "paid_by": "Medicare",
        "notes": "Radiation therapy - 30 sessions"
      },
      {
        "provider_name": "Dr. Wilson - Oncological Surgeon",
        "service_date": "2024-10-15",
        "amount": 45000,
        "paid_by": "Medicare",
        "notes": "Surgical intervention"
      },
      {
        "provider_name": "Cancer Support Services",
        "service_date": "2024-08-01",
        "amount": 8500,
        "paid_by": "Client",
        "notes": "Psychological counseling and support"
      },
      {
        "provider_name": "Home Infusion Services",
        "service_date": "2024-09-15",
        "amount": 12000,
        "paid_by": "Medicare",
        "notes": "Home chemotherapy administration"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-07-20",
        "description": "Medical records from original provider",
        "amount": 500,
        "category": "Medical Records"
      },
      {
        "date": "2024-08-15",
        "description": "Oncology expert - Dr. Anderson",
        "amount": 18000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-09-10",
        "description": "Pathology expert review",
        "amount": 12000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-10-01",
        "description": "Life expectancy expert",
        "amount": 15000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-10-20",
        "description": "Economic damages expert",
        "amount": 10000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-05",
        "description": "Deposition transcripts (4 deps)",
        "amount": 2800,
        "category": "Court Costs"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-10-01",
        "party": "The Doctors Company",
        "offer_amount": 250000,
        "demand_amount": 1500000,
        "notes": "Initial demand - ongoing treatment"
      }
    ]
  }
}', FALSE, 2);

-- Case 13: Robert Jackson - Restaurant slip and fall
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(13, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Hartford Insurance",
        "policy_number": "HTF-COM-753159",
        "coverage_type": "Commercial General Liability",
        "policy_limits": 1000000,
        "contact": "Claims: 800-555-8001"
      },
      {
        "name": "Cigna",
        "policy_number": "CIG-2024-456789",
        "coverage_type": "Health Insurance",
        "policy_limits": 500000,
        "contact": "Member Services: 800-555-8002"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Community Hospital ER",
        "service_date": "2024-08-12",
        "amount": 12000,
        "paid_by": "Health Insurance",
        "notes": "Emergency treatment for back injury"
      },
      {
        "provider_name": "Spine Institute",
        "service_date": "2024-08-20",
        "amount": 6500,
        "paid_by": "Health Insurance",
        "notes": "Comprehensive spine evaluation"
      },
      {
        "provider_name": "Advanced Diagnostics",
        "service_date": "2024-08-25",
        "amount": 3800,
        "paid_by": "Health Insurance",
        "notes": "MRI of lumbar spine"
      },
      {
        "provider_name": "Pain Relief Center",
        "service_date": "2024-09-10",
        "amount": 7500,
        "paid_by": "Health Insurance",
        "notes": "Pain management injections - 3 series"
      },
      {
        "provider_name": "Core Strength PT",
        "service_date": "2024-10-01",
        "amount": 8500,
        "paid_by": "Health Insurance",
        "notes": "Physical therapy - 16 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-08-20",
        "description": "Incident report from restaurant",
        "amount": 0,
        "category": "Investigation"
      },
      {
        "date": "2024-09-15",
        "description": "Site inspection and photography",
        "amount": 800,
        "category": "Investigation"
      },
      {
        "date": "2024-10-10",
        "description": "Premises liability expert",
        "amount": 6500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-01",
        "description": "Medical records",
        "amount": 125,
        "category": "Medical Records"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-10-20",
        "party": "Hartford Insurance",
        "offer_amount": 25000,
        "demand_amount": 125000,
        "notes": "Initial demand"
      },
      {
        "date": "2024-11-10",
        "party": "Hartford Insurance",
        "offer_amount": 55000,
        "demand_amount": 100000,
        "notes": "After expert reports submitted"
      }
    ]
  }
}', FALSE, 3);

-- Case 14: Lisa Anderson - T-bone collision (SETTLED)
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(14, 'Final Settlement', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Farmers Insurance",
        "policy_number": "FAR-2024-852963",
        "coverage_type": "Auto Liability",
        "policy_limits": 250000,
        "contact": "Claims: 800-555-9001"
      },
      {
        "name": "Aetna",
        "policy_number": "AET-2024-753951",
        "coverage_type": "Health Insurance",
        "policy_limits": 1000000,
        "contact": "Member Services: 800-555-9002"
      },
      {
        "name": "State Farm - UM/UIM",
        "policy_number": "SF-UM-456123",
        "coverage_type": "Underinsured Motorist",
        "policy_limits": 100000,
        "contact": "UM Claims: 800-555-9003"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Memorial Hospital - Trauma",
        "service_date": "2024-09-20",
        "amount": 38000,
        "paid_by": "Health Insurance",
        "notes": "Trauma center treatment"
      },
      {
        "provider_name": "Memorial Hospital - Surgery",
        "service_date": "2024-09-21",
        "amount": 55000,
        "paid_by": "Health Insurance",
        "notes": "Emergency surgery for internal injuries"
      },
      {
        "provider_name": "Dr. Robinson - Trauma Surgeon",
        "service_date": "2024-09-21",
        "amount": 16000,
        "paid_by": "Health Insurance",
        "notes": "Surgical fees"
      },
      {
        "provider_name": "Rehabilitation Hospital",
        "service_date": "2024-10-05",
        "amount": 28000,
        "paid_by": "Health Insurance",
        "notes": "14 days inpatient rehabilitation"
      },
      {
        "provider_name": "Outpatient PT Center",
        "service_date": "2024-10-25",
        "amount": 9500,
        "paid_by": "Health Insurance",
        "notes": "Continuing physical therapy - 18 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-09-25",
        "description": "Police accident report",
        "amount": 50,
        "category": "Investigation"
      },
      {
        "date": "2024-10-15",
        "description": "Accident reconstruction expert",
        "amount": 7500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-01",
        "description": "Medical expert review",
        "amount": 5000,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-15",
        "description": "Medical records compilation",
        "amount": 250,
        "category": "Medical Records"
      },
      {
        "date": "2024-11-20",
        "description": "Mediation fees",
        "amount": 1500,
        "category": "Court Costs"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-11-01",
        "party": "Farmers Insurance",
        "offer_amount": 100000,
        "demand_amount": 300000,
        "notes": "Initial demand"
      },
      {
        "date": "2024-11-15",
        "party": "Farmers Insurance",
        "offer_amount": 175000,
        "demand_amount": 275000,
        "notes": "After medical treatment completed"
      },
      {
        "date": "2024-11-20",
        "party": "Farmers Insurance + State Farm UM",
        "offer_amount": 250000,
        "demand_amount": 250000,
        "notes": "SETTLEMENT - $250k from Farmers policy limits"
      }
    ]
  },
  "settlement": {
    "amount": 250000,
    "date": "2024-11-20",
    "payment_received": false,
    "expected_payment_date": "2024-12-20"
  }
}', TRUE, 2);

-- Case 15: Kevin Nguyen - Repetitive stress injury
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(15, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "Liberty Mutual Workers Comp",
        "policy_number": "LM-WC-951753",
        "coverage_type": "Workers Compensation",
        "policy_limits": 1000000,
        "contact": "WC Claims: 800-555-1101"
      },
      {
        "name": "Kaiser Permanente",
        "policy_number": "KP-2024-159357",
        "coverage_type": "Health Insurance",
        "policy_limits": 500000,
        "contact": "Member Services: 800-555-1102"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Occupational Medicine Clinic",
        "service_date": "2024-10-15",
        "amount": 1500,
        "paid_by": "Workers Comp",
        "notes": "Initial evaluation for carpal tunnel"
      },
      {
        "provider_name": "Hand & Wrist Center",
        "service_date": "2024-10-22",
        "amount": 3200,
        "paid_by": "Workers Comp",
        "notes": "Nerve conduction studies"
      },
      {
        "provider_name": "Dr. Chang - Hand Surgeon",
        "service_date": "2024-11-05",
        "amount": 8500,
        "paid_by": "Workers Comp",
        "notes": "Bilateral carpal tunnel release surgery"
      },
      {
        "provider_name": "Hand Therapy Specialists",
        "service_date": "2024-11-20",
        "amount": 4500,
        "paid_by": "Workers Comp",
        "notes": "Post-surgical hand therapy - 10 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-10-20",
        "description": "Employer records request",
        "amount": 0,
        "category": "Investigation"
      },
      {
        "date": "2024-11-10",
        "description": "Ergonomic assessment",
        "amount": 2500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-25",
        "description": "Medical records",
        "amount": 75,
        "category": "Medical Records"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-11-15",
        "party": "Liberty Mutual Workers Comp",
        "offer_amount": 15000,
        "demand_amount": 55000,
        "notes": "Initial settlement demand for permanent disability"
      }
    ]
  }
}', FALSE, 3);

-- Case 16: Michelle Garcia - Dog bite
INSERT INTO drafts (case_id, draft_name, version, data, is_final, created_by) VALUES
(16, 'Auto-save', 1, '{
  "insurance": {
    "carriers": [
      {
        "name": "USAA Homeowners",
        "policy_number": "USAA-HOME-753159",
        "coverage_type": "Homeowners Liability",
        "policy_limits": 300000,
        "contact": "Claims: 800-555-1201"
      },
      {
        "name": "United Healthcare",
        "policy_number": "UHC-2024-951357",
        "coverage_type": "Health Insurance",
        "policy_limits": 1000000,
        "contact": "Member Services: 800-555-1202"
      }
    ]
  },
  "medical_bills": {
    "providers": [
      {
        "provider_name": "Emergency Clinic - Initial Treatment",
        "service_date": "2024-11-01",
        "amount": 8500,
        "paid_by": "Health Insurance",
        "notes": "Emergency wound care and rabies prophylaxis"
      },
      {
        "provider_name": "Plastic Surgery Center",
        "service_date": "2024-11-03",
        "amount": 25000,
        "paid_by": "Health Insurance",
        "notes": "Reconstructive surgery for facial injuries"
      },
      {
        "provider_name": "Dr. Patel - Plastic Surgeon",
        "service_date": "2024-11-03",
        "amount": 12000,
        "paid_by": "Health Insurance",
        "notes": "Surgical fees"
      },
      {
        "provider_name": "Infectious Disease Specialists",
        "service_date": "2024-11-10",
        "amount": 3500,
        "paid_by": "Health Insurance",
        "notes": "Post-exposure treatment monitoring"
      },
      {
        "provider_name": "Wound Care Center",
        "service_date": "2024-11-15",
        "amount": 4200,
        "paid_by": "Health Insurance",
        "notes": "Specialized wound care - 8 visits"
      },
      {
        "provider_name": "Psychology Associates",
        "service_date": "2024-11-20",
        "amount": 2800,
        "paid_by": "Health Insurance",
        "notes": "PTSD counseling - 6 sessions"
      }
    ]
  },
  "case_expenses": {
    "expenses": [
      {
        "date": "2024-11-05",
        "description": "Animal control report",
        "amount": 25,
        "category": "Investigation"
      },
      {
        "date": "2024-11-12",
        "description": "Medical photography",
        "amount": 500,
        "category": "Investigation"
      },
      {
        "date": "2024-11-18",
        "description": "Plastic surgery expert review",
        "amount": 4500,
        "category": "Expert Fees"
      },
      {
        "date": "2024-11-25",
        "description": "Psychological expert",
        "amount": 3500,
        "category": "Expert Fees"
      }
    ]
  },
  "negotiation": {
    "history": [
      {
        "date": "2024-11-20",
        "party": "USAA Homeowners",
        "offer_amount": 50000,
        "demand_amount": 225000,
        "notes": "Initial demand - additional surgery likely needed"
      }
    ]
  }
}', FALSE, 2);

-- Add Status Report data for some cases
UPDATE cases SET status = 'settled' WHERE case_number IN ('CASE-2025-008', 'CASE-2025-014');

-- Update draft data to include status_report for Case 8 (Settled)
UPDATE drafts SET data = JSON_SET(data, '$.status_report', JSON_OBJECT(
  'currentStatus', 'settled',
  'caseOpenedDate', '2024-01-15',
  'negotiationStartDate', '2024-05-01',
  'negotiationMilestones', JSON_ARRAY(
    JSON_OBJECT('title', 'Initial Demand Sent', 'description', 'Sent comprehensive demand package', 'date', '2024-05-01'),
    JSON_OBJECT('title', 'Medical Treatment Completed', 'description', 'All medical treatment finished', 'date', '2024-06-01'),
    JSON_OBJECT('title', 'Counter Offer Received', 'description', 'Received $250k counter offer', 'date', '2024-06-15'),
    JSON_OBJECT('title', 'Mediation Scheduled', 'description', 'Mediation set for July 20', 'date', '2024-07-10'),
    JSON_OBJECT('title', 'Mediation Conducted', 'description', 'Productive mediation session', 'date', '2024-07-20'),
    JSON_OBJECT('title', 'Final Offer Received', 'description', 'Received final offer of $325k', 'date', '2024-08-01')
  ),
  'settlementReachedDate', '2024-08-10',
  'settlementFinalizedDate', '2024-08-25',
  'paymentExpectedDate', '2024-09-15',
  'paymentReceivedDate', '2024-09-15',
  'notes', 'Settlement finalized. Client satisfied with outcome. Payment received on time.'
)) WHERE case_id = 8;

-- Update draft data to include status_report for Case 14 (Recently Settled)
UPDATE drafts SET data = JSON_SET(data, '$.status_report', JSON_OBJECT(
  'currentStatus', 'settled',
  'caseOpenedDate', '2024-09-25',
  'negotiationStartDate', '2024-11-01',
  'negotiationMilestones', JSON_ARRAY(
    JSON_OBJECT('title', 'Demand Letter Sent', 'description', 'Submitted demand with medical records', 'date', '2024-11-01'),
    JSON_OBJECT('title', 'Policy Limits Discussed', 'description', 'Confirmed policy limits with carrier', 'date', '2024-11-10'),
    JSON_OBJECT('title', 'Mediation Conducted', 'description', 'Successful mediation session', 'date', '2024-11-20')
  ),
  'settlementReachedDate', '2024-11-20',
  'settlementFinalizedDate', '2024-11-22',
  'paymentExpectedDate', '2024-12-20',
  'paymentReceivedDate', NULL,
  'notes', 'Settlement reached at mediation. Awaiting payment processing.'
)) WHERE case_id = 14;

-- Update draft data to include status_report for Case 7 (In negotiation)
UPDATE drafts SET data = JSON_SET(data, '$.status_report', JSON_OBJECT(
  'currentStatus', 'negotiating',
  'caseOpenedDate', '2023-07-25',
  'negotiationStartDate', '2024-02-15',
  'negotiationMilestones', JSON_ARRAY(
    JSON_OBJECT('title', 'Initial Demand', 'description', 'Sent demand package to Liberty Mutual', 'date', '2024-02-15'),
    JSON_OBJECT('title', 'Site Inspection', 'description', 'Expert conducted site inspection', 'date', '2024-03-20'),
    JSON_OBJECT('title', 'Counter Offer', 'description', 'Received counter offer of $65k', 'date', '2024-04-01'),
    JSON_OBJECT('title', 'Expert Reports Submitted', 'description', 'Submitted engineering and medical expert reports', 'date', '2024-05-15'),
    JSON_OBJECT('title', 'Latest Offer', 'description', 'Received offer of $95k', 'date', '2024-06-15')
  ),
  'settlementReachedDate', NULL,
  'settlementFinalizedDate', NULL,
  'paymentExpectedDate', NULL,
  'paymentReceivedDate', NULL,
  'notes', 'Mediation scheduled for next month. Gap narrowing between parties.'
)) WHERE case_id = 7;
