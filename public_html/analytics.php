<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

header_remove('Content-Type');
requireLogin();

$currentUser = getCurrentUser();
$role = getCurrentUserRole();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Analytics - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/forms.css?v=<?php echo time(); ?>" rel="stylesheet">
    <style>
        .stat-card {
            border-left: 4px solid;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .stat-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .stat-card.total { border-left-color: #f59e0b; }
        .stat-card.gross { border-left-color: #3b82f6; }
        .stat-card.fees { border-left-color: #10b981; }
        .stat-card.net { border-left-color: #8b5cf6; }

        .stat-icon {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
        }

        .performance-bar {
            background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
            height: 44px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding: 0 1rem;
            color: white;
            font-weight: 600;
            font-size: 0.95rem;
            transition: all 0.2s ease;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .performance-bar:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }

        .staff-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem;
            border-bottom: 1px solid var(--border-color);
        }

        .staff-item:last-child {
            border-bottom: none;
        }

        .staff-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: var(--text-primary);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            margin-right: 1rem;
        }

        .case-item {
            padding: 0.75rem 1rem;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .case-item:last-child {
            border-bottom: none;
        }

        .case-number {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #f3f4f6;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            color: #6b7280;
            margin-right: 1rem;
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

            <?php if ($role === 'admin'): ?>
            <!-- Admin Section -->
            <div class="nav-section open">
                <div class="nav-section-toggle" onclick="toggleDashboardSubmenu(this)">
                    <span>Admin</span>
                </div>
                <div class="submenu">
                    <a href="reports.php">Reports</a>
                    <a href="analytics.php" class="active">Analytics</a>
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

    <div class="app-container">

        <!-- Main Content -->
        <div class="main-content">
            <!-- Header -->
            <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Analytics</h1>
                            <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">View case statistics and performance metrics</p>
                        </div>
                        <div class="d-flex align-items-center gap-3">
                            <div class="zoom-controls">
                                <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                            </div>
                            <button class="btn btn-dark btn-sm">
                                🔵 Show Filters
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Content Area -->
            <div class="content-area">
                <!-- Stats Cards -->
                <div class="row g-3 mb-4">
                    <div class="col-md-3">
                        <div class="card stat-card total">
                            <div class="card-body">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div class="stat-icon" style="background: #fef3c7; color: #f59e0b;">
                                        📁
                                    </div>
                                    <div class="text-end">
                                        <div class="text-muted small">TOTAL</div>
                                    </div>
                                </div>
                                <h3 class="mb-1" id="totalCases" style="font-weight: 700;">0</h3>
                                <div class="text-muted small">Total Cases</div>
                                <div class="text-muted small mt-1">This Month: <span id="thisMonth">0</span></div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card stat-card gross">
                            <div class="card-body">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div class="stat-icon" style="background: #dbeafe; color: #3b82f6;">
                                        💰
                                    </div>
                                    <div class="text-end">
                                        <div class="text-muted small">GROSS</div>
                                    </div>
                                </div>
                                <h3 class="mb-1" id="totalSettlement" style="font-weight: 700;">$0.00</h3>
                                <div class="text-muted small">Total Settlement</div>
                                <div class="text-muted small mt-1">Avg: <span id="avgSettlement">$0.00</span></div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card stat-card fees">
                            <div class="card-body">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div class="stat-icon" style="background: #d1fae5; color: #10b981;">
                                        ⚖️
                                    </div>
                                    <div class="text-end">
                                        <div class="text-muted small">FEES</div>
                                    </div>
                                </div>
                                <h3 class="mb-1" id="totalFees" style="font-weight: 700;">$0.00</h3>
                                <div class="text-muted small">Attorney Fees</div>
                                <div class="text-muted small mt-1">Revenue Generated</div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card stat-card net">
                            <div class="card-body">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div class="stat-icon" style="background: #ede9fe; color: #8b5cf6;">
                                        🎯
                                    </div>
                                    <div class="text-end">
                                        <div class="text-muted small">NET</div>
                                    </div>
                                </div>
                                <h3 class="mb-1" id="netToClient" style="font-weight: 700;">$0.00</h3>
                                <div class="text-muted small">Net to Clients</div>
                                <div class="text-muted small mt-1">Client Payout</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Monthly Performance -->
                <div class="card mb-4">
                    <div class="card-header bg-white">
                        <h5 class="mb-0" style="font-weight: 600;">Monthly Performance</h5>
                    </div>
                    <div class="card-body" id="monthlyPerformance">
                        <div class="text-center p-4 text-muted">
                            <div class="spinner-border spinner-border-sm" role="status"></div>
                            <p class="mt-2 mb-0">Loading data...</p>
                        </div>
                    </div>
                </div>

                <!-- Staff Performance and Top Cases -->
                <div class="row g-4">
                    <div class="col-md-6">
                        <div class="card">
                            <div class="card-header bg-white">
                                <h5 class="mb-0" style="font-weight: 600;">Staff Performance</h5>
                            </div>
                            <div class="card-body p-0" id="staffPerformance">
                                <div class="text-center p-4 text-muted">
                                    <div class="spinner-border spinner-border-sm" role="status"></div>
                                    <p class="mt-2 mb-0">Loading data...</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6">
                        <div class="card">
                            <div class="card-header bg-white d-flex justify-content-between align-items-center">
                                <h5 class="mb-0" style="font-weight: 600;">Top Cases by Value</h5>
                                <div class="btn-group btn-group-sm" role="group">
                                    <button type="button" class="btn btn-dark active" id="viewList">List</button>
                                    <button type="button" class="btn btn-outline-secondary" id="viewTable">Table</button>
                                </div>
                            </div>
                            <div class="card-body p-0" id="topCases">
                                <div class="text-center p-4 text-muted">
                                    <div class="spinner-border spinner-border-sm" role="status"></div>
                                    <p class="mt-2 mb-0">Loading data...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/data-manager.js"></script>
    <script src="../js/analytics.js"></script>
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
