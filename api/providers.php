<?php
/**
 * Medical Providers API
 * Handles fetching and managing medical provider information
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/session.php';
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : 'list';

try {
    switch ($action) {
        case 'list':
            $type = isset($_GET['type']) ? trim($_GET['type']) : null;

            if ($type) {
                $sql = "SELECT id, provider_name, provider_type, phone, phone_ext, fax, fax_ext, email, website, address, city, state, zip, npi_number, tax_id
                        FROM medical_providers WHERE is_active = TRUE AND provider_type = ? ORDER BY provider_name ASC";
                $providers = dbQuery($sql, [$type]);
            } else {
                $sql = "SELECT id, provider_name, provider_type, phone, phone_ext, fax, fax_ext, email, website, address, city, state, zip, npi_number, tax_id
                        FROM medical_providers WHERE is_active = TRUE ORDER BY provider_name ASC";
                $providers = dbQuery($sql);
            }

            successResponse(is_array($providers) ? $providers : []);
            break;

        case 'get':
            $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
            if ($id <= 0) {
                errorResponse('Invalid provider ID', 400);
            }

            $sql = "SELECT id, provider_name, provider_type, phone, phone_ext, fax, fax_ext, email, website, address, city, state, zip, npi_number, tax_id, notes
                    FROM medical_providers WHERE id = ? AND is_active = TRUE";
            $provider = dbQueryOne($sql, [$id]);

            if (!$provider) {
                errorResponse('Provider not found', 404);
            }

            successResponse($provider);
            break;

        case 'search':
            $search = isset($_GET['q']) ? trim($_GET['q']) : '';
            if (strlen($search) < 2) {
                successResponse(['data' => []]);
            } else {
                $searchTerm = '%' . $search . '%';
                $sql = "SELECT id, provider_name, provider_type, phone, address, city, state
                        FROM medical_providers
                        WHERE is_active = TRUE AND provider_name LIKE ?
                        ORDER BY provider_name ASC LIMIT 20";
                $providers = dbQuery($sql, [$searchTerm]);
                successResponse(['data' => $providers]);
            }
            break;

        case 'create':
            requireLogin();
            requirePermission('manage_users');

            if ($method !== 'POST') {
                errorResponse('Invalid request method', 405);
            }

            $data = getJsonBody();
            $required = ['provider_name', 'provider_type'];
            $errors = validateRequired($data, $required);
            if (!empty($errors)) {
                errorResponse('Validation failed', 400, $errors);
            }

            // Max length checks
            $lenErrors = validateMaxLength($data, [
                'provider_name' => 255,
                'provider_type' => 50,
                'phone' => 50,
                'phone_ext' => 20,
                'fax' => 50,
                'fax_ext' => 20,
                'email' => 255,
                'website' => 255,
                'address' => 500,
                'city' => 100,
                'state' => 50,
                'zip' => 20,
                'npi_number' => 50,
                'tax_id' => 50
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "INSERT INTO medical_providers (provider_name, provider_type, phone, phone_ext, fax, fax_ext, email, website, address, city, state, zip, npi_number, tax_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $params = [
                $data['provider_name'], $data['provider_type'], $data['phone'] ?? null, $data['phone_ext'] ?? null,
                $data['fax'] ?? null, $data['fax_ext'] ?? null, $data['email'] ?? null, $data['website'] ?? null,
                $data['address'] ?? null, $data['city'] ?? null, $data['state'] ?? null, $data['zip'] ?? null,
                $data['npi_number'] ?? null, $data['tax_id'] ?? null
            ];

            if (dbExecute($sql, $params)) {
                $newId = dbLastInsertId();
                successResponse(['data' => ['id' => $newId]], 'Provider created');
            } else {
                errorResponse('Failed to create provider', 500);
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
                errorResponse('Invalid provider ID', 400);
            }

            $lenErrors = validateMaxLength($data, [
                'provider_name' => 255,
                'provider_type' => 50,
                'phone' => 50,
                'phone_ext' => 20,
                'fax' => 50,
                'fax_ext' => 20,
                'email' => 255,
                'website' => 255,
                'address' => 500,
                'city' => 100,
                'state' => 50,
                'zip' => 20,
                'npi_number' => 50,
                'tax_id' => 50
            ]);
            if (!empty($lenErrors)) {
                errorResponse('Validation failed', 400, $lenErrors);
            }

            $sql = "UPDATE medical_providers SET provider_name = ?, provider_type = ?, phone = ?, phone_ext = ?, fax = ?, fax_ext = ?, email = ?, website = ?, address = ?, city = ?, state = ?, zip = ?, npi_number = ?, tax_id = ? WHERE id = ?";

            $params = [
                $data['provider_name'] ?? null, $data['provider_type'] ?? null, $data['phone'] ?? null, $data['phone_ext'] ?? null,
                $data['fax'] ?? null, $data['fax_ext'] ?? null, $data['email'] ?? null, $data['website'] ?? null,
                $data['address'] ?? null, $data['city'] ?? null, $data['state'] ?? null, $data['zip'] ?? null,
                $data['npi_number'] ?? null, $data['tax_id'] ?? null, $id
            ];

            if (dbExecute($sql, $params)) {
                successResponse([], 'Provider updated');
            } else {
                errorResponse('Failed to update provider', 500);
            }
            break;

        case 'check':
            // Check if provider exists by name
            $name = isset($_GET['name']) ? trim($_GET['name']) : '';
            $type = isset($_GET['type']) ? trim($_GET['type']) : 'medical';

            if (empty($name)) {
                successResponse(['exists' => false]);
                break;
            }

            $sql = "SELECT id FROM medical_providers WHERE provider_name = ? AND provider_type = ? AND is_active = TRUE LIMIT 1";
            $provider = dbQueryOne($sql, [$name, $type]);

            successResponse(['exists' => !empty($provider), 'id' => $provider['id'] ?? null]);
            break;

        case 'save':
            // Save provider (create or update based on name)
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

            // Check if provider already exists
            $sql = "SELECT id FROM medical_providers WHERE provider_name = ? AND provider_type = ? AND is_active = TRUE LIMIT 1";
            $existing = dbQueryOne($sql, [$data['name'], $data['type']]);

            if ($existing) {
                // Update existing provider
                $sql = "UPDATE medical_providers SET phone = ?, fax = ?, email = ?, address = ? WHERE id = ?";
                $params = [
                    $data['phone'] ?? null,
                    $data['fax'] ?? null,
                    $data['email'] ?? null,
                    $data['address'] ?? null,
                    $existing['id']
                ];

                if (dbExecute($sql, $params)) {
                    successResponse(['id' => $existing['id']], 'Provider updated successfully');
                } else {
                    errorResponse('Failed to update provider', 500);
                }
            } else {
                // Create new provider
                $sql = "INSERT INTO medical_providers (provider_name, provider_type, phone, fax, email, address)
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
                    successResponse(['id' => $newId], 'Provider saved successfully');
                } else {
                    errorResponse('Failed to save provider', 500);
                }
            }
            break;

        default:
            errorResponse('Invalid action', 400);
    }

} catch (Exception $e) {
    error_log('Providers API error: ' . $e->getMessage());
    errorResponse('Server error', 500);
}
?>
