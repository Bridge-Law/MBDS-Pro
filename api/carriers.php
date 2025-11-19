<?php
/**
 * Insurance Carriers API
 * Handles fetching and managing insurance carrier information
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/session.php';
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json');

// Use PDO helpers and session utilities
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : 'list';

try {
    switch ($action) {
        case 'list':
            $type = isset($_GET['type']) ? trim($_GET['type']) : null;

            if ($type) {
                $sql = "SELECT id, carrier_name, carrier_type, phone, phone_ext, fax, fax_ext, email, claims_phone, claims_fax, claims_email, address, city, state, zip, website
                        FROM insurance_carriers WHERE is_active = TRUE AND carrier_type = ? ORDER BY carrier_name ASC";
                $carriers = dbQuery($sql, [$type]);
            } else {
                $sql = "SELECT id, carrier_name, carrier_type, phone, phone_ext, fax, fax_ext, email, claims_phone, claims_fax, claims_email, address, city, state, zip, website
                        FROM insurance_carriers WHERE is_active = TRUE ORDER BY carrier_name ASC";
                $carriers = dbQuery($sql);
            }

            successResponse(is_array($carriers) ? $carriers : []);
            break;

        case 'get':
            $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
            if ($id <= 0) {
                errorResponse('Invalid carrier ID', 400);
            }

            $sql = "SELECT id, carrier_name, carrier_type, phone, phone_ext, fax, fax_ext, email, claims_phone, claims_fax, claims_email, address, city, state, zip, website, notes
                    FROM insurance_carriers WHERE id = ? AND is_active = TRUE";
            $carrier = dbQueryOne($sql, [$id]);

            if (!$carrier) {
                errorResponse('Carrier not found', 404);
            }

            successResponse($carrier);
            break;

        case 'search':
            $search = isset($_GET['q']) ? trim($_GET['q']) : '';
            if (strlen($search) < 2) {
                successResponse(['data' => []]);
            } else {
                $searchTerm = '%' . $search . '%';
                $sql = "SELECT id, carrier_name, carrier_type, phone, claims_phone, claims_email
                        FROM insurance_carriers
                        WHERE is_active = TRUE AND carrier_name LIKE ?
                        ORDER BY carrier_name ASC LIMIT 20";
                $carriers = dbQuery($sql, [$searchTerm]);
                successResponse(['data' => $carriers]);
            }
            break;

        case 'create':
            requireLogin();
            requirePermission('manage_users');

            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $required = ['carrier_name', 'carrier_type'];
            $errors = validateRequired($data, $required);
            if (!empty($errors)) {
                errorResponse('Validation failed', 400, $errors);
            }

            // Max length checks
            $lenErrors = validateMaxLength($data, [
                'carrier_name' => 255,
                'carrier_type' => 50,
                'phone' => 50,
                'phone_ext' => 20,
                'fax' => 50,
                'fax_ext' => 20,
                'email' => 255,
                'website' => 255,
                'address' => 500,
                'city' => 100,
                'state' => 50,
                'zip' => 20
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "INSERT INTO insurance_carriers (carrier_name, carrier_type, phone, phone_ext, fax, fax_ext, email, website, address, city, state, zip)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $params = [
                $data['carrier_name'], $data['carrier_type'], $data['phone'] ?? null, $data['phone_ext'] ?? null,
                $data['fax'] ?? null, $data['fax_ext'] ?? null, $data['email'] ?? null, $data['website'] ?? null,
                $data['address'] ?? null, $data['city'] ?? null, $data['state'] ?? null, $data['zip'] ?? null
            ];

            if (dbExecute($sql, $params)) {
                $newId = dbLastInsertId();
                successResponse(['data' => ['id' => $newId]], 'Carrier created');
            } else {
                errorResponse('Failed to create carrier', 500);
            }
            break;

        case 'update':
            requireLogin();
            requirePermission('manage_users');

            if ($method !== 'POST' && $method !== 'PUT') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $id = intval($data['id'] ?? 0);
            if ($id <= 0) {
                errorResponse('Invalid carrier ID', 400);
            }

            $lenErrors = validateMaxLength($data, [
                'carrier_name' => 255,
                'carrier_type' => 50,
                'phone' => 50,
                'phone_ext' => 20,
                'fax' => 50,
                'fax_ext' => 20,
                'email' => 255,
                'website' => 255,
                'address' => 500,
                'city' => 100,
                'state' => 50,
                'zip' => 20
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "UPDATE insurance_carriers SET carrier_name = ?, carrier_type = ?, phone = ?, phone_ext = ?, fax = ?, fax_ext = ?, email = ?, website = ?, address = ?, city = ?, state = ?, zip = ? WHERE id = ?";

            $params = [
                $data['carrier_name'] ?? null, $data['carrier_type'] ?? null, $data['phone'] ?? null, $data['phone_ext'] ?? null,
                $data['fax'] ?? null, $data['fax_ext'] ?? null, $data['email'] ?? null, $data['website'] ?? null,
                $data['address'] ?? null, $data['city'] ?? null, $data['state'] ?? null, $data['zip'] ?? null, $id
            ];

            if (dbExecute($sql, $params)) {
                successResponse([], 'Carrier updated');
            } else {
                errorResponse('Failed to update carrier', 500);
            }
            break;

        case 'check':
            // Check if carrier exists by name
            $name = isset($_GET['name']) ? trim($_GET['name']) : '';
            $type = isset($_GET['type']) ? trim($_GET['type']) : 'auto';

            if (empty($name)) {
                successResponse(['exists' => false]);
                break;
            }

            $sql = "SELECT id FROM insurance_carriers WHERE carrier_name = ? AND carrier_type = ? AND is_active = TRUE LIMIT 1";
            $carrier = dbQueryOne($sql, [$name, $type]);

            successResponse(['exists' => !empty($carrier), 'id' => $carrier['id'] ?? null]);
            break;

        case 'save':
            // Save carrier (create or update based on name)
            requireLogin();

            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $required = ['name', 'type'];
            $errors = validateRequired($data, $required);
            if (!empty($errors)) {
                errorResponse('Validation failed', 400, $errors);
            }

            // Check if carrier already exists
            $sql = "SELECT id FROM insurance_carriers WHERE carrier_name = ? AND carrier_type = ? AND is_active = TRUE LIMIT 1";
            $existing = dbQueryOne($sql, [$data['name'], $data['type']]);

            if ($existing) {
                // Update existing carrier
                $sql = "UPDATE insurance_carriers SET phone = ?, fax = ?, email = ?, address = ? WHERE id = ?";
                $params = [
                    $data['phone'] ?? null,
                    $data['fax'] ?? null,
                    $data['email'] ?? null,
                    $data['address'] ?? null,
                    $existing['id']
                ];

                if (dbExecute($sql, $params)) {
                    successResponse(['id' => $existing['id']], 'Carrier updated successfully');
                } else {
                    errorResponse('Failed to update carrier', 500);
                }
            } else {
                // Create new carrier
                $sql = "INSERT INTO insurance_carriers (carrier_name, carrier_type, phone, fax, email, address)
                        VALUES (?, ?, ?, ?, ?, ?)";

                $params = [
                    $data['name'],
                    $data['type'],
                    $data['phone'] ?? null,
                    $data['fax'] ?? null,
                    $data['email'] ?? null,
                    $data['address'] ?? null
                ];

                if (dbExecute($sql, $params)) {
                    $newId = dbLastInsertId();
                    successResponse(['id' => $newId], 'Carrier saved successfully');
                } else {
                    errorResponse('Failed to save carrier', 500);
                }
            }
            break;

        default:
            errorResponse('Invalid action', 400);
    }

} catch (Exception $e) {
    error_log('Carriers API error: ' . $e->getMessage());
    errorResponse('Server error', 500);
}
?>
