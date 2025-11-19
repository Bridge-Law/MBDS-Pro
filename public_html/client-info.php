<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client Information - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/dashboard-modern.css?v=<?php echo time(); ?>"></link>
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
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
                    <a href="client-info.php" class="active">Client Information</a>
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

            <?php if (hasPermission('manage_users')): ?>
            <!-- Admin Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Admin</span>
                </div>
                <div class="submenu">
                    <a href="reports.php">Reports</a>
                    <a href="analytics.php">Analytics</a>
                    <a href="admin.php">User Manager</a>
                    <a href="admin-control.php">Admin Control</a>
                </div>
            </div>
            <?php endif; ?>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <a href="#" id="sidebarLogoutBtn">Sign Out</a>
            <p class="sidebar-copyright">Copyright © 2025 All rights reserved</p>
        </div>
    </aside>

    <div class="container-fluid">
        <div class="row">

            <!-- Main Content -->
            <div id="mainContent" class="main-content">
                <!-- Header -->
                <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                    <div class="col-12">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Client Information</h1>
                                <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Manage client information and contact details</p>
                            </div>
                            <div class="d-flex align-items-center gap-3">
                                <div class="zoom-controls">
                                    <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                                    <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                                    <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                                </div>
                                <button class="btn btn-warning">Add Client</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="container-fluid p-4">

                    <div class="card">
                        <div class="card-body text-center py-5">
                            <svg width="64" height="64" fill="currentColor" class="text-muted mb-3" viewBox="0 0 16 16" style="opacity: 0.3;">
                                <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                                <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/>
                            </svg>
                            <h5 class="text-muted mb-2">Client Information Page</h5>
                            <p class="text-muted mb-0">This page is under construction. Client information management features will be added soon.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>

        // Logout handlers
        document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '../includes/logout.php';
        });

        document.getElementById('sidebarLogoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '../includes/logout.php';
        });

        // Change password handler
        document.getElementById('changePasswordBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Change password functionality - to be implemented');
        });

        // Toggle submenu function
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }

        // Zoom functionality
        document.addEventListener('DOMContentLoaded', function() {
            const zoomButtons = document.querySelectorAll('.zoom-btn');
            const mainContent = document.querySelector('.main-content');

            // Load saved zoom level
            const savedZoom = localStorage.getItem('clientInfoZoomLevel') || '100';
            applyZoom(savedZoom);

            zoomButtons.forEach(btn => {
                btn.addEventListener('click', function() {
                    const zoomLevel = this.getAttribute('data-zoom');
                    applyZoom(zoomLevel);
                    localStorage.setItem('clientInfoZoomLevel', zoomLevel);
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
    </script>
</body>
</html>
