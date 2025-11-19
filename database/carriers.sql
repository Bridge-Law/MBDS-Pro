-- Insurance Carriers Table
-- Stores common insurance carrier information for auto-population

USE mbds_calculator;

CREATE TABLE IF NOT EXISTS insurance_carriers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    carrier_name VARCHAR(255) NOT NULL,
    carrier_type ENUM('auto', 'health', 'pip', 'umbrella') DEFAULT 'auto',
    phone VARCHAR(50),
    fax VARCHAR(50),
    email VARCHAR(255),
    claims_phone VARCHAR(50),
    claims_fax VARCHAR(50),
    claims_email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(50),
    zip VARCHAR(20),
    website VARCHAR(255),
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_carrier_name (carrier_name),
    INDEX idx_carrier_type (carrier_type),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample insurance carriers
INSERT INTO insurance_carriers (carrier_name, carrier_type, phone, fax, email, claims_phone, claims_email, address, city, state, zip, website, is_active) VALUES
-- Auto Insurance Carriers
('State Farm', 'auto', '800-782-8332', '800-555-0001', 'contact@statefarm.com', '800-732-5246', 'claims@statefarm.com', '1 State Farm Plaza', 'Bloomington', 'IL', '61710', 'www.statefarm.com', TRUE),
('Geico', 'auto', '800-841-3000', '800-555-0002', 'service@geico.com', '800-841-3000', 'claims@geico.com', '5260 Western Avenue', 'Chevy Chase', 'MD', '20815', 'www.geico.com', TRUE),
('Progressive', 'auto', '800-776-4737', '800-555-0003', 'customer.service@progressive.com', '800-274-4499', 'claims@progressive.com', '6300 Wilson Mills Rd', 'Mayfield Village', 'OH', '44143', 'www.progressive.com', TRUE),
('Allstate', 'auto', '877-810-2920', '800-555-0004', 'service@allstate.com', '800-726-6033', 'claims@allstate.com', '2775 Sanders Rd', 'Northbrook', 'IL', '60062', 'www.allstate.com', TRUE),
('USAA', 'auto', '800-531-8722', '800-555-0005', 'help@usaa.com', '800-531-8722', 'claims@usaa.com', '9800 Fredericksburg Rd', 'San Antonio', 'TX', '78288', 'www.usaa.com', TRUE),
('Liberty Mutual', 'auto', '800-290-7933', '800-555-0006', 'customercare@libertymutual.com', '800-290-7933', 'claims@libertymutual.com', '175 Berkeley St', 'Boston', 'MA', '02116', 'www.libertymutual.com', TRUE),
('Farmers Insurance', 'auto', '888-327-6335', '800-555-0007', 'service@farmers.com', '800-435-7764', 'claims@farmers.com', '4680 Wilshire Blvd', 'Los Angeles', 'CA', '90010', 'www.farmers.com', TRUE),
('Nationwide', 'auto', '877-669-6877', '800-555-0008', 'service@nationwide.com', '800-421-3535', 'claims@nationwide.com', '1 Nationwide Plaza', 'Columbus', 'OH', '43215', 'www.nationwide.com', TRUE),
('Travelers', 'auto', '800-252-4633', '800-555-0009', 'personalinsurance@travelers.com', '800-252-4633', 'claims@travelers.com', '485 Lexington Ave', 'New York', 'NY', '10017', 'www.travelers.com', TRUE),
('American Family', 'auto', '800-692-6326', '800-555-0010', 'service@amfam.com', '800-692-6326', 'claims@amfam.com', '6000 American Parkway', 'Madison', 'WI', '53783', 'www.amfam.com', TRUE),

-- Health Insurance Carriers
('Blue Cross Blue Shield', 'health', '800-810-2583', '800-555-0011', 'customer.service@bcbs.com', '800-810-2583', 'claims@bcbs.com', '225 N Michigan Ave', 'Chicago', 'IL', '60601', 'www.bcbs.com', TRUE),
('UnitedHealthcare', 'health', '866-414-1959', '800-555-0012', 'service@uhc.com', '866-414-1959', 'claims@uhc.com', '9900 Bren Rd East', 'Minnetonka', 'MN', '55343', 'www.uhc.com', TRUE),
('Aetna', 'health', '800-872-3862', '800-555-0013', 'member.services@aetna.com', '800-872-3862', 'claims@aetna.com', '151 Farmington Ave', 'Hartford', 'CT', '06156', 'www.aetna.com', TRUE),
('Cigna', 'health', '800-997-1654', '800-555-0014', 'customer.service@cigna.com', '800-997-1654', 'claims@cigna.com', '900 Cottage Grove Rd', 'Bloomfield', 'CT', '06002', 'www.cigna.com', TRUE),
('Humana', 'health', '800-448-6262', '800-555-0015', 'service@humana.com', '800-448-6262', 'claims@humana.com', '500 W Main St', 'Louisville', 'KY', '40202', 'www.humana.com', TRUE);
