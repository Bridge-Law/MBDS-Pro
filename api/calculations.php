<?php
/**
 * Calculations API
 * MBDS Calculator System
 */

require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

requireLogin();

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Calculate settlement
if ($action === 'calculate' && $method === 'POST') {
    $data = getJsonBody();

    // Extract data
    $medicalBills = $data['medical_bills'] ?? [];
    $insurance = $data['insurance'] ?? [];
    $attorneyFees = $data['attorney_fees'] ?? [];
    $expenses = $data['expenses'] ?? [];

    // Calculate total medical bills and individual balances
    $totalMedicalBills = 0;
    $totalCharges = 0;
    $totalPip1 = 0;
    $totalPip2 = 0;
    $totalHealth1 = 0;
    $totalHealth2 = 0;
    $totalDiscount = 0;
    $totalOfficePaid = 0;
    $totalClientPaid = 0;
    $totalBalance = 0;
    $providersWithBalance = [];

    if (isset($medicalBills['providers']) && is_array($medicalBills['providers'])) {
        foreach ($medicalBills['providers'] as $provider) {
            $charges = (float)($provider['charges'] ?? 0);
            $pip1 = (float)($provider['pip_1'] ?? 0);
            $pip2 = (float)($provider['pip_2'] ?? 0);
            $health1 = (float)($provider['health_1'] ?? 0);
            $health2 = (float)($provider['health_2'] ?? 0);
            $discount = (float)($provider['discount'] ?? 0);
            $officePaid = (float)($provider['office_paid'] ?? 0);
            $clientPaid = (float)($provider['client_paid'] ?? 0);

            // Calculate balance for this provider
            $balance = $charges - $pip1 - $pip2 - $health1 - $health2 - $discount - $officePaid - $clientPaid;

            $totalCharges += $charges;
            $totalPip1 += $pip1;
            $totalPip2 += $pip2;
            $totalHealth1 += $health1;
            $totalHealth2 += $health2;
            $totalDiscount += $discount;
            $totalOfficePaid += $officePaid;
            $totalClientPaid += $clientPaid;
            $totalBalance += $balance;

            // Store provider with calculated balance
            $providersWithBalance[] = array_merge($provider, ['balance' => $balance]);
        }
    }

    $totalMedicalBills = $totalBalance;

    // Calculate total recovery
    $thirdPartyRecovery = (float)($insurance['third_party']['total_recovery'] ?? 0);
    $umUimRecovery = (float)($insurance['um_uim']['recovery_amount'] ?? 0);
    $totalRecovery = $thirdPartyRecovery + $umUimRecovery;

    // Calculate liens
    $pipReimbursement = (float)($insurance['pip']['reimbursement_amount'] ?? 0);
    $healthInsuranceLien = (float)($insurance['health_insurance']['final_lien_amount'] ?? 0);
    $totalLiens = $pipReimbursement + $healthInsuranceLien;

    // Calculate MR Cost (Medical Records Cost)
    $numberOfPages = (int)($expenses['number_of_pages'] ?? 0);
    $mrCost = 0;
    if ($numberOfPages > 0) {
        // Base fee: $28
        $mrCost = 28;

        // First 30 pages @ $1.24/page
        if ($numberOfPages <= 30) {
            $mrCost += $numberOfPages * 1.24;
        } else {
            // First 30 pages @ $1.24 + Additional pages @ $0.94
            $mrCost += (30 * 1.24) + (($numberOfPages - 30) * 0.94);
        }
    }

    // Calculate total expenses
    $numberOfClients = (int)($expenses['number_of_clients'] ?? 1);
    if ($numberOfClients < 1) $numberOfClients = 1;

    $totalCosts = 0;
    $totalLitigation = 0;
    $totalOtherExpenses = 0;

    if (isset($expenses['costs']) && is_array($expenses['costs'])) {
        foreach ($expenses['costs'] as $cost) {
            $totalCosts += (float)($cost['billed_amount'] ?? 0);
        }
    }

    if (isset($expenses['litigation']) && is_array($expenses['litigation'])) {
        foreach ($expenses['litigation'] as $litigation) {
            $totalLitigation += (float)($litigation['billed_amount'] ?? 0);
        }
    }

    if (isset($expenses['other_expenses']) && is_array($expenses['other_expenses'])) {
        foreach ($expenses['other_expenses'] as $other) {
            $totalOtherExpenses += (float)($other['billed_amount'] ?? 0);
        }
    }

    // Divide costs and litigation by number of clients
    $costsPerClient = $totalCosts / $numberOfClients;
    $litigationPerClient = $totalLitigation / $numberOfClients;
    $totalCostAmount = $costsPerClient + $litigationPerClient;

    // Total expenses (for backward compatibility)
    $totalExpenses = $totalCosts + $totalLitigation + $totalOtherExpenses;
    $reimbursableExpenses = $totalCostAmount; // Per-client reimbursable amount

    // Get contingency percentage
    $contingencyPercentage = (float)($attorneyFees['fee_structure']['contingency_percentage'] ?? 33.33);

    // Calculate attorney fees using both methods
    $mahlerFee = calculateMahlerFee($totalRecovery, $contingencyPercentage);
    $hammFee = calculateHammFee($totalRecovery, $totalMedicalBills, $contingencyPercentage);

    // Calculate client net for both methods
    $mahlerClientNet = $totalRecovery - $mahlerFee - $reimbursableExpenses - $totalLiens - $totalMedicalBills;
    $hammClientNet = $totalRecovery - $hammFee - $reimbursableExpenses - $totalLiens - $totalMedicalBills;

    // Medical bills breakdown by payer
    $medicalBillsByPayer = [
        'Third Party' => 0,
        'PIP' => 0,
        'UM/UIM' => 0,
        'Health Insurance' => 0,
        'Client' => 0,
        'Unpaid' => 0
    ];

    if (isset($medicalBills['providers']) && is_array($medicalBills['providers'])) {
        foreach ($medicalBills['providers'] as $provider) {
            $paidBy = $provider['paid_by'] ?? 'Unpaid';
            $amount = (float)($provider['amount'] ?? 0);
            if (isset($medicalBillsByPayer[$paidBy])) {
                $medicalBillsByPayer[$paidBy] += $amount;
            }
        }
    }

    $result = [
        'medical_bills' => [
            'total' => $totalMedicalBills,
            'total_charges' => $totalCharges,
            'total_pip_1' => $totalPip1,
            'total_pip_2' => $totalPip2,
            'total_health_1' => $totalHealth1,
            'total_health_2' => $totalHealth2,
            'total_discount' => $totalDiscount,
            'total_office_paid' => $totalOfficePaid,
            'total_client_paid' => $totalClientPaid,
            'total_balance' => $totalBalance,
            'providers' => $providersWithBalance,
            'by_payer' => $medicalBillsByPayer
        ],
        'recovery' => [
            'third_party' => $thirdPartyRecovery,
            'um_uim' => $umUimRecovery,
            'total' => $totalRecovery
        ],
        'liens' => [
            'pip_reimbursement' => $pipReimbursement,
            'health_insurance_lien' => $healthInsuranceLien,
            'total' => $totalLiens
        ],
        'expenses' => [
            'total' => $totalExpenses,
            'reimbursable' => $reimbursableExpenses,
            'costs_per_client' => $costsPerClient,
            'litigation_per_client' => $litigationPerClient,
            'other_expenses' => $totalOtherExpenses,
            'total_cost_amount' => $totalCostAmount,
            'mr_cost' => $mrCost,
            'number_of_clients' => $numberOfClients
        ],
        'attorney_fees' => [
            'contingency_percentage' => $contingencyPercentage,
            'mahler' => [
                'fee' => $mahlerFee,
                'client_net' => $mahlerClientNet,
                'description' => 'Attorney fee calculated on total gross recovery'
            ],
            'hamm' => [
                'fee' => $hammFee,
                'client_net' => $hammClientNet,
                'description' => 'Attorney fee calculated on recovery minus medical bills'
            ]
        ],
        'recommended_method' => $mahlerClientNet >= $hammClientNet ? 'mahler' : 'hamm',
        'disbursement' => [
            'gross_recovery' => $totalRecovery,
            'medical_bills' => $totalMedicalBills,
            'liens' => $totalLiens,
            'expenses' => $reimbursableExpenses
        ]
    ];

    successResponse($result);
}

// Validate calculation data
else if ($action === 'validate' && $method === 'POST') {
    $data = getJsonBody();

    $errors = [];
    $warnings = [];

    // Validate medical bills
    if (!isset($data['medical_bills']['providers']) || empty($data['medical_bills']['providers'])) {
        $warnings[] = 'No medical bills have been entered';
    }

    // Validate insurance
    $totalRecovery = (float)($data['insurance']['third_party']['total_recovery'] ?? 0) +
                     (float)($data['insurance']['um_uim']['recovery_amount'] ?? 0);

    if ($totalRecovery <= 0) {
        $errors[] = 'Total recovery amount must be greater than zero';
    }

    // Validate attorney fees
    if (!isset($data['attorney_fees']['fee_structure']['contingency_percentage'])) {
        $errors[] = 'Contingency fee percentage is required';
    }

    $result = [
        'valid' => empty($errors),
        'errors' => $errors,
        'warnings' => $warnings
    ];

    successResponse($result);
}

// Return a summary (smaller payload) of calculations
else if ($action === 'summary' && $method === 'POST') {
    $data = getJsonBody();

    // Reuse calculation logic but return a concise summary
    $medicalBills = $data['medical_bills'] ?? [];
    $insurance = $data['insurance'] ?? [];
    $attorneyFees = $data['attorney_fees'] ?? [];

    $totalMedicalBills = 0;
    if (isset($medicalBills['providers']) && is_array($medicalBills['providers'])) {
        foreach ($medicalBills['providers'] as $provider) {
            $totalMedicalBills += (float)($provider['amount'] ?? 0);
        }
    }

    $thirdPartyRecovery = (float)($insurance['third_party']['total_recovery'] ?? 0);
    $umUimRecovery = (float)($insurance['um_uim']['recovery_amount'] ?? 0);
    $totalRecovery = $thirdPartyRecovery + $umUimRecovery;

    $pipReimbursement = (float)($insurance['pip']['reimbursement_amount'] ?? 0);
    $healthInsuranceLien = (float)($insurance['health_insurance']['final_lien_amount'] ?? 0);
    $totalLiens = $pipReimbursement + $healthInsuranceLien;

    $totalExpenses = 0;
    $reimbursableExpenses = 0;
    if (isset($attorneyFees['expenses']) && is_array($attorneyFees['expenses'])) {
        foreach ($attorneyFees['expenses'] as $expense) {
            $amount = (float)($expense['amount'] ?? 0);
            $totalExpenses += $amount;
            if (!empty($expense['reimbursable'])) {
                $reimbursableExpenses += $amount;
            }
        }
    }

    $contingencyPercentage = (float)($attorneyFees['fee_structure']['contingency_percentage'] ?? 33.33);

    $mahlerFee = calculateMahlerFee($totalRecovery, $contingencyPercentage);
    $hammFee = calculateHammFee($totalRecovery, $totalMedicalBills, $contingencyPercentage);

    $mahlerClientNet = $totalRecovery - $mahlerFee - $reimbursableExpenses - $totalLiens - $totalMedicalBills;
    $hammClientNet = $totalRecovery - $hammFee - $reimbursableExpenses - $totalLiens - $totalMedicalBills;

    $summary = [
        'total_recovery' => $totalRecovery,
        'total_medical_bills' => $totalMedicalBills,
        'total_liens' => $totalLiens,
        'total_expenses' => $totalExpenses,
        'reimbursable_expenses' => $reimbursableExpenses,
        'attorney_fee' => [
            'mahler' => $mahlerFee,
            'hamm' => $hammFee,
            'contingency_percentage' => $contingencyPercentage
        ],
        'client_net' => [
            'mahler' => $mahlerClientNet,
            'hamm' => $hammClientNet
        ],
        'recommended' => $mahlerClientNet >= $hammClientNet ? 'mahler' : 'hamm'
    ];

    successResponse($summary);
}

else {
    errorResponse('Invalid action or method', 400);
}
