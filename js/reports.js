/**
 * Settlement Reports JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadSavedCases();
});

const dataManager = new DataManager();
let currentCaseId = null;

function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchCasesInput');
    searchInput?.addEventListener('input', handleSearch);

    // Print button
    document.getElementById('printBtn')?.addEventListener('click', function() {
        window.print();
    });

    // Logout
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logout);
}

function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const caseItems = document.querySelectorAll('.case-item');

    caseItems.forEach(item => {
        const name = item.querySelector('.case-item-name')?.textContent.toLowerCase() || '';
        const number = item.querySelector('.case-item-number')?.textContent.toLowerCase() || '';

        if (name.includes(searchTerm) || number.includes(searchTerm)) {
            item.style.display = '';
        } else {
            item.style.display = 'none';
        }
    });
}

async function loadSavedCases() {
    try {
        const data = await dataManager.getCases();

        if (data && data.success) {
            displaySavedCases(data.data.cases);
        } else {
            console.error('Failed to load cases:', data ? data.message : 'No response');
        }
    } catch (error) {
        console.error('Error loading saved cases:', error);
    }
}

function displaySavedCases(cases) {
    const casesList = document.getElementById('savedCasesList');

    if (cases.length === 0) {
        casesList.innerHTML = '<div class="text-center p-4 text-muted" style="font-size: 0.875rem;">No saved cases found</div>';
        return;
    }

    casesList.innerHTML = cases.map((c, index) => `
        <div class="case-item ${index === 0 ? 'active' : ''}" data-case-id="${c.id}" onclick="loadCaseReport(${c.id})">
            <div class="case-item-header">
                <div>
                    <div class="case-item-name">${escapeHtml(c.client_name || 'Test Client')}</div>
                    <div class="case-item-number">${escapeHtml(c.case_number)}</div>
                </div>
                <div class="case-item-actions">
                    <button class="case-item-btn view" onclick="event.stopPropagation(); editCase(${c.id})" title="Edit Case">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                        </svg>
                    </button>
                    <button class="case-item-btn delete" onclick="event.stopPropagation(); deleteCase(${c.id})" title="Delete Case">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                            <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="case-item-date">${c.created_at ? formatDate(c.created_at) : 'No date'}</div>
        </div>
    `).join('');

    // Load first case by default
    if (cases.length > 0) {
        loadCaseReport(cases[0].id);
    }
}

function editCase(caseId) {
    // Navigate to calculator with case ID
    window.location.href = `calculator.php?id=${caseId}`;
}

async function deleteCase(caseId) {
    if (!confirm('Are you sure you want to delete this case?\n\nThis action cannot be undone.')) {
        return;
    }

    try {
        const data = await dataManager.deleteCase(caseId);

        if (data && data.success) {
            // If deleting current case, clear report
            if (currentCaseId === caseId) {
                showEmptyState();
            }
            loadSavedCases(); // Reload the list
        } else {
            alert(data ? data.message : 'Failed to delete case');
        }
    } catch (error) {
        console.error('Error deleting case:', error);
        alert('An error occurred while deleting the case');
    }
}

async function loadCaseReport(caseId) {
    currentCaseId = caseId;

    // Update active state
    document.querySelectorAll('.case-item').forEach(item => {
        item.classList.remove('active');
        if (parseInt(item.dataset.caseId) === caseId) {
            item.classList.add('active');
        }
    });

    try {
        // Load case data
        const caseData = await dataManager.getCase(caseId);

        if (!caseData || !caseData.success) {
            alert(caseData ? caseData.message : 'Failed to load case data');
            return;
        }

        const caseInfo = caseData.data;

        // Load latest draft data
        const draftData = await dataManager.getLatestDraft(caseId);

        if (!draftData || !draftData.success) {
            // No draft found, show empty calculation
            displayReport({
                case_info: caseInfo,
                calculation: null
            });
            return;
        }

        const draft = draftData.data.draft;
        const draftContent = draft.data || {};

        // Get settlement summary data from the draft
        const settlementSummary = draftContent.settlement_summary || {};

        // Display report with settlement summary data
        displayReport({
            case_info: caseInfo,
            settlement_summary: settlementSummary,
            draft: draft
        });
    } catch (error) {
        console.error('Error loading report:', error);
        alert('An error occurred while loading the report');
    }
}

function showEmptyState() {
    const container = document.getElementById('reportContainer');
    container.innerHTML = `
        <div class="empty-state">
            <svg fill="currentColor" viewBox="0 0 16 16">
                <path d="M4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H4zm0 1h8a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
                <path d="M4.5 4a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7zM4 6.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5z"/>
            </svg>
            <p>Select a case to view the disbursement statement</p>
        </div>
    `;
}

function displayReport(report) {
    const container = document.getElementById('reportContainer');
    const caseInfo = report.case_info;
    const settlementSummary = report.settlement_summary;

    // If no settlement summary data, show empty state
    if (!settlementSummary || Object.keys(settlementSummary).length === 0) {
        container.innerHTML = `
            <div class="report-document">
                <div class="report-header">
                    <div class="report-header-top">
                        <div class="firm-info">
                            <h4>Bridge Law & Associates, PLLC</h4>
                            <p>
                                6608 212th St. SW, Suite 100<br>
                                Lynnwood, WA 98036<br>
                                Tel: (206) 443-1232, (425) 678-0436
                            </p>
                        </div>
                    </div>
                    <h3 class="report-title">Client Disbursement Statement</h3>
                </div>
                <div class="text-center p-5 text-muted">
                    <p>No settlement summary data available for this case.</p>
                    <p>Please complete the Settlement Summary tab in the calculator to generate a disbursement statement.</p>
                </div>
            </div>
        `;
        return;
    }

    // Get settlement summary values
    const grossSettlement = parseFloat(settlementSummary.total_gross_recovery || 0);
    const medicalBills = parseFloat(settlementSummary.total_medical_bills || 0);
    const pipReimbursement = parseFloat(settlementSummary.pip_reimbursement || 0);
    const healthInsuranceLien = parseFloat(settlementSummary.health_insurance_lien || 0);
    const caseExpenses = parseFloat(settlementSummary.case_expenses || 0);

    // Get selected method (mahler or hamm)
    const selectedMethod = settlementSummary.selected_method || 'mahler';
    const contingencyPercentage = parseFloat(settlementSummary.contingency_percentage || 33.33);

    // Get attorney fee and client net based on selected method
    const attorneyFee = parseFloat(settlementSummary[`${selectedMethod}_attorney_fee`] || 0);
    const clientNet = parseFloat(settlementSummary[`${selectedMethod}_client_receives`] || 0);

    container.innerHTML = `
        <div class="report-document">
            <!-- Report Header -->
            <div class="report-header">
                <div class="report-header-top">
                    <div class="firm-info">
                        <h4>Bridge Law & Associates, PLLC</h4>
                        <p>
                            6608 212th St. SW, Suite 100<br>
                            Lynnwood, WA 98036<br>
                            Tel: (206) 443-1232, (425) 678-0436
                        </p>
                    </div>
                    <div class="settlement-date">
                        <div>SETTLEMENT DATE</div>
                        <div style="font-weight: 700; margin-top: 0.5rem; color: var(--navy-dark);">${formatDate(new Date())}</div>
                    </div>
                </div>
                <h3 class="report-title">CLIENT DISBURSEMENT STATEMENT</h3>
            </div>

            <!-- Client Info Section -->
            <div class="client-info-section">
                <div class="info-item">
                    <label>CLIENT NAME</label>
                    <div class="info-item-value">${escapeHtml(caseInfo.client_name || '')}</div>
                </div>
                <div class="info-item">
                    <label>DATE OF LOSS</label>
                    <div class="info-item-value">${caseInfo.incident_date ? formatDate(caseInfo.incident_date) : 'November 4, 2024'}</div>
                </div>
                <div class="info-item">
                    <label>CASE NUMBER</label>
                    <div class="info-item-value">${escapeHtml(caseInfo.case_number)}</div>
                </div>
            </div>

            <!-- Gross Settlement -->
            <div class="settlement-amount-section">
                <div class="settlement-amount-box">
                    <div>
                        <div class="label">GROSS SETTLEMENT AMOUNT</div>
                    </div>
                    <div class="amount">${formatCurrency(grossSettlement)}</div>
                </div>
            </div>

            <!-- Deductions -->
            <div class="deductions-section">
                <h6 class="section-title">DEDUCTIONS</h6>

                <!-- 1. Medical Bills (Balance) -->
                ${medicalBills > 0 ? `
                <div class="deduction-row">
                    <div class="deduction-label">Medical Bills (Balance)</div>
                    <div class="deduction-amount">-${formatCurrency(medicalBills)}</div>
                </div>
                ` : ''}

                <!-- 2. PIP Reimbursement -->
                ${pipReimbursement > 0 ? `
                <div class="deduction-row">
                    <div class="deduction-label">PIP Reimbursement</div>
                    <div class="deduction-amount">-${formatCurrency(pipReimbursement)}</div>
                </div>
                ` : ''}

                <!-- 3. Health Insurance Lien -->
                ${healthInsuranceLien > 0 ? `
                <div class="deduction-row">
                    <div class="deduction-label">Health Insurance Lien</div>
                    <div class="deduction-amount">-${formatCurrency(healthInsuranceLien)}</div>
                </div>
                ` : ''}

                <!-- 4. Attorney's Fee -->
                <div class="deduction-row">
                    <div class="deduction-label">Attorney's Fee (${contingencyPercentage.toFixed(2)}%)</div>
                    <div class="deduction-amount">-${formatCurrency(attorneyFee)}</div>
                </div>

                <!-- 5. Case Expenses -->
                ${caseExpenses > 0 ? `
                <div class="deduction-row">
                    <div class="deduction-label">Case Expenses</div>
                    <div class="deduction-amount">-${formatCurrency(caseExpenses)}</div>
                </div>
                ` : ''}
            </div>

            <!-- Net Amount -->
            <div class="net-amount-section">
                <div class="net-amount-box">
                    <div>
                        <div class="label">NET AMOUNT TO CLIENT</div>
                        <div class="sublabel">Amount you will receive</div>
                    </div>
                    <div class="amount">${formatCurrency(clientNet)}</div>
                </div>
            </div>

            <!-- Footer -->
            <div class="report-footer">
                This settlement disbursement statement is for informational purposes only.
            </div>
        </div>
    `;
}

async function logout() {
    if (!confirm('Are you sure you want to logout?')) {
        return;
    }

    try {
        const data = await dataManager.logout();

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

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function ucfirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}
