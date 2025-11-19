<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();
requirePermission('manage_users'); // Only admins can access

$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Control - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        .user-card {
            cursor: pointer;
            transition: all 0.2s ease;
            border-left: 4px solid transparent;
        }
        .user-card:hover {
            background-color: var(--primary-light);
            border-left-color: var(--primary-color);
        }
        .user-card.active {
            background-color: var(--warning-color);
            border-left-color: var(--primary-color);
        }
        .role-badge {
            font-size: 0.75rem;
            padding: 0.25rem 0.5rem;
            border-radius: 12px;
        }
        .permission-section {
            background-color: #fff;
            border-radius: 8px;
            padding: 1.5rem;
        }
        .tab-checkbox {
            transform: scale(1.2);
            margin-right: 0.5rem;
        }
    </style>
</head>
<body class="has-dark-sidebar">
    <!-- Dark Sidebar -->
    <aside class="dark-sidebar">
        <!-- Logo Section -->
        <div class="sidebar-logo">
            <div class="sidebar-logo-image">BL</div>
            <h3>Bridge Law & Associates
                <small>PLLC</small>
            </h3>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
            <!-- Case Overview Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Case Overview</span>
                </div>
                <div class="submenu">
                    <a href="dashboard.php">Cases</a>
                </div>
            </div>

            <!-- Parties & Contacts Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Parties & Contacts</span>
                </div>
                <div class="submenu">
                    <a href="client-info.php">Client Information</a>
                    <a href="carriers.php">Insurance Company</a>
                    <a href="providers.php">Provider Information</a>
                </div>
            </div>

            <!-- Medical & Billing Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Medical & Billing</span>
                </div>
                <div class="submenu">
                    <a href="medical-records-report.php">Medical & Billing Status</a>
                </div>
            </div>

            <!-- Admin Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Admin</span>
                </div>
                <div class="submenu">
                    <a href="reports.php">Reports</a>
                    <a href="analytics.php">Analytics</a>
                    <a href="admin.php">User Manager</a>
                    <a href="admin-control.php" class="active">Admin Control</a>
                </div>
            </div>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <a href="#" id="sidebarLogoutBtn">Sign Out</a>
            <p class="sidebar-copyright">Copyright © 2025 All rights reserved</p>
        </div>
    </aside>

    <div class="app-container">

        <!-- Main Content -->
        <div class="main-content">
            <!-- Header -->
            <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">
                                Admin Control
                                <span class="badge bg-warning text-dark ms-2" style="font-size: 1.4rem;">ADMIN ONLY</span>
                            </h1>
                            <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Manage tab access permissions for Manager and Staff users</p>
                        </div>
                        <div class="zoom-controls">
                            <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Content Area -->
            <div class="content-area">
                <!-- Alert Container -->
                <div id="alertContainer"></div>

                <div class="row">
                    <!-- Left Column: Filter and User List -->
                    <div class="col-md-4">
                        <div class="card mb-3">
                            <div class="card-body">
                                <h6 class="mb-3" style="font-weight: 600;">Filter by Role</h6>
                                <div class="btn-group w-100" role="group">
                                    <button type="button" class="btn btn-warning active" id="filterAll">All</button>
                                    <button type="button" class="btn btn-outline-warning" id="filterManager">Manager</button>
                                    <button type="button" class="btn btn-outline-warning" id="filterStaff">Staff</button>
                                </div>
                            </div>
                        </div>

                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0" style="font-weight: 600;">Select User <span id="userCount">(0)</span></h6>
                            </div>
                            <div class="card-body p-0" id="userListContainer" style="max-height: 500px; overflow-y: auto;">
                                <div class="text-center p-4 text-muted">
                                    <div class="spinner-border spinner-border-sm" role="status"></div>
                                    <p class="mt-2 mb-0">Loading users...</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Permission Settings -->
                    <div class="col-md-8">
                        <div id="permissionPanel" class="card" style="display: none;">
                            <div class="card-body p-4" style="background-color: var(--warning-color);">
                                <div class="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h5 class="mb-1" id="selectedUserName" style="font-weight: 700;">-</h5>
                                        <p class="mb-0 text-muted" id="selectedUserEmail">-</p>
                                    </div>
                                    <span class="badge role-badge" id="selectedUserRole">-</span>
                                </div>
                            </div>

                            <div class="card-body p-4">
                                <div class="permission-section mb-4">
                                    <h6 class="mb-3" style="font-weight: 600;">Basic Tabs</h6>
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-status-report" data-tab="status-report">
                                                <label class="form-check-label" for="tab-status-report">Status Report</label>
                                            </div>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-insurance" data-tab="insurance">
                                                <label class="form-check-label" for="tab-insurance">Insurance</label>
                                            </div>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-expenses" data-tab="expenses">
                                                <label class="form-check-label" for="tab-expenses">Case Expenses</label>
                                            </div>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-medical-bills" data-tab="medical-bills">
                                                <label class="form-check-label" for="tab-medical-bills">Medical Bills</label>
                                            </div>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-negotiation" data-tab="negotiation">
                                                <label class="form-check-label" for="tab-negotiation">Negotiation</label>
                                            </div>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <div class="form-check">
                                                <input class="form-check-input tab-checkbox" type="checkbox" id="tab-settlement-summary" data-tab="settlement-summary">
                                                <label class="form-check-label" for="tab-settlement-summary">Settlement Summary</label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button class="btn btn-warning w-100 py-2" id="savePermissionsBtn" style="font-weight: 600;">
                                    Save Permissions
                                </button>

                                <div class="mt-4 p-3" style="background-color: #f0f9ff; border-radius: 8px;">
                                    <h6 class="mb-2" style="font-size: 0.875rem; font-weight: 600;">Current Permissions Preview</h6>
                                    <p class="mb-0 text-muted" id="permissionPreview" style="font-size: 0.875rem;">No tabs selected</p>
                                    <p class="mb-0 mt-2" style="font-size: 0.75rem; color: #64748b;">
                                        <strong>Note:</strong> Status Report and Calculator tabs are always visible for all users. Admin Control allows you to grant individual tab permissions to each user.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div id="noUserSelected" class="card">
                            <div class="card-body text-center py-5 text-muted">
                                <svg width="64" height="64" fill="currentColor" viewBox="0 0 16 16" style="opacity: 0.3;">
                                    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                                    <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/>
                                </svg>
                                <p class="mt-3 mb-0">Select a user to manage their tab permissions</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/data-manager.js"></script>
    <script src="../js/admin-control.js"></script>
    <script>
        // Zoom functionality
        document.addEventListener('DOMContentLoaded', function() {
            const zoomButtons = document.querySelectorAll('.zoom-btn');
            const mainContent = document.querySelector('.main-content');

            // Load saved zoom level
            const savedZoom = localStorage.getItem('adminZoomLevel') || '100';
            applyZoom(savedZoom);

            zoomButtons.forEach(btn => {
                btn.addEventListener('click', function() {
                    const zoomLevel = this.getAttribute('data-zoom');
                    applyZoom(zoomLevel);
                    localStorage.setItem('adminZoomLevel', zoomLevel);
                });
            });

            function applyZoom(level) {
                // Remove all zoom classes
                mainContent.classList.remove('zoom-100', 'zoom-75', 'zoom-50');
                // Add selected zoom class
                mainContent.classList.add('zoom-' + level);

                // Update button states
                zoomButtons.forEach(btn => {
                    if (btn.getAttribute('data-zoom') === level) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        });

        // Toggle submenu function
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }
    </script>
</body>
</html>
