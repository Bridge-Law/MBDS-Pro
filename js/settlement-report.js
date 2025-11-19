/**
 * Settlement Report Generator
 * Handles expandable reports and print functionality for Settlement Summary
 */

class SettlementReportGenerator {
    constructor(calculator) {
        this.calculator = calculator;
    }

    /**
     * Generate Mahler Method detailed report
     */
    generateMahlerReport() {
        const calc = this.calculator.calculations;
        if (!calc.attorney_fees) return '';

        const mahler = calc.attorney_fees.mahler;
        const recovery = calc.recovery;
        const medicalBills = calc.medical_bills?.total || 0;
        const liens = calc.liens?.total || 0;
        const expenses = calc.expenses?.reimbursable || 0;
        const contingencyPct = calc.attorney_fees.contingency_percentage || 33.33;
        const attorneyFee = mahler.fee;
        const pipPayment = calc.liens?.pip || 0;
        const pipSubrogation = pipPayment; // PIP Subrogation (Mahler)

        return `
            <div class="detailed-report mahler-report" id="mahlerReport">
                <div class="report-header">
                    <div>
                        <h4>Mahler Formula</h4>
                        <p class="text-muted mb-0">Settlement calculation breakdown</p>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="printReport('mahlerReport')">
                        <i class="bi bi-printer"></i> Print
                    </button>
                </div>

                <div class="report-content">
                    <div class="calculation-section">
                        <h5>Settlement Breakdown</h5>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Gross Settlement</td>
                                <td class="text-end fw-bold" style="color: #3b82f6;">${formatCurrency(recovery.total)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td>Attorney's Fee (${contingencyPct}%)</td>
                                <td class="text-end">– ${formatCurrency(attorneyFee)}</td>
                            </tr>
                            <tr>
                                <td>Client Costs</td>
                                <td class="text-end">– ${formatCurrency(expenses)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Legal Fee & Expenses</td>
                                <td class="text-end fw-bold" style="color: #3b82f6;">${formatCurrency(attorneyFee + expenses)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Total PIP Payment</td>
                                <td class="text-end fw-bold" style="color: #8b5cf6;">${formatCurrency(pipPayment)}</td>
                            </tr>
                            <tr>
                                <td class="ps-4">PIP % of Gross</td>
                                <td class="text-end">${recovery.total > 0 ? ((pipPayment / recovery.total) * 100).toFixed(2) : 0}%</td>
                            </tr>
                            <tr>
                                <td class="ps-4">Client Credit</td>
                                <td class="text-end">${formatCurrency(0)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4" style="background-color: #fef3c7;">
                            <tr>
                                <td class="fw-bold">PIP Subrogation (Mahler)</td>
                                <td class="text-end fw-bold" style="color: #f59e0b;">– ${formatCurrency(pipSubrogation)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Medical Balance</td>
                                <td class="text-end fw-bold">– ${formatCurrency(medicalBills)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless" style="background-color: #d1fae5;">
                            <tr>
                                <td class="fw-bold fs-5">Net to Client</td>
                                <td class="text-end fw-bold fs-5">${formatCurrency(mahler.client_net)}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Generate Hamm Method detailed report
     */
    generateHammReport() {
        const calc = this.calculator.calculations;
        if (!calc.attorney_fees) return '';

        const hamm = calc.attorney_fees.hamm;
        const recovery = calc.recovery;
        const medicalBills = calc.medical_bills?.total || 0;
        const liens = calc.liens?.total || 0;
        const expenses = calc.expenses?.reimbursable || 0;
        const contingencyPct = calc.attorney_fees.contingency_percentage || 33.33;
        const umUimSettlement = recovery.um_uim || 0;
        const attorneyFee = hamm.fee;
        const pipPayment = calc.liens?.pip || 0;
        const pipSubrogation = pipPayment; // PIP Subrogation (Hamm)

        return `
            <div class="detailed-report hamm-report" id="hammReport">
                <div class="report-header">
                    <div>
                        <h4>Hamm/Winters/Matsyuk Formula</h4>
                        <p class="text-muted mb-0">UM/UIM settlement calculation</p>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="printReport('hammReport')">
                        <i class="bi bi-printer"></i> Print
                    </button>
                </div>

                <div class="report-content">
                    <div class="calculation-section">
                        <h5>Settlement Breakdown</h5>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">UM/UIM Settlement</td>
                                <td class="text-end fw-bold" style="color: #8b5cf6;">${formatCurrency(umUimSettlement)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td>Attorney's Fee (${contingencyPct === 33.33 ? '1/3' : contingencyPct + '%'})</td>
                                <td class="text-end">– ${formatCurrency(attorneyFee)}</td>
                            </tr>
                            <tr>
                                <td>Client Costs</td>
                                <td class="text-end">– ${formatCurrency(expenses)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Legal Fee & Expenses</td>
                                <td class="text-end fw-bold" style="color: #3b82f6;">${formatCurrency(attorneyFee + expenses)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Total PIP Payment</td>
                                <td class="text-end fw-bold" style="color: #3b82f6;">${formatCurrency(pipPayment)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4" style="background-color: #fef3c7;">
                            <tr>
                                <td class="fw-bold">PIP Subrogation (Hamm)</td>
                                <td class="text-end fw-bold" style="color: #f59e0b;">– ${formatCurrency(pipSubrogation)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless mb-4">
                            <tr>
                                <td class="fw-bold">Medical Balance</td>
                                <td class="text-end fw-bold">– ${formatCurrency(medicalBills)}</td>
                            </tr>
                        </table>

                        <table class="table table-sm table-borderless" style="background-color: #d1fae5;">
                            <tr>
                                <td class="fw-bold fs-5">Net to Client</td>
                                <td class="text-end fw-bold fs-5">${formatCurrency(hamm.client_net)}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Generate Recovery Summary full ledger (Disbursement Statement)
     */
    generateRecoveryLedger() {
        const calc = this.calculator.calculations;
        const data = this.calculator.data;
        const caseData = this.calculator.data;

        if (!calc.recovery) return '';

        const recovery = calc.recovery;
        const medicalBills = calc.medical_bills?.total || 0;
        const liens = calc.liens?.total || 0;
        const pipLien = calc.liens?.pip || 0;
        const expenses = calc.expenses?.reimbursable || 0;
        const attorneyFee = calc.attorney_fees?.mahler?.fee || 0;
        const netToClient = calc.attorney_fees?.mahler?.client_net || 0;

        // Get medical providers from medical bills data
        const providers = data.medical_bills?.providers || [];

        // Get case expenses
        const expenseItems = data.expenses?.expenses || [];

        const today = new Date();
        const reportDate = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        return `
            <div class="detailed-report disbursement-statement" id="recoveryLedger" style="background-color: white; border: 1px solid #ddd;">
                <!-- Header -->
                <div style="padding: 2rem; border-bottom: 3px solid #333;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
                        <div>
                            <h4 class="mb-1 fw-bold">Bridge Law & Associates, PLLC</h4>
                            <p class="small mb-0">6628 212th St. SW, Suite 100</p>
                            <p class="small mb-0">Lynnwood, WA 98036</p>
                            <p class="small mb-0">Tel: (206) 443-3232, (425) 678-0436</p>
                        </div>
                        <div style="text-align: right;">
                            <p class="small text-muted mb-0">Report Date</p>
                            <p class="fw-bold mb-0">${reportDate}</p>
                        </div>
                    </div>
                    <h3 class="text-center mb-0 fw-bold" style="letter-spacing: 1px;">SETTLEMENT DISBURSEMENT STATEMENT</h3>
                </div>

                <!-- Print Button -->
                <div style="padding: 1rem 2rem; text-align: right; border-bottom: 1px solid #ddd;">
                    <button type="button" class="btn btn-sm btn-outline-secondary" onclick="printReport('recoveryLedger')">
                        Print Statement
                    </button>
                </div>

                <div style="padding: 2rem;">
                    <!-- Client Information -->
                    <table class="table table-borderless mb-4">
                        <tr>
                            <td class="small text-muted" style="width: 150px;">CLIENT NAME</td>
                            <td class="fw-bold">${caseData.client_name || 'N/A'}</td>
                            <td class="small text-muted" style="width: 150px;">DATE OF LOSS</td>
                            <td class="fw-bold">${caseData.incident_date || 'N/A'}</td>
                            <td class="small text-muted" style="width: 150px;">CLAIM #</td>
                            <td class="fw-bold">${caseData.case_number || 'N/A'}</td>
                        </tr>
                    </table>

                    <!-- Gross Settlement -->
                    <div style="background-color: #f8f9fa; padding: 1.5rem; margin-bottom: 2rem; border-left: 4px solid #333;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h5 class="mb-0 fw-bold">GROSS SETTLEMENT AMOUNT</h5>
                                <p class="small text-muted mb-0">Third Party Settlement: ${formatCurrency(recovery.third_party)}</p>
                            </div>
                            <h3 class="mb-0 fw-bold">${formatCurrency(recovery.total)}</h3>
                        </div>
                    </div>

                    <!-- Deductions -->
                    <h5 class="fw-bold mb-3" style="border-bottom: 2px solid #333; padding-bottom: 0.5rem;">LESS: DEDUCTIONS</h5>

                    <!-- PIP Reimbursement -->
                    <div class="mb-3" style="padding: 1rem 0; border-bottom: 1px solid #eee;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <h6 class="mb-0">PIP Reimbursement</h6>
                            <h5 class="mb-0 fw-bold">–${formatCurrency(pipLien)}</h5>
                        </div>
                        <p class="small text-muted mb-0">Personal Injury Protection (PIP) benefits paid by your insurance company must be reimbursed from the settlement according to Washington State law.</p>
                    </div>

                    <!-- Medical Charges -->
                    <div class="mb-3" style="padding: 1rem 0; border-bottom: 1px solid #eee;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <h6 class="mb-0">Medical Charges</h6>
                            <h5 class="mb-0 fw-bold">–${formatCurrency(medicalBills)}</h5>
                        </div>
                        ${providers.length > 0 ? `
                            <table class="table table-sm table-borderless mb-2">
                                ${providers.map(provider => `
                                    <tr>
                                        <td class="small">${provider.provider_name || 'Unknown Provider'}</td>
                                        <td class="small text-end">${formatCurrency(provider.amount || 0)}</td>
                                    </tr>
                                `).join('')}
                            </table>
                        ` : ''}
                        <p class="small text-muted mb-0">Medical bills and liens from healthcare providers. Under Washington law, medical providers have the right to be paid from your settlement.</p>
                    </div>

                    <!-- Attorney's Fee -->
                    <div class="mb-3" style="padding: 1rem 0; border-bottom: 1px solid #eee;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <h6 class="mb-0">Attorney's Fee</h6>
                            <h5 class="mb-0 fw-bold">–${formatCurrency(attorneyFee)}</h5>
                        </div>
                        <p class="small text-muted mb-0">${calc.attorney_fees?.contingency_percentage || 33.33}% of gross settlement: ${formatCurrency(attorneyFee)}</p>
                    </div>

                    <!-- Costs & Advances -->
                    <div class="mb-4" style="padding: 1rem 0; border-bottom: 1px solid #eee;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <h6 class="mb-0">Costs & Advances</h6>
                            <h5 class="mb-0 fw-bold">–${formatCurrency(expenses)}</h5>
                        </div>
                        ${expenseItems.length > 0 ? `
                            <table class="table table-sm table-borderless mb-0">
                                ${expenseItems.map(expense => `
                                    <tr>
                                        <td class="small">${expense.expense_type || 'N/A'}</td>
                                        <td class="small text-end">${formatCurrency(expense.amount || 0)}</td>
                                    </tr>
                                `).join('')}
                            </table>
                        ` : ''}
                    </div>

                    <!-- Net Amount -->
                    <div style="background-color: #f8f9fa; padding: 1.5rem; border-left: 4px solid #333; margin-top: 2rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h5 class="mb-0 fw-bold">NET AMOUNT TO CLIENT</h5>
                                <p class="small text-muted mb-0">Amount you will receive</p>
                            </div>
                            <h2 class="mb-0 fw-bold">${formatCurrency(netToClient)}</h2>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="mt-5 text-center">
                        <p class="small text-muted mb-1">This settlement disbursement statement is for informational purposes only.</p>
                        <p class="small text-muted mb-4">If you have any questions regarding this statement, please contact our office.</p>
                        <div class="pt-3" style="border-top: 1px solid #dee2e6;">
                            <p class="fw-bold mb-1">Bridge Law & Associates, PLLC</p>
                            <p class="small text-muted mb-0">6628 212th St. SW, Suite 100, Lynnwood, WA 98036</p>
                            <p class="small text-muted mb-0">Tel: (206) 443-3232, (425) 678-0436</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Generate Deductions detailed report
     */
    generateDeductionsReport() {
        const calc = this.calculator.calculations;
        const data = this.calculator.data;

        if (!calc.medical_bills && !calc.liens && !calc.expenses) return '';

        const medicalBills = calc.medical_bills?.total || 0;
        const liens = calc.liens?.total || 0;
        const pipLien = calc.liens?.pip || 0;
        const healthLien = calc.liens?.health_insurance || 0;
        const expenses = calc.expenses?.reimbursable || 0;

        // Get medical providers
        const providers = data.medical_bills?.providers || [];

        // Get case expenses
        const expenseItems = data.expenses?.expenses || [];

        const today = new Date();
        const reportDate = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        return `
            <div class="detailed-report deductions-report" id="deductionsReport" style="background-color: white; border: 1px solid #ddd;">
                <!-- Header -->
                <div style="padding: 2rem; border-bottom: 3px solid #333;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
                        <div>
                            <h4 class="mb-1 fw-bold">Deductions Report</h4>
                            <p class="small text-muted mb-0">Detailed breakdown of all deductions from settlement</p>
                        </div>
                        <div style="text-align: right;">
                            <p class="small text-muted mb-0">Report Date</p>
                            <p class="fw-bold mb-0">${reportDate}</p>
                        </div>
                    </div>
                </div>

                <!-- Print Button -->
                <div style="padding: 1rem 2rem; text-align: right; border-bottom: 1px solid #ddd;">
                    <button type="button" class="btn btn-sm btn-outline-secondary" onclick="printReport('deductionsReport')">
                        Print Report
                    </button>
                </div>

                <div style="padding: 2rem;">
                    <!-- Summary -->
                    <div style="background-color: #f8f9fa; padding: 1.5rem; margin-bottom: 2rem; border-left: 4px solid #333;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <h5 class="mb-0 fw-bold">TOTAL DEDUCTIONS</h5>
                            <h3 class="mb-0 fw-bold">${formatCurrency(medicalBills + liens + expenses)}</h3>
                        </div>
                    </div>

                    <!-- Medical Bills -->
                    <div class="mb-4">
                        <h5 class="fw-bold mb-3" style="border-bottom: 2px solid #333; padding-bottom: 0.5rem;">Medical Bills</h5>

                        ${providers.length > 0 ? `
                            <table class="table table-sm table-bordered mb-3">
                                <thead class="table-light">
                                    <tr>
                                        <th>Provider Name</th>
                                        <th>Service Date</th>
                                        <th>Service Type</th>
                                        <th class="text-end">Amount</th>
                                        <th>Paid By</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${providers.map(provider => `
                                        <tr>
                                            <td>${provider.provider_name || 'N/A'}</td>
                                            <td>${provider.service_date || 'N/A'}</td>
                                            <td>${provider.service_type || 'N/A'}</td>
                                            <td class="text-end">${formatCurrency(provider.amount || 0)}</td>
                                            <td>${provider.paid_by || 'N/A'}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                                <tfoot class="table-light">
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold">Total Medical Bills:</td>
                                        <td class="text-end fw-bold">${formatCurrency(medicalBills)}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        ` : `
                            <p class="text-muted mb-3">No medical bills recorded</p>
                        `}
                    </div>

                    <!-- Liens -->
                    <div class="mb-4">
                        <h5 class="fw-bold mb-3" style="border-bottom: 2px solid #333; padding-bottom: 0.5rem;">Liens & Reimbursements</h5>

                        <table class="table table-sm table-borderless">
                            <tr style="border-bottom: 1px solid #eee;">
                                <td class="py-3">
                                    <h6 class="mb-1">PIP Reimbursement</h6>
                                    <p class="small text-muted mb-0">Personal Injury Protection benefits that must be reimbursed</p>
                                </td>
                                <td class="text-end py-3 fw-bold">${formatCurrency(pipLien)}</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #eee;">
                                <td class="py-3">
                                    <h6 class="mb-1">Health Insurance Lien</h6>
                                    <p class="small text-muted mb-0">Health insurance subrogation claim</p>
                                </td>
                                <td class="text-end py-3 fw-bold">${formatCurrency(healthLien)}</td>
                            </tr>
                            <tr>
                                <td class="py-3">
                                    <h6 class="mb-0 fw-bold">Total Liens</h6>
                                </td>
                                <td class="text-end py-3">
                                    <h5 class="mb-0 fw-bold">${formatCurrency(liens)}</h5>
                                </td>
                            </tr>
                        </table>
                    </div>

                    <!-- Case Expenses -->
                    <div class="mb-4">
                        <h5 class="fw-bold mb-3" style="border-bottom: 2px solid #333; padding-bottom: 0.5rem;">Case Expenses</h5>

                        ${expenseItems.length > 0 ? `
                            <table class="table table-sm table-bordered mb-3">
                                <thead class="table-light">
                                    <tr>
                                        <th>Date</th>
                                        <th>Expense Type</th>
                                        <th>Description</th>
                                        <th class="text-end">Amount</th>
                                        <th>Reimbursable</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${expenseItems.map(expense => `
                                        <tr>
                                            <td>${expense.expense_date || 'N/A'}</td>
                                            <td>${expense.expense_type || 'N/A'}</td>
                                            <td>${expense.description || 'N/A'}</td>
                                            <td class="text-end">${formatCurrency(expense.amount || 0)}</td>
                                            <td>${expense.reimbursable ? 'Yes' : 'No'}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                                <tfoot class="table-light">
                                    <tr>
                                        <td colspan="3" class="text-end fw-bold">Total Reimbursable Expenses:</td>
                                        <td class="text-end fw-bold">${formatCurrency(expenses)}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        ` : `
                            <p class="text-muted mb-3">No case expenses recorded</p>
                        `}
                    </div>

                    <!-- Total Summary -->
                    <div style="background-color: #f8f9fa; padding: 1.5rem; border-left: 4px solid #333; margin-top: 2rem;">
                        <h5 class="fw-bold mb-3">Deductions Summary</h5>
                        <table class="table table-sm table-borderless mb-0">
                            <tr>
                                <td>Medical Bills</td>
                                <td class="text-end fw-bold">${formatCurrency(medicalBills)}</td>
                            </tr>
                            <tr>
                                <td>Total Liens</td>
                                <td class="text-end fw-bold">${formatCurrency(liens)}</td>
                            </tr>
                            <tr>
                                <td>Case Expenses</td>
                                <td class="text-end fw-bold">${formatCurrency(expenses)}</td>
                            </tr>
                            <tr style="border-top: 2px solid #333;">
                                <td class="pt-3"><h5 class="mb-0 fw-bold">TOTAL DEDUCTIONS</h5></td>
                                <td class="text-end pt-3"><h5 class="mb-0 fw-bold">${formatCurrency(medicalBills + liens + expenses)}</h5></td>
                            </tr>
                        </table>
                    </div>

                    <!-- Footer -->
                    <div class="mt-5 text-center">
                        <div class="pt-3" style="border-top: 1px solid #dee2e6;">
                            <p class="fw-bold mb-1">Bridge Law & Associates, PLLC</p>
                            <p class="small text-muted mb-0">6628 212th St. SW, Suite 100, Lynnwood, WA 98036</p>
                            <p class="small text-muted mb-0">Tel: (206) 443-3232, (425) 678-0436</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Format offer type for display
     */
    formatOfferType(type) {
        const types = {
            '3rd_party': '3rd Party',
            'um_uim': 'UM/UIM',
            'beasley': 'Beasley',
            'pip': 'PIP',
            'other': 'Other'
        };
        return types[type] || type;
    }
}

/**
 * Print specific report
 */
function printReport(reportId) {
    const reportElement = document.getElementById(reportId);
    if (!reportElement) {
        console.error('Report not found:', reportId);
        return;
    }

    // Create print window
    const printWindow = window.open('', '_blank');

    // Get styles
    const styles = Array.from(document.styleSheets)
        .map(sheet => {
            try {
                return Array.from(sheet.cssRules)
                    .map(rule => rule.cssText)
                    .join('\n');
            } catch (e) {
                return '';
            }
        })
        .join('\n');

    // Write content to print window
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Settlement Report</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
            <style>
                ${styles}
                @media print {
                    body { margin: 1in; }
                    .btn { display: none !important; }
                    .report-header { margin-bottom: 2rem; }
                    .calculation-section { page-break-inside: avoid; margin-bottom: 2rem; }
                    table { font-size: 10pt; }
                }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                    padding: 20px;
                }
                .report-header {
                    border-bottom: 2px solid #333;
                    padding-bottom: 1rem;
                    margin-bottom: 2rem;
                }
                .calculation-section {
                    margin-bottom: 2rem;
                }
            </style>
        </head>
        <body>
            ${reportElement.innerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();

    // Wait for content to load then print
    printWindow.onload = function() {
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 250);
    };
}

// Export for use in other scripts
window.SettlementReportGenerator = SettlementReportGenerator;
window.printReport = printReport;
