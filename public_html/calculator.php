<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$caseId = $_GET['case_id'] ?? 0;
if (!$caseId) {
    header('Location: dashboard.php');
    exit;
}

$case = getCaseById($caseId);
if (!$case) {
    header('Location: dashboard.php');
    exit;
}

// Check permission
$userId = getCurrentUserId();
$role = getCurrentUserRole();
if ($role !== ROLE_ADMIN && $case['assigned_to'] != $userId && $case['created_by'] != $userId) {
    header('Location: dashboard.php');
    exit;
}

$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($case['case_number']); ?> - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/table-striped.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        /* Force brown borders on insurance form group containers */
        #insurance-form > div > div > div > div {
            border-top: 3px solid #21130d !important;
        }

        /* Force brown color on insurance form group titles */
        #insurance-form > div > div > div > h4 {
            color: #21130d !important;
        }
    </style>
</head>
<body class="has-dark-sidebar">
    <!-- Navigation (Hidden) -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom" style="display: none;">
        <div class="container-fluid px-4">
            <a class="navbar-brand fw-bold" href="dashboard.php">Settlement Calculator</a>
            <div class="d-flex align-items-center">
                <div class="zoom-controls me-3">
                    <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100" title="100% Zoom">100%</button>
                    <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75" title="75% Zoom">75%</button>
                    <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50" title="50% Zoom">50%</button>
                </div>
                <span class="text-muted me-3">Auto-saving...</span>
                <span class="badge bg-secondary"><?php echo htmlspecialchars($currentUser['full_name']); ?></span>
            </div>
        </div>
    </nav>

    <!-- Dark Sidebar -->
    <aside class="dark-sidebar">
        <!-- Logo Section -->
        <div class="sidebar-logo">
            <div class="sidebar-logo-image">BL</div>
            <h3>Bridge Law & Associates
                <small>PLLC</small>
            </h3>
        </div>

        <!-- Profile Section -->
        <div class="sidebar-profile">
            <h3 class="client-name"><?php echo htmlspecialchars($case['client_name']); ?></h3>
            <p class="case-number"><?php echo htmlspecialchars($case['case_number']); ?></p>
            <p class="date-of-loss">DATE OF LOSS: <?php echo $case['incident_date'] ? date('M d, Y', strtotime($case['incident_date'])) : 'Not set'; ?></p>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
            <!-- Case Overview -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleSubmenu(this)">
                    <span>Case Overview</span>
                </div>
                <div class="submenu">
                    <a href="#status-report" class="active" data-module="status-report">Status Report</a>
                </div>
            </div>

            <!-- Financial Details -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleSubmenu(this)">
                    <span>Financial Details</span>
                </div>
                <div class="submenu">
                    <a href="#insurance" data-module="insurance">Insurance</a>
                    <a href="#expenses" data-module="expenses">Case Expenses</a>
                    <a href="#medical-bills" data-module="medical-bills">Medical Bills</a>
                    <a href="medical-records.php?case_id=<?php echo $caseId; ?>">Medical Records</a>
                </div>
            </div>

            <!-- Settlement -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleSubmenu(this)">
                    <span>Settlement</span>
                </div>
                <div class="submenu">
                    <a href="#negotiation" data-module="negotiation">Negotiation</a>
                    <a href="#settlement-summary" data-module="settlement-summary">Settlement Summary</a>
                </div>
            </div>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <button class="btn-primary" id="exportBtn">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                    <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                </svg>
                Export JSON
            </button>
            <a href="dashboard.php" class="btn-secondary">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path fill-rule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
                </svg>
                Back to Dashboard
            </a>
            <p class="sidebar-copyright">Copyright © 2025 All rights reserved</p>
        </div>
    </aside>

    <div class="container-fluid">
        <div class="row">

            <!-- Main Content -->
            <div class="col-md-9 col-lg-10 main-content">
                <div class="p-4">
                    <!-- Module containers will be loaded here -->
                    <div id="status-report" class="module-container"></div>
                    <div id="insurance" class="module-container" style="display: none;"></div>
                    <div id="expenses" class="module-container" style="display: none;"></div>
                    <div id="medical-bills" class="module-container" style="display: none;"></div>
                    <div id="negotiation" class="module-container" style="display: none;"></div>
                    <div id="settlement-summary" class="module-container" style="display: none;"></div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Define caseId before loading other scripts
        const caseId = <?php echo $caseId; ?>;
    </script>
    <script src="../js/data-manager.js?v=<?php echo time(); ?>"></script>
    <script src="../js/form-generator.js?v=<?php echo time(); ?>"></script>
    <script src="../js/carrier-utils.js?v=<?php echo time(); ?>"></script>
    <script src="../js/provider-utils.js?v=<?php echo time(); ?>"></script>
    <script src="../js/status-report.js?v=<?php echo time(); ?>"></script>
    <script src="../js/settlement-report.js?v=<?php echo time(); ?>"></script>
    <script src="../js/calculator.js?v=<?php echo time(); ?>"></script>
    <script>
        // Initialize calculator (make it global for form-generator access)
        window.calculator = new SettlementCalculator(caseId);
        const calculator = window.calculator;

        document.addEventListener('DOMContentLoaded', function() {
            calculator.init();
        });

        // Submenu toggle function
        function toggleSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }

        // Navigation
        document.querySelectorAll('.dark-sidebar .sidebar-nav a[data-module]').forEach(link => {
            link.addEventListener('click', function(e) {
                const module = this.getAttribute('data-module');

                // Only handle in-page navigation if data-module exists
                if (module) {
                    e.preventDefault();

                    // Update active state
                    document.querySelectorAll('.dark-sidebar .sidebar-nav a').forEach(l => l.classList.remove('active'));
                    this.classList.add('active');

                    // Show selected module
                    document.querySelectorAll('.module-container').forEach(m => m.style.display = 'none');
                    document.getElementById(module).style.display = 'block';
                }
                // Otherwise, let the browser handle the href navigation
            });
        });

        // Export button
        document.getElementById('exportBtn').addEventListener('click', function() {
            calculator.exportData();
        });

        // Zoom Controller
        const mainContent = document.querySelector('.main-content');

        // Set initial zoom level
        mainContent.classList.add('zoom-100');

        // Load saved zoom preference from localStorage
        const savedZoom = localStorage.getItem('calculatorZoom') || '100';
        applyZoom(savedZoom);

        // Use event delegation to handle zoom buttons (including dynamically created ones)
        document.addEventListener('click', function(e) {
            if (e.target.classList.contains('zoom-btn')) {
                const zoomLevel = e.target.getAttribute('data-zoom');
                applyZoom(zoomLevel);
                localStorage.setItem('calculatorZoom', zoomLevel);
            }
        });

        function applyZoom(zoomLevel) {
            // Remove all zoom classes
            mainContent.classList.remove('zoom-100', 'zoom-75', 'zoom-50');

            // Add the selected zoom class
            mainContent.classList.add('zoom-' + zoomLevel);

            // Update button active states on ALL zoom buttons (dynamically query each time)
            document.querySelectorAll('.zoom-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-zoom') === zoomLevel) {
                    btn.classList.add('active');
                }
            });
        }
    </script>

    <!-- Save Confirmation Modal -->
    <div class="modal fade" id="saveConfirmModal" tabindex="-1" aria-labelledby="saveConfirmModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="saveConfirmModalLabel">Confirm Save</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    Are you sure you want to save the current data?
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-primary" id="confirmSaveBtn">Save</button>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
