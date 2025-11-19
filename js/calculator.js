/**
 * Settlement Calculator
 * Main calculator logic and orchestration
 */

class SettlementCalculator {
    constructor(caseId) {
        this.caseId = caseId;
        this.formGenerator = new FormGenerator();
        this.dataManager = new DataManager();
        this.reportGenerator = new SettlementReportGenerator(this);
        this.statusReportModule = null;
        this.data = {};
        this.calculations = {};
        this.hasUnsavedChanges = false;
        this.currentModule = null;
        this.modules = [
            'insurance',
            'expenses',
            'medical-bills',
            'negotiation',
            'settlement-summary'
        ];
        this.expandedReports = {
            mahler: false,
            hamm: false,
            recovery: false,
            deductions: false
        };
    }

    /**
     * Initialize calculator
     */
    async init() {
        try {
            // Initialize Status Report Module
            this.statusReportModule = new StatusReportModule(this);

            // Load draft data FIRST
            await this.loadDraft();

            // Then load all modules with the draft data
            await this.loadModules();

            // Initialize Status Report
            this.statusReportModule.init();

            // Setup change tracking
            this.setupChangeTracking();

            // Setup calculation listeners
            this.setupCalculationListeners();

            // Initial calculation
            this.calculate();

            console.log('Calculator initialized successfully');
        } catch (error) {
            console.error('Error initializing calculator:', error);
        }
    }

    /**
     * Load all modules
     */
    async loadModules() {
        for (const moduleName of this.modules) {
            await this.loadModule(moduleName);
        }

        // Load attorney-fees schema in background (for calculations only, no UI)
        await this.loadAttorneyFeesSchema();
    }

    /**
     * Load attorney-fees schema for calculations (no UI display)
     */
    async loadAttorneyFeesSchema() {
        try {
            const schema = await this.formGenerator.loadSchema('attorney-fees');
            if (schema) {
                console.log('Attorney fees schema loaded for calculations');
            }
        } catch (error) {
            console.error('Error loading attorney-fees schema:', error);
        }
    }

    /**
     * Load individual module
     */
    async loadModule(moduleName) {
        try {
            console.log(`[loadModule] Starting load for: ${moduleName}`);
            const schema = await this.formGenerator.loadSchema(moduleName);
            if (!schema) {
                console.error(`Failed to load schema: ${moduleName}`);
                return;
            }

            const container = document.getElementById(moduleName);
            if (!container) {
                console.error(`Container not found: ${moduleName}`);
                return;
            }

            // Update FormGenerator with insurance data before loading medical-bills
            if (moduleName === 'medical-bills') {
                this.formGenerator.setInsuranceData(this.data.insurance || []);
            }

            let moduleData = this.data[moduleName.replace('-', '_')] || {};

            // Adapter: some modules expect wrapped structures for rendering
            if (moduleName === 'insurance') {
                // generateCardBasedTable expects { insurance: [...] }
                if (Array.isArray(this.data.insurance)) {
                    moduleData = { insurance: this.data.insurance };
                }
            }

            if (moduleName === 'medical-bills') {
                // Adapt to either array form or { providers: [...] } form
                const src = this.data['medical_bills'];
                if (Array.isArray(src)) {
                    // Older/alternate drafts saved medical_bills directly as an array of rows
                    moduleData = src;
                } else if (src && Array.isArray(src.providers)) {
                    moduleData = { providers: src.providers };
                } else {
                    moduleData = { providers: [] };
                }
            }

            if (moduleName === 'expenses') {
                const src = this.data.expenses || {};
                const wrapSection = (section) => {
                    if (!section) return { expenses: [] };
                    if (Array.isArray(section)) return { expenses: section };
                    if (Array.isArray(section.expenses)) return { expenses: section.expenses };
                    return { expenses: [] };
                };

                moduleData = {
                    costs: wrapSection(src.costs),
                    litigation: wrapSection(src.litigation),
                    other_expenses: wrapSection(src.other_expenses),
                    medical_records: {
                        number_of_pages: src.number_of_pages || (src.medical_records?.number_of_pages ?? 0)
                    },
                    client_sharing: {
                        number_of_clients: src.number_of_clients || (src.client_sharing?.number_of_clients ?? 1)
                    }
                };
            }

            if (moduleName === 'negotiation') {
                // New module expects { negotiations: [...] }
                if (this.data.negotiation) {
                    if (Array.isArray(this.data.negotiation.negotiations)) {
                        moduleData = { negotiations: this.data.negotiation.negotiations };
                    } else {
                        // Backward-compat: map summary-style fields to one or more negotiations
                        const negotiations = [];
                        const pickCarrier = (types) => {
                            // choose a carrier name from insurance list matching types
                            if (Array.isArray(this.data.insurance)) {
                                for (const row of this.data.insurance) {
                                    if (types.includes(row.insurance_type)) {
                                        return row.carrier_name || row.carrier || '';
                                    }
                                }
                            }
                            return '';
                        };
                        const n = this.data.negotiation;
                        if (n.third_party_top_offer > 0) {
                            negotiations.push({
                                carrier_name: pickCarrier(['3rd_party_1','3rd_party_2']) || '3rd Party Carrier',
                                offer_type: '3rd_party',
                                offers: [{ amount: n.third_party_top_offer, from: 'insurance', type: 'Offer', status: 'pending' }]
                            });
                        }
                        if (n.um_uim_top_offer > 0) {
                            negotiations.push({
                                carrier_name: pickCarrier(['um','uim']) || 'UM/UIM Carrier',
                                offer_type: 'um_uim',
                                offers: [{ amount: n.um_uim_top_offer, from: 'insurance', type: 'Offer', status: 'pending' }]
                            });
                        }
                        if (n.diminished_value > 0) {
                            negotiations.push({
                                carrier_name: 'Other',
                                offer_type: 'other',
                                offers: [{ amount: n.diminished_value, from: 'insurance', type: 'Offer', status: 'pending', note: 'Diminished Value' }]
                            });
                        }
                        if (n.other_settlement > 0) {
                            negotiations.push({
                                carrier_name: 'Other',
                                offer_type: 'other',
                                offers: [{ amount: n.other_settlement, from: 'insurance', type: 'Offer', status: 'pending', note: 'Other Settlement' }]
                            });
                        }
                        moduleData = { negotiations };
                    }
                } else {
                    moduleData = { negotiations: [] };
                }
            }

            console.log(`[loadModule] Clearing container for: ${moduleName}`);
            container.innerHTML = '';

            console.log(`[loadModule] Generating form for: ${moduleName}`);
            const form = this.formGenerator.generateForm(schema, moduleData);

            console.log(`[loadModule] Appending form for: ${moduleName}`);
            container.appendChild(form);

            console.log(`Module loaded: ${moduleName}`);
        } catch (error) {
            console.error(`Error loading module ${moduleName}:`, error);
        }
    }

    /**
     * Load draft data
     */
    async loadDraft() {
        try {
            // Load draft data first
            const result = await this.dataManager.getLatestDraft(this.caseId);
            if (result && result.success && result.data && result.data.draft) {
                this.data = result.data.draft.data || {};
            }

            // Also load case data to merge medical bills and other data
            await this.loadCaseData();
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }

    /**
     * Load case data and merge with draft data
     */
    async loadCaseData() {
        try {
            const result = await this.dataManager.apiCall('cases', `get&id=${this.caseId}`, 'GET');
            if (result && result.success && result.data && result.data.case) {
                const caseData = result.data.case;

                // Merge medical bills if they exist in case data but not in draft
                if (caseData.medical_bills && (!this.data.medical_bills || !this.data.medical_bills.providers)) {
                    this.data.medical_bills = this.data.medical_bills || {};
                    this.data.medical_bills.providers = caseData.medical_bills.providers || [];
                    // Module will be loaded later by loadModules()
                }
            }
        } catch (error) {
            console.error('Error loading case data:', error);
        }
    }

    /**
     * Setup change tracking
     */
    setupChangeTracking() {
        // Track all input changes (only in form areas, not in navigation/UI elements)
        document.addEventListener('input', (e) => {
            if (e.target.matches('input, textarea, select') &&
                !e.target.closest('.accordion-button') &&
                !e.target.closest('.sidebar') &&
                !e.target.closest('.navbar')) {
                this.markAsChanged();
            }
        });

        // Track tab changes with unsaved changes confirmation
        document.querySelectorAll('[data-bs-toggle="pill"]').forEach(tab => {
            tab.addEventListener('show.bs.tab', async (e) => {
                if (this.hasUnsavedChanges) {
                    e.preventDefault();
                    const confirmed = await this.confirmUnsavedChanges();
                    if (confirmed === 'save') {
                        await this.saveCurrentModule();
                        bootstrap.Tab.getInstance(e.target).show();
                    } else if (confirmed === 'discard') {
                        this.hasUnsavedChanges = false;
                        bootstrap.Tab.getInstance(e.target).show();
                    }
                    // If 'cancel', do nothing (stay on current tab)
                }
            });
        });

        // Warn on page unload
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = '';
                return '';
            }
        });
    }

    /**
     * Mark data as changed
     */
    markAsChanged() {
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
    }

    /**
     * Mark data as saved
     */
    markAsSaved() {
        this.hasUnsavedChanges = false;
        this.updateSaveButtonState();
    }

    /**
     * Update save button state
     */
    updateSaveButtonState() {
        const saveButtons = document.querySelectorAll('.save-module-btn');
        saveButtons.forEach(btn => {
            if (this.hasUnsavedChanges) {
                btn.classList.add('btn-warning');
                btn.classList.remove('btn-primary');
            } else {
                btn.classList.add('btn-primary');
                btn.classList.remove('btn-warning');
            }
        });
    }

    /**
     * Confirm unsaved changes dialog
     */
    async confirmUnsavedChanges() {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.innerHTML = `
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Unsaved Changes</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>You have unsaved changes. What would you like to do?</p>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-action="cancel">Cancel</button>
                            <button type="button" class="btn btn-danger" data-action="discard">Discard Changes</button>
                            <button type="button" class="btn btn-primary" data-action="save">Save & Continue</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);
            const bsModal = new bootstrap.Modal(modal);
            bsModal.show();

            modal.querySelectorAll('[data-action]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const action = btn.dataset.action;
                    bsModal.hide();
                    resolve(action);
                });
            });

            modal.addEventListener('hidden.bs.modal', () => {
                modal.remove();
            });
        });
    }

    /**
     * Save current module
     */
    async saveCurrentModule() {
        const activeTab = document.querySelector('.tab-pane.active');
        if (activeTab) {
            const moduleName = activeTab.id;
            await this.saveDraft(`Saved ${moduleName}`);
            this.markAsSaved();
        }
    }

    /**
     * Setup calculation listeners
     */
    setupCalculationListeners() {
        document.addEventListener('calculationNeeded', () => {
            this.calculate();
        });

        // Listen for input changes
        document.addEventListener('change', (e) => {
            if (e.target.matches('input, select, textarea')) {
                this.calculate();
            }
        });
    }

    /**
     * Calculate all values
     */
    async calculate() {
        // Collect current data
        this.collectData();

        // Perform calculations
        try {
            const result = await this.dataManager.calculate(this.data);
            if (result && result.success) {
                this.calculations = result.data;
                this.updateCalculationDisplays();
            }
        } catch (error) {
            console.error('Error calculating:', error);
        }
    }

    /**
     * Collect data from all forms
     */
    collectData() {
        this.modules.forEach(moduleName => {
            const container = document.getElementById(moduleName);
            if (container) {
                const moduleKey = moduleName.replace('-', '_');
                const formData = this.formGenerator.getFormData(container);

                // Guard: prevent wiping existing data with empty collections
                if (moduleKey === 'medical_bills') {
                    const incoming = formData || {};
                    const hasRows = Array.isArray(incoming.providers) && incoming.providers.length > 0;
                    const currentHas = Array.isArray(this.data.medical_bills?.providers) && this.data.medical_bills.providers.length > 0;
                    if (!hasRows && currentHas) {
                        return;
                    }
                }

                if (moduleKey === 'expenses') {
                    const inc = formData || {};
                    const incHas =
                        (Array.isArray(inc.costs) && inc.costs.length > 0) ||
                        (Array.isArray(inc.litigation) && inc.litigation.length > 0) ||
                        (Array.isArray(inc.other_expenses) && inc.other_expenses.length > 0) ||
                        (Array.isArray(inc.costs?.expenses) && inc.costs.expenses.length > 0) ||
                        (Array.isArray(inc.litigation?.expenses) && inc.litigation.expenses.length > 0) ||
                        (Array.isArray(inc.other_expenses?.expenses) && inc.other_expenses.expenses.length > 0);
                    const cur = this.data.expenses || {};
                    const curHas =
                        (Array.isArray(cur.costs) && cur.costs.length > 0) ||
                        (Array.isArray(cur.litigation) && cur.litigation.length > 0) ||
                        (Array.isArray(cur.other_expenses) && cur.other_expenses.length > 0) ||
                        (Array.isArray(cur.costs?.expenses) && cur.costs.expenses.length > 0) ||
                        (Array.isArray(cur.litigation?.expenses) && cur.litigation.expenses.length > 0) ||
                        (Array.isArray(cur.other_expenses?.expenses) && cur.other_expenses.expenses.length > 0);
                    if (!incHas && curHas) {
                        return;
                    }
                }

                // Replace data (don't merge to avoid array duplication)
                this.data[moduleKey] = formData;
            }
        });
    }

    /**
     * Update calculation displays
     */
    updateCalculationDisplays() {
        // Update medical bills totals
        this.updateMedicalBillsTotals();

        // Update calculated fields
        this.updateCalculatedFields();

        // Update settlement summary
        this.updateSettlementSummary();
    }

    /**
     * Update calculated/readonly fields with server results
     */
    updateCalculatedFields() {
        // Update MR Cost in expenses module
        if (this.calculations.expenses && this.calculations.expenses.mr_cost !== undefined) {
            const mrCostInput = document.querySelector('input[name="medical_records-calculated_mr_cost"]');
            if (mrCostInput) {
                mrCostInput.value = this.calculations.expenses.mr_cost.toFixed(2);
            }
        }

        // Update balance fields in medical bills providers
        if (this.calculations.medical_bills && this.calculations.medical_bills.providers) {
            this.calculations.medical_bills.providers.forEach((provider, index) => {
                const balanceInput = document.querySelector(`input[name="medical_bills-providers-${index}-balance"]`);
                if (balanceInput && provider.balance !== undefined) {
                    balanceInput.value = provider.balance.toFixed(2);
                }
            });
        }
    }

    /**
     * Update medical bills totals
     */
    updateMedicalBillsTotals() {
        const container = document.getElementById('medical-bills');
        if (!container) return;

        const tbody = container.querySelector('[data-table-body]');
        const tfoot = container.querySelector('[data-table-footer]');

        if (!tfoot || !this.calculations.medical_bills) return;

        // Clear existing footer
        tfoot.innerHTML = '';

        // Add total row
        const totalRow = document.createElement('tr');
        totalRow.className = 'table-primary fw-bold';

        const labelCell = document.createElement('td');
        labelCell.colSpan = 3;
        labelCell.textContent = 'Total Medical Bills';
        labelCell.className = 'text-end';
        totalRow.appendChild(labelCell);

        const totalCell = document.createElement('td');
        totalCell.textContent = formatCurrency(this.calculations.medical_bills.total);
        totalRow.appendChild(totalCell);

        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 2;
        totalRow.appendChild(emptyCell);

        tfoot.appendChild(totalRow);

        // Add breakdown by payer
        if (this.calculations.medical_bills.by_payer) {
            Object.entries(this.calculations.medical_bills.by_payer).forEach(([payer, amount]) => {
                if (amount > 0) {
                    const row = document.createElement('tr');
                    row.className = 'table-light';

                    const cell1 = document.createElement('td');
                    cell1.colSpan = 3;
                    cell1.className = 'text-end';
                    cell1.textContent = `Paid by ${payer}`;
                    row.appendChild(cell1);

                    const cell2 = document.createElement('td');
                    cell2.textContent = formatCurrency(amount);
                    row.appendChild(cell2);

                    const cell3 = document.createElement('td');
                    cell3.colSpan = 2;
                    row.appendChild(cell3);

                    tfoot.appendChild(row);
                }
            });
        }
    }

    /**
     * Update settlement summary
     */
    updateSettlementSummary() {
        const container = document.getElementById('settlement-summary');
        if (!container || !this.calculations.attorney_fees) return;

        // Generate summary display
        const summaryHTML = `
            <!-- Quick Actions Bar -->
            <div class="d-flex justify-content-between align-items-center mb-3 p-3" style="background-color: #f8f9fa; border-radius: 8px;">
                <div>
                    <h5 class="mb-1">Settlement Summary Reports</h5>
                    <p class="small text-muted mb-0">Click any card below to view detailed report</p>
                </div>
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-sm btn-outline-secondary" onclick="calculator.expandAllReports()">
                        Expand All
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-secondary" onclick="calculator.collapseAllReports()">
                        Collapse All
                    </button>
                </div>
            </div>

            <!-- Summary Cards - 4 in a row -->
            <div class="row mb-4">
                <!-- Recovery Summary Card -->
                <div class="col-lg-3 col-md-6 mb-3">
                    <div class="card h-100 clickable-card" onclick="calculator.toggleRecoveryLedger()" style="cursor: pointer; border: 2px solid ${this.expandedReports.recovery ? '#3b82f6' : '#dee2e6'}; transition: all 0.2s ease;">
                        <div class="card-body">
                            <h6 class="card-title mb-3">
                                Recovery
                            </h6>
                            <div class="mt-3">
                                <div class="small text-muted">Total Gross</div>
                                <div class="fs-5 fw-bold text-primary">${formatCurrency(this.calculations.recovery.total)}</div>
                            </div>
                            <hr class="my-2">
                            <div class="small">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted">3rd Party</span>
                                    <span>${formatCurrency(this.calculations.recovery.third_party)}</span>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <span class="text-muted">UM/UIM</span>
                                    <span>${formatCurrency(this.calculations.recovery.um_uim)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Deductions Card -->
                <div class="col-lg-3 col-md-6 mb-3">
                    <div class="card h-100 clickable-card" onclick="calculator.toggleDeductionsReport()" style="cursor: pointer; border: 2px solid ${this.expandedReports.deductions ? '#3b82f6' : '#dee2e6'}; transition: all 0.2s ease;">
                        <div class="card-body">
                            <h6 class="card-title mb-3">
                                Deductions
                            </h6>
                            <div class="mt-3">
                                <div class="small text-muted">Total Deductions</div>
                                <div class="fs-5 fw-bold text-danger">${formatCurrency(this.calculations.medical_bills.total + this.calculations.liens.total + this.calculations.expenses.reimbursable)}</div>
                            </div>
                            <hr class="my-2">
                            <div class="small">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted">Medical</span>
                                    <span>${formatCurrency(this.calculations.medical_bills.total)}</span>
                                </div>
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted">Liens</span>
                                    <span>${formatCurrency(this.calculations.liens.total)}</span>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <span class="text-muted">Expenses</span>
                                    <span>${formatCurrency(this.calculations.expenses.reimbursable)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Mahler Method Card -->
                <div class="col-lg-3 col-md-6 mb-3">
                    <div class="card h-100 clickable-card" onclick="calculator.toggleMahlerReport()" style="cursor: pointer; border: 2px solid ${this.expandedReports.mahler ? '#3b82f6' : '#dee2e6'}; transition: all 0.2s ease;">
                        <div class="card-body">
                            <h6 class="card-title mb-3">
                                Mahler
                            </h6>
                            <div class="mt-3">
                                <div class="small text-muted">Client Net</div>
                                <div class="fs-5 fw-bold text-success">${formatCurrency(this.calculations.attorney_fees.mahler.client_net)}</div>
                            </div>
                            <hr class="my-2">
                            <div class="small">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted">Attorney Fee</span>
                                    <span>${formatCurrency(this.calculations.attorney_fees.mahler.fee)}</span>
                                </div>
                                <div class="text-muted small">${this.calculations.attorney_fees.contingency_percentage}% contingency</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Hamm Method Card -->
                <div class="col-lg-3 col-md-6 mb-3">
                    <div class="card h-100 clickable-card" onclick="calculator.toggleHammReport()" style="cursor: pointer; border: 2px solid ${this.expandedReports.hamm ? '#3b82f6' : '#dee2e6'}; transition: all 0.2s ease;">
                        <div class="card-body">
                            <h6 class="card-title mb-3">
                                Hamm
                            </h6>
                            <div class="mt-3">
                                <div class="small text-muted">Client Net</div>
                                <div class="fs-5 fw-bold text-success">${formatCurrency(this.calculations.attorney_fees.hamm.client_net)}</div>
                            </div>
                            <hr class="my-2">
                            <div class="small">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted">Attorney Fee</span>
                                    <span>${formatCurrency(this.calculations.attorney_fees.hamm.fee)}</span>
                                </div>
                                <div class="text-muted small">${this.calculations.attorney_fees.contingency_percentage}% contingency</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Expanded Reports - Side by Side -->
            <div class="expanded-reports-container">
                <div class="row">
                    ${this.expandedReports.recovery ? `
                        <div class="col-lg-6 mb-4">
                            <div id="recoveryLedgerContainer">
                                ${this.reportGenerator.generateRecoveryLedger()}
                            </div>
                        </div>
                    ` : ''}

                    ${this.expandedReports.deductions ? `
                        <div class="col-lg-6 mb-4">
                            <div id="deductionsReportContainer">
                                ${this.reportGenerator.generateDeductionsReport()}
                            </div>
                        </div>
                    ` : ''}

                    ${this.expandedReports.mahler ? `
                        <div class="col-lg-6 mb-4">
                            <div id="mahlerReportContainer">
                                ${this.reportGenerator.generateMahlerReport()}
                            </div>
                        </div>
                    ` : ''}

                    ${this.expandedReports.hamm ? `
                        <div class="col-lg-6 mb-4">
                            <div id="hammReportContainer">
                                ${this.reportGenerator.generateHammReport()}
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- Recommendation -->
            ${this.calculations.recommended_method ? `
                <div class="alert alert-info">
                    <strong>Recommended Method:</strong> ${this.calculations.recommended_method === 'mahler' ? 'Mahler' : 'Hamm'} Method
                    provides the best outcome for the client (${formatCurrency(this.calculations.attorney_fees[this.calculations.recommended_method].client_net)}).
                </div>
            ` : ''}
        `;

        container.innerHTML = summaryHTML;
    }

    /**
     * Expand all reports
     */
    expandAllReports() {
        this.expandedReports.recovery = true;
        this.expandedReports.deductions = true;
        this.expandedReports.mahler = true;
        this.expandedReports.hamm = true;
        this.updateSettlementSummary();
    }

    /**
     * Collapse all reports
     */
    collapseAllReports() {
        this.expandedReports.recovery = false;
        this.expandedReports.deductions = false;
        this.expandedReports.mahler = false;
        this.expandedReports.hamm = false;
        this.updateSettlementSummary();
    }

    /**
     * Toggle Mahler report
     */
    toggleMahlerReport() {
        this.expandedReports.mahler = !this.expandedReports.mahler;
        const container = document.getElementById('mahlerReportContainer');
        if (container) {
            if (this.expandedReports.mahler) {
                container.classList.add('show');
            } else {
                container.classList.remove('show');
            }
        }
        this.updateSettlementSummary();
    }

    /**
     * Toggle Hamm report
     */
    toggleHammReport() {
        this.expandedReports.hamm = !this.expandedReports.hamm;
        const container = document.getElementById('hammReportContainer');
        if (container) {
            if (this.expandedReports.hamm) {
                container.classList.add('show');
            } else {
                container.classList.remove('show');
            }
        }
        this.updateSettlementSummary();
    }

    /**
     * Toggle Recovery ledger
     */
    toggleRecoveryLedger() {
        this.expandedReports.recovery = !this.expandedReports.recovery;
        const container = document.getElementById('recoveryLedgerContainer');
        if (container) {
            if (this.expandedReports.recovery) {
                container.classList.add('show');
            } else {
                container.classList.remove('show');
            }
        }
        this.updateSettlementSummary();
    }

    /**
     * Toggle Deductions report
     */
    toggleDeductionsReport() {
        this.expandedReports.deductions = !this.expandedReports.deductions;
        const container = document.getElementById('deductionsReportContainer');
        if (container) {
            if (this.expandedReports.deductions) {
                container.classList.add('show');
            } else {
                container.classList.remove('show');
            }
        }
        this.updateSettlementSummary();
    }

    /**
     * Save draft
     */
    async saveDraft(draftName = 'Auto-save', silent = false) {
        // Collect current data
        this.collectData();

        try {
            const result = await this.dataManager.saveDraft(this.caseId, draftName, this.data);
            if (result && result.success) {
                // Mark as saved
                this.hasUnsavedChanges = false;

                if (!silent) {
                    this.showNotification('Saved successfully', 'success');
                }
            }
        } catch (error) {
            console.error('Error saving draft:', error);
            if (!silent) {
                this.showNotification('Error saving draft', 'error');
            }
        }
    }

    /**
     * Export data
     */
    exportData() {
        this.collectData();

        const dataStr = JSON.stringify(this.data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `case-${this.caseId}-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully', 'success');
    }


    /**
     * Show notification
     */
    showNotification(message, type = 'info') {
        // Simple alert for now, can be enhanced with toast notifications
        console.log(`[${type}] ${message}`);
    }
}

// Utility function
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount || 0);
}

// Export for use in HTML
window.SettlementCalculator = SettlementCalculator;
window.formatCurrency = formatCurrency;
