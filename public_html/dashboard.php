<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/session.php';

// Remove JSON header for HTML pages
header_remove('Content-Type');

requireLogin();

$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Settlement Calculator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="../css/custom.css?v=<?php echo time(); ?>" rel="stylesheet">
    <link href="../css/dashboard-modern.css?v=<?php echo time(); ?>" rel="stylesheet">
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
                    <a href="dashboard.php" class="active">Cases</a>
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

    <script>
        function toggleDashboardSubmenu(element) {
            const section = element.closest('.nav-section');
            section.classList.toggle('open');
        }
    </script>

    <div class="container-fluid">
        <div class="row">

            <!-- Main Content -->
            <div class="main-content">
                <!-- Header -->
                <div class="row mb-5" style="background-color: #2f1b13; padding: 24px 32px; margin-left: 0; margin-right: 0; border-radius: 8px;">
            <div class="col-12">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h1 class="mb-2" style="font-size: 2rem; font-weight: 300; letter-spacing: -0.02em; color: #ffffff;">Case Dashboard</h1>
                        <p class="mb-0" style="font-size: 0.95rem; color: #d1d5db;">Manage and track all settlement cases</p>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                        <div class="zoom-controls">
                            <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                        </div>
                        <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#newCaseModal">
                            New Case
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Statistics -->
        <div class="row mb-5" id="statsContainer" style="row-gap: 1.5rem;">
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="card-body">
                        <div class="stat-label">Total Cases</div>
                        <div class="stat-value" id="stat-total">-</div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="card-body">
                        <div class="stat-label">Open Cases</div>
                        <div class="stat-value" id="stat-open">-</div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="card-body">
                        <div class="stat-label">In Progress</div>
                        <div class="stat-value" id="stat-in-progress">-</div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <div class="card-body">
                        <div class="stat-label">Settled</div>
                        <div class="stat-value" id="stat-settled">-</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Search and Filter -->
        <div class="row mb-4" style="row-gap: 1rem;">
            <div class="col-md-6">
                <input type="text" class="form-control" id="searchInput" placeholder="Search cases..." autocomplete="off" style="font-size: 0.95rem;">
            </div>
            <div class="col-md-3">
                <select class="form-select" id="statusFilter" style="font-size: 0.95rem;">
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="settled">Settled</option>
                    <option value="closed">Closed</option>
                </select>
            </div>
            <div class="col-md-3">
                <button class="btn btn-outline-secondary w-100" id="refreshBtn" style="font-size: 0.95rem;">Refresh</button>
            </div>
        </div>

        <!-- Cases Table -->
        <div class="row">
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <div id="loadingSpinner" class="text-center py-5">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                        </div>
                        <div id="casesTableContainer" style="display: none;">
                            <div class="table-responsive" style="max-height: 70vh; overflow-y: auto;">
                                <table class="table table-hover" id="casesTable" style="font-size: 2.0rem;">
                                    <thead style="background-color: #2f1b13 !important; color: #ffffff !important;">
                                        <tr>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Case Type</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Client Name</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Case Number</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Date of Loss</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Status</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Assigned To</th>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Last Updated</th>
                                            <?php if (hasPermission('delete_case')): ?>
                                            <th style="background-color: #2f1b13 !important; color: #ffffff !important; border-color: #2f1b13 !important;">Actions</th>
                                            <?php endif; ?>
                                        </tr>
                                    </thead>
                                    <tbody id="casesTableBody">
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div id="noCasesMessage" style="display: none;" class="text-center py-5 text-muted">
                            <p class="mb-0">No cases found. Click "New Case" to create one.</p>
                        </div>
                    </div>
                </div>
                </div>
            </div>
        </div>
    </div>

    <!-- New Case Modal -->
    <div class="modal fade" id="newCaseModal" tabindex="-1">
        <div class="modal-dialog" style="max-width: 625px;">
            <div class="modal-content" style="font-size: 1.25rem;">
                <div class="modal-header" style="padding: 1.25rem 1.5rem;">
                    <h5 class="modal-title" style="font-size: 1.5rem;">Create New Case</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" style="font-size: 1.25rem;"></button>
                </div>
                <div class="modal-body" style="padding: 1.25rem 1.5rem;">
                    <form id="newCaseForm">
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Case Type *</label>
                            <select class="form-select" name="case_type" required style="font-size: 1.25rem; padding: 0.625rem 0.9375rem; height: auto;">
                                <option value="">Select type...</option>
                                <option value="Personal Injury">Personal Injury</option>
                                <option value="Medical Malpractice">Medical Malpractice</option>
                                <option value="Slip and Fall">Slip and Fall</option>
                                <option value="Product Liability">Product Liability</option>
                                <option value="Workers Compensation">Workers Compensation</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Client Name *</label>
                            <input type="text" class="form-control" name="client_name" required style="font-size: 1.25rem; padding: 0.625rem 0.9375rem; height: auto;">
                        </div>
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Client Email</label>
                            <input type="email" class="form-control" name="client_email" style="font-size: 1.25rem; padding: 0.625rem 0.9375rem; height: auto;">
                        </div>
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Client Phone</label>
                            <input type="tel" class="form-control" name="client_phone" style="font-size: 1.25rem; padding: 0.625rem 0.9375rem; height: auto;">
                        </div>
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Date of Loss *</label>
                            <input type="date" class="form-control" name="incident_date" required style="font-size: 1.25rem; padding: 0.625rem 0.9375rem; height: auto;">
                        </div>
                        <div class="mb-3">
                            <label class="form-label" style="font-size: 1.25rem; margin-bottom: 0.625rem;">Notes</label>
                            <textarea class="form-control" name="notes" rows="3" style="font-size: 1.25rem; padding: 0.625rem 0.9375rem;"></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer" style="padding: 1.25rem 1.5rem;">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" style="font-size: 1.25rem; padding: 0.625rem 1.25rem;">Cancel</button>
                    <button type="button" class="btn btn-primary" id="createCaseBtn" style="font-size: 1.25rem; padding: 0.625rem 1.25rem;">Create Case</button>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/data-manager.js"></script>
    <script>
        let allCases = [];
        const CAN_DELETE = <?php echo hasPermission('delete_case') ? 'true' : 'false'; ?>;
        const dm = new DataManager();

        // Load cases on page load
        document.addEventListener('DOMContentLoaded', function() {
            loadStats();
            loadCases();
        });

        // Load statistics
        async function loadStats() {
            try {
                const response = await fetch('../api/cases.php?action=stats');
                const result = await response.json();

                if (result.success && result.data.stats) {
                    const stats = result.data.stats;
                    document.getElementById('stat-total').textContent = stats.total;
                    document.getElementById('stat-open').textContent = stats.open;
                    document.getElementById('stat-in-progress').textContent = stats.in_progress;
                    document.getElementById('stat-settled').textContent = stats.settled;
                }
            } catch (error) {
                console.error('Error loading stats:', error);
            }
        }

        // Load cases
        async function loadCases() {
            const loadingSpinner = document.getElementById('loadingSpinner');
            const tableContainer = document.getElementById('casesTableContainer');
            const noMessage = document.getElementById('noCasesMessage');

            loadingSpinner.style.display = 'block';
            tableContainer.style.display = 'none';
            noMessage.style.display = 'none';

            try {
                const response = await fetch('../api/cases.php?action=list');
                const result = await response.json();

                if (result.success && result.data.cases) {
                    allCases = result.data.cases;
                    displayCases(allCases);
                }
            } catch (error) {
                console.error('Error loading cases:', error);
            } finally {
                loadingSpinner.style.display = 'none';
            }
        }

        // Display cases in table
        function displayCases(cases) {
            const tbody = document.getElementById('casesTableBody');
            const tableContainer = document.getElementById('casesTableContainer');
            const noMessage = document.getElementById('noCasesMessage');

            if (cases.length === 0) {
                tableContainer.style.display = 'none';
                noMessage.style.display = 'block';
                return;
            }

            tableContainer.style.display = 'block';
            noMessage.style.display = 'none';

            tbody.innerHTML = cases.map(c => `
                <tr data-case-id="${c.id}" onclick="window.location.href='calculator.php?case_id=${c.id}'" style="cursor: pointer;">
                    <td>${c.case_type}</td>
                    <td style="font-weight: 500;">${c.client_name}</td>
                    <td><strong style="font-weight: 600; color: var(--primary-color);">${c.case_number}</strong></td>
                    <td>${formatDate(c.incident_date)}</td>
                    <td><span class="badge bg-${getStatusColor(c.status)}">${formatStatus(c.status)}</span></td>
                    <td style="color: var(--text-secondary);">${c.assigned_to_name || 'Unassigned'}</td>
                    <td style="color: var(--text-secondary);">${formatDateTime(c.updated_at)}</td>
                    ${CAN_DELETE ? `<td>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="event.stopPropagation(); deleteCaseDashboard(${c.id})">Delete</button>
                    </td>` : ''}
                </tr>
            `).join('');
        }

        async function deleteCaseDashboard(caseId) {
            if (!confirm('Are you sure you want to delete this case? This cannot be undone.')) return;
            try {
                const res = await dm.deleteCase(caseId);
                if (res && res.success) {
                    loadCases();
                    loadStats();
                } else {
                    alert(res?.message || 'Failed to delete case. You may not have permission.');
                }
            } catch (e) {
                console.error(e);
                alert('Error occurred while deleting the case.');
            }
        }

        // Create new case
        document.getElementById('createCaseBtn').addEventListener('click', async function() {
            const form = document.getElementById('newCaseForm');
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('../api/cases.php?action=create', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (result.success) {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('newCaseModal'));
                    modal.hide();
                    form.reset();
                    loadCases();
                    loadStats();
                } else {
                    alert('Error: ' + result.error);
                }
            } catch (error) {
                console.error('Error creating case:', error);
                alert('Failed to create case');
            }
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', function(e) {
            filterCases();
        });

        document.getElementById('statusFilter').addEventListener('change', function() {
            filterCases();
        });

        function filterCases() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const statusFilter = document.getElementById('statusFilter').value;

            const filtered = allCases.filter(c => {
                const matchesSearch = !searchTerm ||
                    c.case_number.toLowerCase().includes(searchTerm) ||
                    c.client_name.toLowerCase().includes(searchTerm) ||
                    (c.client_email && c.client_email.toLowerCase().includes(searchTerm));

                const matchesStatus = !statusFilter || c.status === statusFilter;

                return matchesSearch && matchesStatus;
            });

            displayCases(filtered);
        }

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', function() {
            loadCases();
            loadStats();
        });

        // Zoom functionality
        document.addEventListener('DOMContentLoaded', function() {
            const zoomButtons = document.querySelectorAll('.zoom-btn');
            const mainContent = document.querySelector('.main-content');

            // Load saved zoom level
            const savedZoom = localStorage.getItem('dashboardZoomLevel') || '100';
            applyZoom(savedZoom);

            zoomButtons.forEach(btn => {
                btn.addEventListener('click', function() {
                    const zoomLevel = this.getAttribute('data-zoom');
                    applyZoom(zoomLevel);
                    localStorage.setItem('dashboardZoomLevel', zoomLevel);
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

        // Logout (both navbar and sidebar)
        document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
        document.getElementById('sidebarLogoutBtn')?.addEventListener('click', handleLogout);

        async function handleLogout(e) {
            e.preventDefault();
            try {
                await fetch('../api/auth.php?action=logout', {method: 'POST'});
                window.location.href = 'index.php';
            } catch (error) {
                console.error('Logout error:', error);
            }
        }

        // Utility functions
        function formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString();
        }

        function formatDateTime(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleString();
        }

        function formatStatus(status) {
            return status.replace('_', ' ').split(' ').map(w =>
                w.charAt(0).toUpperCase() + w.slice(1)
            ).join(' ');
        }

        function getStatusColor(status) {
            const colors = {
                'open': 'info',
                'in_progress': 'primary',
                'settled': 'success',
                'closed': 'secondary'
            };
            return colors[status] || 'secondary';
        }
        
    </script>
</body>
</html>
