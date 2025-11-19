/**
 * Medical Records Management Report
 * Cross-case analytics and management
 */

console.log('[MedicalRecordsReport] Script loaded');

class MedicalRecordsReport {
    constructor() {
        this.cases = [];
        this.allRequests = [];
        this.providers = [];
        this.stats = {};
        this.currentFilter = 'all';
        this.selectedCases = new Set();
    }

    async init() {
        console.log('[MedicalRecordsReport] Initializing...');
        await this.loadData();
        this.render();
        this.attachEventListeners();
        console.log('[MedicalRecordsReport] Initialized');
    }

    async loadData() {
        try {
            // Load overview data
            const overviewResponse = await fetch('../api/medical-records-report.php?action=overview');
            const overviewResult = await overviewResponse.json();

            if (overviewResult.success) {
                this.cases = overviewResult.data.cases || [];
                this.stats = overviewResult.data.stats || {};
            }

            // Load all requests
            const requestsResponse = await fetch('../api/medical-records-report.php?action=all_requests');
            const requestsResult = await requestsResponse.json();

            if (requestsResult.success) {
                this.allRequests = requestsResult.data || [];
            }

            // Load provider analytics
            const providersResponse = await fetch('../api/medical-records-report.php?action=provider_analytics');
            const providersResult = await providersResponse.json();

            if (providersResult.success) {
                this.providers = providersResult.data || [];
            }

        } catch (error) {
            console.error('[MedicalRecordsReport] Error loading data:', error);
            alert('Failed to load report data');
        }
    }

    render() {
        this.renderAlertDashboard();
        this.renderCasePriorityTable();
        this.renderProviderAnalytics();
    }

    renderAlertDashboard() {
        const container = document.getElementById('alertDashboard');
        if (!container) return;

        // Count urgent and overdue cases
        let urgentCases = 0;
        let overdueCases = 0;
        let dueTodayCount = 0;

        this.cases.forEach(c => {
            if (c.urgent_30plus > 0) urgentCases++;
            if (c.overdue_14plus > 0) overdueCases++;
        });

        // Count requests due today (7+ days old)
        dueTodayCount = this.allRequests.filter(r => {
            return r.status !== 'received' && r.days_waiting >= 7 && r.days_waiting < 14;
        }).length;

        const html = `
            <div class="alert-card urgent">
                <div class="alert-card-number">${urgentCases}</div>
                <div class="alert-card-label">🚨 URGENT</div>
                <div class="alert-card-sublabel">30+ days old</div>
            </div>

            <div class="alert-card warning">
                <div class="alert-card-number">${overdueCases}</div>
                <div class="alert-card-label">⚠️ OVERDUE</div>
                <div class="alert-card-sublabel">14+ days old</div>
            </div>

            <div class="alert-card">
                <div class="alert-card-number">${dueTodayCount}</div>
                <div class="alert-card-label">📅 FOLLOW-UP NEEDED</div>
                <div class="alert-card-sublabel">7+ days old</div>
            </div>

            <div class="alert-card success">
                <div class="alert-card-number">${this.stats.completion_rate || 0}%</div>
                <div class="alert-card-label">✅ COMPLETION RATE</div>
                <div class="alert-card-sublabel">${this.stats.total_requests || 0} total requests</div>
            </div>
        `;

        container.innerHTML = html;
    }

    renderCasePriorityTable() {
        const tbody = document.getElementById('casePriorityTableBody');
        if (!tbody) return;

        if (this.cases.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-4" style="color: #94a3b8;">
                        No active cases with medical record requests
                    </td>
                </tr>
            `;
            return;
        }

        // Filter cases based on current filter
        let filteredCases = this.filterCases(this.cases);

        let html = '';
        filteredCases.forEach(c => {
            const pending = c.total_requests - c.received;
            const completionRate = c.total_requests > 0 ? Math.round((c.received / c.total_requests) * 100) : 0;

            // Determine priority badge
            let priorityBadge = 'green';
            if (c.urgent_30plus > 0) priorityBadge = 'red';
            else if (c.overdue_14plus > 0) priorityBadge = 'yellow';

            html += `
                <tr class="priority-row" data-case-id="${c.case_id}">
                    <td><input type="checkbox" class="case-checkbox" data-case-id="${c.case_id}"></td>
                    <td>
                        <span class="priority-badge ${priorityBadge}"></span>
                        <strong>${this.escapeHtml(c.case_name)}</strong>
                        <div style="font-size: 0.75rem; color: #64748b;">${this.escapeHtml(c.case_number)}</div>
                    </td>
                    <td><strong>${c.total_requests}</strong></td>
                    <td>
                        ${pending > 0 ? `<span class="badge bg-warning">${pending}</span>` : '<span class="text-muted">0</span>'}
                    </td>
                    <td>
                        ${c.overdue_14plus > 0 ? `<span class="badge bg-danger">${c.overdue_14plus}</span>` : '<span class="text-muted">0</span>'}
                    </td>
                    <td>
                        ${c.urgent_30plus > 0 ? `<span class="badge bg-danger">${c.urgent_30plus}</span>` : '<span class="text-muted">0</span>'}
                    </td>
                    <td>
                        ${c.oldest_wait_days > 0 ? `<strong>${c.oldest_wait_days}</strong> days` : '<span class="text-muted">N/A</span>'}
                    </td>
                    <td>
                        <div class="d-flex align-items-center gap-2">
                            <div class="progress-bar-custom" style="flex: 1;">
                                <div class="progress-bar-fill" style="width: ${completionRate}%;"></div>
                            </div>
                            <span style="font-size: 0.85rem; font-weight: 600; color: #475569;">${completionRate}%</span>
                        </div>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-case-btn" data-case-id="${c.case_id}">
                            View
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;

        // Attach row click handlers
        tbody.querySelectorAll('.priority-row').forEach(row => {
            row.addEventListener('click', (e) => {
                // Don't trigger if clicking checkbox or button
                if (e.target.type === 'checkbox' || e.target.closest('button')) return;

                const caseId = row.dataset.caseId;
                window.location.href = `medical-records.php?case_id=${caseId}`;
            });
        });

        // Attach view button handlers
        tbody.querySelectorAll('.view-case-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const caseId = btn.dataset.caseId;
                window.location.href = `medical-records.php?case_id=${caseId}`;
            });
        });

        // Attach checkbox handlers
        tbody.querySelectorAll('.case-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                const caseId = parseInt(checkbox.dataset.caseId);

                if (checkbox.checked) {
                    this.selectedCases.add(caseId);
                } else {
                    this.selectedCases.delete(caseId);
                }

                this.updateBulkActionsBar();
            });
        });
    }

    renderProviderAnalytics() {
        const container = document.getElementById('providerAnalytics');
        if (!container) return;

        if (this.providers.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <p class="mb-0">Not enough data yet to show provider analytics.</p>
                    <p class="mb-0 small mt-2">Provider statistics will appear after multiple requests have been completed.</p>
                </div>
            `;
            return;
        }

        let html = '';

        // Sort by slowest first (highest avg turnaround)
        const sortedProviders = [...this.providers].sort((a, b) => {
            return (b.avg_turnaround_days || 0) - (a.avg_turnaround_days || 0);
        });

        sortedProviders.forEach(p => {
            const completionRate = p.total_requests > 0 ? Math.round((p.completed / p.total_requests) * 100) : 0;
            const avgDays = p.avg_turnaround_days ? Math.round(p.avg_turnaround_days) : 'N/A';

            // Determine speed rating
            let speedLabel = '🟢 Fast';
            let speedColor = '#10b981';
            if (avgDays > 21) {
                speedLabel = '🔴 Slow';
                speedColor = '#ef4444';
            } else if (avgDays > 14) {
                speedLabel = '🟡 Medium';
                speedColor = '#f59e0b';
            }

            html += `
                <div class="provider-card">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                        <div>
                            <h5 style="margin: 0; font-size: 1rem; font-weight: 700; color: #0f172a;">
                                ${this.escapeHtml(p.provider_name)}
                            </h5>
                            <div style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">
                                ${p.total_requests} total requests • ${p.completed} completed
                            </div>
                        </div>
                        <span style="font-size: 0.85rem; font-weight: 600; color: ${speedColor};">
                            ${speedLabel}
                        </span>
                    </div>

                    <div class="provider-metric">
                        <span class="metric-label">Avg. Turnaround Time</span>
                        <span class="metric-value" style="color: ${speedColor};">${avgDays} days</span>
                    </div>

                    <div class="provider-metric">
                        <span class="metric-label">Completion Rate</span>
                        <span class="metric-value">${completionRate}%</span>
                    </div>

                    <div class="provider-metric" style="margin-bottom: 0;">
                        <span class="metric-label">Range</span>
                        <span class="metric-value" style="font-size: 0.85rem; color: #64748b;">
                            ${p.min_turnaround_days || 'N/A'} - ${p.max_turnaround_days || 'N/A'} days
                        </span>
                    </div>

                    ${avgDays !== 'N/A' ? `
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 0.8rem; color: #64748b;">
                            💡 Recommended follow-up: ${this.getRecommendedFollowup(avgDays)} days
                        </div>
                    ` : ''}
                </div>
            `;
        });

        container.innerHTML = html;
    }

    getRecommendedFollowup(avgDays) {
        // Recommend following up slightly before average turnaround
        if (avgDays <= 7) return '5-7';
        if (avgDays <= 14) return '10-12';
        if (avgDays <= 21) return '14-16';
        return '21-25';
    }

    filterCases(cases) {
        switch (this.currentFilter) {
            case 'urgent':
                return cases.filter(c => c.urgent_30plus > 0);
            case 'overdue':
                return cases.filter(c => c.overdue_14plus > 0);
            case 'due-soon':
                return cases.filter(c => c.overdue_7plus > 0 && c.overdue_14plus === 0);
            case 'active':
                return cases.filter(c => (c.total_requests - c.received) > 0);
            case 'all':
            default:
                return cases;
        }
    }

    updateBulkActionsBar() {
        const bar = document.getElementById('bulkActionsBar');
        const countSpan = document.getElementById('bulkSelectedCount');

        if (this.selectedCases.size > 0) {
            bar.classList.add('active');
            countSpan.textContent = `${this.selectedCases.size} case${this.selectedCases.size > 1 ? 's' : ''} selected`;
        } else {
            bar.classList.remove('active');
        }
    }

    attachEventListeners() {
        // Filter chips
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                // Remove active from all
                document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                // Add active to clicked
                chip.classList.add('active');
                // Set filter
                this.currentFilter = chip.dataset.filter;
                // Re-render table
                this.renderCasePriorityTable();
            });
        });

        // Select all checkbox
        const selectAllCheckbox = document.getElementById('selectAllCases');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                const isChecked = e.target.checked;
                document.querySelectorAll('.case-checkbox').forEach(checkbox => {
                    checkbox.checked = isChecked;
                    const caseId = parseInt(checkbox.dataset.caseId);

                    if (isChecked) {
                        this.selectedCases.add(caseId);
                    } else {
                        this.selectedCases.delete(caseId);
                    }
                });

                this.updateBulkActionsBar();
            });
        }

        // Bulk action buttons
        const bulkMarkFollowup = document.getElementById('bulkMarkFollowup');
        if (bulkMarkFollowup) {
            bulkMarkFollowup.addEventListener('click', () => this.bulkUpdateStatus('followup'));
        }

        const bulkMarkReceived = document.getElementById('bulkMarkReceived');
        if (bulkMarkReceived) {
            bulkMarkReceived.addEventListener('click', () => this.bulkUpdateStatus('received'));
        }

        const bulkClearSelection = document.getElementById('bulkClearSelection');
        if (bulkClearSelection) {
            bulkClearSelection.addEventListener('click', () => {
                this.selectedCases.clear();
                document.querySelectorAll('.case-checkbox').forEach(cb => cb.checked = false);
                const selectAll = document.getElementById('selectAllCases');
                if (selectAll) selectAll.checked = false;
                this.updateBulkActionsBar();
            });
        }

        // Export report button
        const exportBtn = document.getElementById('exportReportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportReport());
        }
    }

    async bulkUpdateStatus(newStatus) {
        if (this.selectedCases.size === 0) {
            alert('No cases selected');
            return;
        }

        const confirm = window.confirm(
            `Are you sure you want to mark all pending requests in ${this.selectedCases.size} case(s) as "${newStatus}"?`
        );

        if (!confirm) return;

        try {
            // Get all request IDs for selected cases
            const requestIds = [];
            this.allRequests.forEach(r => {
                if (this.selectedCases.has(r.case_id) && r.status !== 'received') {
                    requestIds.push(r.id);
                }
            });

            if (requestIds.length === 0) {
                alert('No pending requests found in selected cases');
                return;
            }

            const response = await fetch('../api/medical-records-report.php?action=bulk_update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    request_ids: requestIds,
                    status: newStatus
                })
            });

            const result = await response.json();

            if (result.success) {
                alert(`Successfully updated ${result.data.updated} request(s)`);

                // Reload data and re-render
                await this.loadData();
                this.render();

                // Clear selection
                this.selectedCases.clear();
                document.querySelectorAll('.case-checkbox').forEach(cb => cb.checked = false);
                const selectAll = document.getElementById('selectAllCases');
                if (selectAll) selectAll.checked = false;
                this.updateBulkActionsBar();
            } else {
                alert('Error: ' + (result.message || 'Failed to update requests'));
            }
        } catch (error) {
            console.error('Error bulk updating:', error);
            alert('Failed to update requests');
        }
    }

    exportReport() {
        if (this.cases.length === 0) {
            alert('No data to export');
            return;
        }

        // Create CSV
        let csv = 'Case Name,Case Number,Total Requests,Pending,Overdue (14+),Urgent (30+),Oldest Wait (days),Completion Rate\n';

        this.cases.forEach(c => {
            const pending = c.total_requests - c.received;
            const completionRate = c.total_requests > 0 ? Math.round((c.received / c.total_requests) * 100) : 0;

            const row = [
                `"${(c.case_name || '').replace(/"/g, '""')}"`,
                `"${(c.case_number || '').replace(/"/g, '""')}"`,
                c.total_requests,
                pending,
                c.overdue_14plus,
                c.urgent_30plus,
                c.oldest_wait_days,
                `${completionRate}%`
            ].join(',');

            csv += row + '\n';
        });

        // Download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `medical_records_report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize
console.log('[MedicalRecordsReport] Creating instance...');
const reportManager = new MedicalRecordsReport();

if (document.readyState === 'loading') {
    console.log('[MedicalRecordsReport] Waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', function() {
        console.log('[MedicalRecordsReport] DOMContentLoaded fired');
        reportManager.init();
    });
} else {
    console.log('[MedicalRecordsReport] DOM already loaded, initializing now');
    reportManager.init();
}
