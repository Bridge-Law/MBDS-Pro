/**
 * Analytics Dashboard JavaScript
 */

const dataManager = new DataManager();

document.addEventListener('DOMContentLoaded', function() {
    loadOverviewStats();
    loadMonthlyPerformance();
    loadStaffPerformance();
    loadTopCases();
    setupEventListeners();
});

function setupEventListeners() {
    // View toggle buttons
    document.getElementById('viewList')?.addEventListener('click', () => {
        document.getElementById('viewList').classList.add('active', 'btn-dark');
        document.getElementById('viewList').classList.remove('btn-outline-secondary');
        document.getElementById('viewTable').classList.remove('active', 'btn-dark');
        document.getElementById('viewTable').classList.add('btn-outline-secondary');
        loadTopCases();
    });

    document.getElementById('viewTable')?.addEventListener('click', () => {
        document.getElementById('viewTable').classList.add('active', 'btn-dark');
        document.getElementById('viewTable').classList.remove('btn-outline-secondary');
        document.getElementById('viewList').classList.remove('active', 'btn-dark');
        document.getElementById('viewList').classList.add('btn-outline-secondary');
        loadTopCases();
    });

    // Logout
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logout);
}

async function loadOverviewStats() {
    try {
        const data = await dataManager.apiCall('analytics', 'overview', 'GET');
        if (data && data.success) {
            const stats = data.data;

            document.getElementById('totalCases').textContent = stats.total_cases;
            document.getElementById('thisMonth').textContent = stats.this_month;
            document.getElementById('totalSettlement').textContent = formatCurrency(stats.total_settlement);
            document.getElementById('avgSettlement').textContent = formatCurrency(stats.avg_settlement);
            document.getElementById('totalFees').textContent = formatCurrency(stats.attorney_fees);
            document.getElementById('netToClient').textContent = formatCurrency(stats.net_to_client);
        }
    } catch (error) {
        console.error('Error loading overview stats:', error);
    }
}

async function loadMonthlyPerformance() {
    try {
        const data = await dataManager.apiCall('analytics', 'monthly', 'GET');
        if (data && data.success) {
            const monthly = data.data.monthly;
            const container = document.getElementById('monthlyPerformance');

            if (monthly.length === 0) {
                container.innerHTML = '<div class="text-center p-4 text-muted">No data available</div>';
                return;
            }

            // Find max value for width calculation
            const maxValue = Math.max(...monthly.map(m => parseFloat(m.monthly_total)));

            container.innerHTML = monthly.map(m => {
                const value = parseFloat(m.monthly_total || 0);
                const caseCount = parseInt(m.case_count || 0);
                const width = Math.max(maxValue > 0 ? (value / maxValue) * 100 : 10, 10);

                return `
                    <div class="d-flex align-items-center mb-3">
                        <div style="min-width: 100px; font-weight: 600; color: var(--text-secondary); font-size: 0.875rem;">
                            ${m.month}
                        </div>
                        <div style="flex: 1; padding: 0 1rem;">
                            <div class="performance-bar" style="width: ${width}%; min-width: 100px;">
                                ${formatCurrency(value)}
                            </div>
                        </div>
                        <div style="min-width: 80px; text-align: right; font-size: 0.875rem; color: var(--text-secondary);">
                            ${caseCount} cases
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading monthly performance:', error);
        document.getElementById('monthlyPerformance').innerHTML = '<div class="text-center p-4 text-danger">Error loading data</div>';
    }
}

async function loadStaffPerformance() {
    try {
        const data = await dataManager.apiCall('analytics', 'staff', 'GET');
        if (data && data.success) {
            const staff = data.data.staff;
            const container = document.getElementById('staffPerformance');

            if (staff.length === 0) {
                container.innerHTML = '<div class="text-center p-4 text-muted">No data available</div>';
                return;
            }

            container.innerHTML = staff.map((s, index) => {
                const initials = s.full_name.split(' ').map(n => n[0]).join('').toUpperCase();
                const value = parseFloat(s.total_value);
                const percentage = parseFloat(s.percentage).toFixed(0);

                return `
                    <div class="staff-item">
                        <div class="d-flex align-items-center flex-grow-1">
                            <div class="staff-avatar" style="background: var(--text-primary);">
                                ${initials}
                            </div>
                            <div>
                                <h6 class="mb-0" style="font-weight: 600;">${escapeHtml(s.full_name)}</h6>
                                <div class="text-muted small">${s.case_count} cases</div>
                            </div>
                        </div>
                        <div class="text-end">
                            <div style="font-weight: 700; font-size: 1.125rem;">${formatCurrency(value)}</div>
                            <div class="text-muted small">${percentage}%</div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading staff performance:', error);
        document.getElementById('staffPerformance').innerHTML = '<div class="text-center p-4 text-danger">Error loading data</div>';
    }
}

async function loadTopCases() {
    try {
        const data = await dataManager.apiCall('analytics', 'top-cases', 'GET');
        if (data && data.success) {
            const cases = data.data.top_cases;
            const container = document.getElementById('topCases');

            if (cases.length === 0) {
                container.innerHTML = '<div class="text-center p-4 text-muted">No data available</div>';
                return;
            }

            container.innerHTML = cases.map((c, index) => {
                const totalValue = parseFloat(c.total_value);
                const netValue = parseFloat(c.net_value);

                return `
                    <div class="case-item">
                        <div class="d-flex align-items-center">
                            <div class="case-number">#${index + 1}</div>
                            <div>
                                <h6 class="mb-0" style="font-weight: 600;">${escapeHtml(c.client_name || 'Test ' + (index + 1) + ' Client')}</h6>
                                <div class="text-muted small">${escapeHtml(c.assigned_to_name || 'System Administrator')}</div>
                            </div>
                        </div>
                        <div class="text-end">
                            <div style="font-weight: 700; font-size: 1.125rem;">${formatCurrency(totalValue)}</div>
                            <div class="text-muted small">Net: ${formatCurrency(netValue)}</div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading top cases:', error);
        document.getElementById('topCases').innerHTML = '<div class="text-center p-4 text-danger">Error loading data</div>';
    }
}

async function logout() {
    if (!confirm('Are you sure you want to logout?')) {
        return;
    }

    try {
        const data = await dataManager.apiCall('auth', 'logout', 'POST');
        if (data && data.success) {
            window.location.href = 'index.php';
        }
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = 'index.php';
    }
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(value);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
