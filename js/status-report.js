/**
 * Status Report Module
 * Handles case status tracking with timeline and dates - focused on negotiation tracking
 */

class StatusReportModule {
    constructor(calculator) {
        this.calculator = calculator;
        this.statusData = {
            currentStatus: 'open',
            caseOpenedDate: null,
            treatingStartDate: null,
            treatingEndDate: null,
            billingStartDate: null,
            billingEndDate: null,
            negotiationStartDate: null,
            topOfferDate: null,
            finalOfferDate: null,
            filedDate: null,
            negotiationOffers: [],
            settlementReachedDate: null,
            settlementFinalizedDate: null,
            paymentExpectedDate: null,
            paymentReceivedDate: null,
            notes: ''
        };
    }

    /**
     * Initialize the status report module
     */
    init() {
        this.loadStatusData();
        this.render();
        this.attachEventListeners();
    }

    /**
     * Load status data from calculator data
     */
    loadStatusData() {
        if (this.calculator.data.status_report) {
            this.statusData = { ...this.statusData, ...this.calculator.data.status_report };
        }

		// Initialize from case status if available, but only when currentStatus is not set
		if (!this.statusData.currentStatus && this.calculator.data.status) {
			this.statusData.currentStatus = this.calculator.data.status;
		}

        // If no case opened date, set it to case creation date
        if (!this.statusData.caseOpenedDate && this.calculator.data.created_at) {
            this.statusData.caseOpenedDate = this.calculator.data.created_at.split(' ')[0];
        }

        // Ensure arrays exist
        if (!this.statusData.negotiationMilestones) {
            this.statusData.negotiationMilestones = [];
        }
        if (!this.statusData.negotiationOffers) {
            this.statusData.negotiationOffers = [];
        }
    }

    /**
     * Render the status report UI
     */
    render() {
        const container = document.getElementById('status-report');
        if (!container) return;

        const progressPercentage = this.calculateProgress();

        container.innerHTML = `
            <div class="status-report-container">
                <div class="status-header">
                    <h2 class="module-title" style="color: white !important;">Case Status & Timeline</h2>
                    <div class="d-flex align-items-center gap-3">
                        <div class="zoom-controls">
                            <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
                        </div>
                        <div class="status-badge status-badge-${this.statusData.currentStatus}">
                            ${this.getStatusLabel()}
                        </div>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div class="progress-section">
                    <div class="progress-bar-container">
                        <div class="progress-bar-fill" style="width: ${progressPercentage}%"></div>
                    </div>
                    <div class="progress-steps">
                        <div class="progress-step ${this.getStepClass('open')}">
                            <div class="step-circle">1</div>
                            <div class="step-label">Case Opened</div>
                            ${this.statusData.caseOpenedDate ? `<div class="step-date">${this.formatDate(this.statusData.caseOpenedDate)}</div>` : ''}
                        </div>
                        <div class="progress-step ${this.getStepClass('treating')}">
                            <div class="step-circle">2</div>
                            <div class="step-label">Treating</div>
                            ${this.statusData.treatingStartDate ? `<div class="step-date">${this.formatDate(this.statusData.treatingStartDate)}</div>` : ''}
                        </div>
                        <div class="progress-step ${this.getStepClass('billing')}">
                            <div class="step-circle">3</div>
                            <div class="step-label">Billing</div>
                            ${this.statusData.billingStartDate ? `<div class="step-date">${this.formatDate(this.statusData.billingStartDate)}</div>` : ''}
                        </div>
                        <div class="progress-step ${this.getStepClass('negotiating')}">
                            <div class="step-circle">4</div>
                            <div class="step-label">Negotiating</div>
                            ${this.statusData.negotiationStartDate ? `<div class="step-date">${this.formatDate(this.statusData.negotiationStartDate)}</div>` : ''}
                        </div>
                        <div class="progress-step ${this.getStepClass('settled')}">
                            <div class="step-circle">5</div>
                            <div class="step-label">Settled</div>
                            ${this.statusData.settlementReachedDate ? `<div class="step-date">${this.formatDate(this.statusData.settlementReachedDate)}</div>` : ''}
                        </div>
                    </div>
                </div>

                <!-- Quick Stats -->
                <div class="quick-stats">
                    <div class="stat-card">
                        <div class="stat-content">
                            <div class="stat-label">Days Open</div>
                            <div class="stat-value">${this.calculateDaysOpen()}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-content">
                            <div class="stat-label">In Negotiation</div>
                            <div class="stat-value">${this.calculateNegotiationDays()}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-content">
                            <div class="stat-label">Offer Events</div>
                            <div class="stat-value">${this.statusData.negotiationOffers.length}</div>
                        </div>
                    </div>
                    <div class="stat-card stat-card-status">
                        <div class="stat-content">
                            <div class="stat-label">Current Status</div>
                            <div class="stat-value-text">${this.getStatusLabel()}</div>
                        </div>
                    </div>
                </div>

                <!-- Main Timeline Cards -->
                <div class="timeline-cards">
                    <!-- 01. Case Opening Card -->
                    <div class="timeline-card collapsed ${this.getCardClass01()}" data-card="case-opened">
                        <div class="card-header-section accordion-header">
                            <div class="card-step-indicator">01</div>
                            <div class="card-header-text">
                                <h3 class="card-title">Case Opened</h3>
                                <p class="card-subtitle">Case opening and initial setup</p>
                            </div>
                            ${this.statusData.caseOpenedDate ? `
                                <div class="card-header-dates">
                                    <span class="header-date-item"><strong>Opened:</strong> ${this.formatDate(this.statusData.caseOpenedDate)}</span>
                                </div>
                            ` : ''}
                            <button class="accordion-toggle" aria-label="Toggle section">
                                <svg class="accordion-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                                    <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <div class="card-content accordion-content">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Date Case Opened</label>
                                    <input type="date" class="form-control" id="caseOpenedDate"
                                           value="${this.statusData.caseOpenedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            ${this.statusData.caseOpenedDate ? `
                                <div class="timeline-info">
                                    <span class="info-badge">
                                        Case opened ${this.formatDateRelative(this.statusData.caseOpenedDate)}
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- 02. Treating Card -->
                    <div class="timeline-card collapsed ${this.getCardClass02()}" data-card="treating">
                        <div class="card-header-section accordion-header">
                            <div class="card-step-indicator">02</div>
                            <div class="card-header-text">
                                <h3 class="card-title">Treating</h3>
                                <p class="card-subtitle">Medical treatment and recovery period</p>
                            </div>
                            ${this.statusData.treatingStartDate || this.statusData.treatingEndDate ? `
                                <div class="card-header-dates">
                                    ${this.statusData.treatingStartDate ? `<span class="header-date-item"><strong>Start:</strong> ${this.formatDate(this.statusData.treatingStartDate)}</span>` : ''}
                                    ${this.statusData.treatingEndDate ? `<span class="header-date-item"><strong>End:</strong> ${this.formatDate(this.statusData.treatingEndDate)}</span>` : ''}
                                </div>
                            ` : ''}
                            <button class="accordion-toggle" aria-label="Toggle section">
                                <svg class="accordion-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                                    <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <div class="card-content accordion-content">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Treatment Start Date</label>
                                    <input type="date" class="form-control" id="treatingStartDate"
                                           value="${this.statusData.treatingStartDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Treatment End Date</label>
                                    <input type="date" class="form-control" id="treatingEndDate"
                                           value="${this.statusData.treatingEndDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            ${this.statusData.treatingStartDate ? `
                                <div class="timeline-info">
                                    <span class="info-badge">
                                        Treatment started ${this.formatDateRelative(this.statusData.treatingStartDate)}
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- 03. Billing Card -->
                    <div class="timeline-card collapsed ${this.getCardClass03()}" data-card="billing">
                        <div class="card-header-section accordion-header">
                            <div class="card-step-indicator">03</div>
                            <div class="card-header-text">
                                <h3 class="card-title">Billing</h3>
                                <p class="card-subtitle">Medical bills collection and review</p>
                            </div>
                            ${this.statusData.billingStartDate || this.statusData.billingEndDate ? `
                                <div class="card-header-dates">
                                    ${this.statusData.billingStartDate ? `<span class="header-date-item"><strong>Start:</strong> ${this.formatDate(this.statusData.billingStartDate)}</span>` : ''}
                                    ${this.statusData.billingEndDate ? `<span class="header-date-item"><strong>End:</strong> ${this.formatDate(this.statusData.billingEndDate)}</span>` : ''}
                                </div>
                            ` : ''}
                            <button class="accordion-toggle" aria-label="Toggle section">
                                <svg class="accordion-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                                    <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <div class="card-content accordion-content">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Billing Start Date</label>
                                    <input type="date" class="form-control" id="billingStartDate"
                                           value="${this.statusData.billingStartDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Billing End Date</label>
                                    <input type="date" class="form-control" id="billingEndDate"
                                           value="${this.statusData.billingEndDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            ${this.statusData.billingStartDate ? `
                                <div class="timeline-info">
                                    <span class="info-badge">
                                        Billing started ${this.formatDateRelative(this.statusData.billingStartDate)}
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- 04. Negotiation Card -->
                    <div class="timeline-card collapsed ${this.getCardClass04()}" data-card="negotiating">
                        <div class="card-header-section accordion-header">
                            <div class="card-step-indicator">04</div>
                            <div class="card-header-text">
                                <h3 class="card-title">Negotiating</h3>
                                <p class="card-subtitle">Settlement discussions and key milestones</p>
                            </div>
                            ${this.statusData.negotiationStartDate || this.statusData.topOfferDate || this.statusData.finalOfferDate || this.statusData.filedDate ? `
                                <div class="card-header-dates">
                                    ${this.statusData.negotiationStartDate ? `<span class="header-date-item"><strong>Started:</strong> ${this.formatDate(this.statusData.negotiationStartDate)}</span>` : ''}
                                    ${this.statusData.topOfferDate ? `<span class="header-date-item"><strong>TOP Offer:</strong> ${this.formatDate(this.statusData.topOfferDate)}</span>` : ''}
                                    ${this.statusData.finalOfferDate ? `<span class="header-date-item"><strong>Final Offer:</strong> ${this.formatDate(this.statusData.finalOfferDate)}</span>` : ''}
                                    ${this.statusData.filedDate ? `<span class="header-date-item"><strong>Filed:</strong> ${this.formatDate(this.statusData.filedDate)}</span>` : ''}
                                </div>
                            ` : ''}
                            <button class="accordion-toggle" aria-label="Toggle section">
                                <svg class="accordion-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                                    <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <div class="card-content accordion-content">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Negotiation Start Date</label>
                                    <input type="date" class="form-control" id="negotiationStartDate"
                                           value="${this.statusData.negotiationStartDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">TOP Offer Date</label>
                                    <input type="date" class="form-control" id="topOfferDate"
                                           value="${this.statusData.topOfferDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Final Offer Date</label>
                                    <input type="date" class="form-control" id="finalOfferDate"
                                           value="${this.statusData.finalOfferDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Filed Date</label>
                                    <input type="date" class="form-control" id="filedDate"
                                           value="${this.statusData.filedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>

                            ${this.statusData.negotiationStartDate ? `
                                <div class="timeline-info">
                                    <span class="info-badge">
                                        ${this.calculateNegotiationDays()} days ${this.statusData.currentStatus === 'settled' ? 'in negotiation' : 'ongoing'}
                                    </span>
                                </div>
                            ` : ''}

                            <!-- Offers -->
                            <div class="offers-accordion-section">
                                ${this.renderOffersAccordion()}
                            </div>
                        </div>
                    </div>

                    <!-- 05. Settlement Card -->
                    <div class="timeline-card collapsed ${this.getCardClass05()}" data-card="settled">
                        <div class="card-header-section accordion-header">
                            <div class="card-step-indicator">05</div>
                            <div class="card-header-text">
                                <h3 class="card-title">Settled</h3>
                                <p class="card-subtitle">Final agreement and payment processing</p>
                            </div>
                            ${this.statusData.settlementReachedDate || this.statusData.settlementFinalizedDate || this.statusData.paymentExpectedDate || this.statusData.paymentReceivedDate ? `
                                <div class="card-header-dates">
                                    ${this.statusData.settlementReachedDate ? `<span class="header-date-item"><strong>Reached:</strong> ${this.formatDate(this.statusData.settlementReachedDate)}</span>` : ''}
                                    ${this.statusData.settlementFinalizedDate ? `<span class="header-date-item"><strong>Finalized:</strong> ${this.formatDate(this.statusData.settlementFinalizedDate)}</span>` : ''}
                                    ${this.statusData.paymentExpectedDate ? `<span class="header-date-item"><strong>Expected:</strong> ${this.formatDate(this.statusData.paymentExpectedDate)}</span>` : ''}
                                    ${this.statusData.paymentReceivedDate ? `<span class="header-date-item"><strong>Received:</strong> ${this.formatDate(this.statusData.paymentReceivedDate)}</span>` : ''}
                                </div>
                            ` : ''}
                            <button class="accordion-toggle" aria-label="Toggle section">
                                <svg class="accordion-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                                    <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <div class="card-content accordion-content">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Settlement Reached Date</label>
                                    <input type="date" class="form-control" id="settlementReachedDate"
                                           value="${this.statusData.settlementReachedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Settlement Finalized Date</label>
                                    <input type="date" class="form-control" id="settlementFinalizedDate"
                                           value="${this.statusData.settlementFinalizedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Payment Expected Date</label>
                                    <input type="date" class="form-control" id="paymentExpectedDate"
                                           value="${this.statusData.paymentExpectedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Payment Received Date</label>
                                    <input type="date" class="form-control" id="paymentReceivedDate"
                                           value="${this.statusData.paymentReceivedDate || ''}" />
                                    <small class="form-text text-muted">Click the calendar icon to select a date</small>
                                </div>
                            </div>
                            ${this.statusData.settlementReachedDate ? `
                                <div class="timeline-info">
                                    <span class="info-badge success">
                                        Settlement finalized ${this.formatDateRelative(this.statusData.settlementReachedDate)}
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>

                <!-- Notes Section -->
                <div class="notes-section">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Case Notes</h5>
                            <textarea class="form-control notes-textarea" id="caseNotes"
                                      placeholder="Add any important notes about the case progress..."
                                      rows="4">${this.statusData.notes || ''}</textarea>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Render milestones list
     */
    renderMilestones() {
        if (!this.statusData.negotiationMilestones || this.statusData.negotiationMilestones.length === 0) {
            return '<div class="no-milestones">No events recorded</div>';
        }

        return this.statusData.negotiationMilestones
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((milestone, index) => `
                <div class="milestone-item">
                    <div class="milestone-marker"></div>
                    <div class="milestone-date">${this.formatDate(milestone.date)}</div>
                    <div class="milestone-content">
                        <div class="milestone-title">${milestone.title}</div>
                        ${milestone.description ? `<div class="milestone-description">${milestone.description}</div>` : ''}
                    </div>
                    <button class="btn-delete-milestone" data-index="${index}" title="Remove event">
                        ×
                    </button>
                </div>
            `).join('');
    }

    /**
     * Render offers accordion
     */
    renderOffersAccordion() {
        const offers = this.statusData.negotiationOffers || [];
        const sortedOffers = offers.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Determine which offer type should be open
        let targetType = null;
        if (this.statusData.finalOfferDate) {
            targetType = 'Final Offer';
        } else if (this.statusData.topOfferDate) {
            targetType = 'Top Offer';
        }

        return sortedOffers.map((offer, index) => {
            return `
            <div class="offer-accordion-item collapsed" data-offer-index="${index}">
                <div class="offer-accordion-header">
                    <div class="offer-summary">
                        <div class="offer-summary-left">
                            <span class="offer-party-badge ${offer.party.toLowerCase()}">${offer.party}</span>
                            <span class="offer-type">${offer.type}</span>
                        </div>
                        <div class="offer-summary-right">
                            <span class="offer-amount">$${this.formatCurrency(offer.amount)}</span>
                            <span class="offer-date">${this.formatDate(offer.date)}</span>
                        </div>
                    </div>
                    <button class="offer-accordion-toggle" aria-label="Toggle offer details">
                        <svg class="accordion-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                            <path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </div>
                <div class="offer-accordion-content">
                    <div class="offer-details">
                        <div class="offer-detail-row">
                            <span class="offer-detail-label">Party:</span>
                            <span class="offer-detail-value">${offer.party}</span>
                        </div>
                        <div class="offer-detail-row">
                            <span class="offer-detail-label">Type:</span>
                            <span class="offer-detail-value">${offer.type}</span>
                        </div>
                        <div class="offer-detail-row">
                            <span class="offer-detail-label">Amount:</span>
                            <span class="offer-detail-value">$${this.formatCurrency(offer.amount)}</span>
                        </div>
                        <div class="offer-detail-row">
                            <span class="offer-detail-label">Date:</span>
                            <span class="offer-detail-value">${this.formatDate(offer.date)}</span>
                        </div>
                        ${offer.note ? `
                            <div class="offer-detail-row">
                                <span class="offer-detail-label">Note:</span>
                                <span class="offer-detail-value">${offer.note}</span>
                            </div>
                        ` : ''}
                        <div class="offer-actions">
                            <button class="btn-delete-offer" data-index="${index}" title="Remove offer">
                                Delete Offer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    /**
     * Render offers list (legacy - keeping for compatibility)
     */
    renderOffers() {
        if (!this.statusData.negotiationOffers || this.statusData.negotiationOffers.length === 0) {
            return '<div class="no-milestones">No offers recorded</div>';
        }

        return this.statusData.negotiationOffers
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((offer, index) => `
                <div class="milestone-item">
                    <div class="milestone-marker"></div>
                    <div class="milestone-date">${this.formatDate(offer.date)}</div>
                    <div class="milestone-content">
                        <div class="milestone-title">${offer.type}: $${this.formatCurrency(offer.amount)}</div>
                        ${offer.party ? `<div class="milestone-description">Party: ${offer.party}</div>` : ''}
                        ${offer.note ? `<div class="milestone-description">${offer.note}</div>` : ''}
                    </div>
                    <button class="btn-delete-milestone" data-index="${index}" data-type="offer" title="Remove offer">
                        ×
                    </button>
                </div>
            `).join('');
    }

    /**
     * Format currency
     */
    formatCurrency(amount) {
        if (!amount) return '0.00';
        return parseFloat(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    /**
     * Get card class for Case Opened (01)
     */
    getCardClass01() {
        if (this.statusData.caseOpenedDate) return 'status-blue';
        return '';
    }

    /**
     * Get card class for Treating (02)
     */
    getCardClass02() {
        if (this.statusData.treatingEndDate) return 'status-blue';
        if (this.statusData.treatingStartDate) return 'status-orange';
        return '';
    }

    /**
     * Get card class for Billing (03)
     */
    getCardClass03() {
        if (this.statusData.billingEndDate) return 'status-blue';
        if (this.statusData.billingStartDate) return 'status-orange';
        return '';
    }

    /**
     * Get card class for Negotiating (04)
     */
    getCardClass04() {
        if (this.statusData.filedDate) return 'status-red';
        if (this.statusData.finalOfferDate) return 'status-purple';
        if (this.statusData.topOfferDate) return 'status-yellow';
        if (this.statusData.negotiationStartDate) return 'status-orange';
        return '';
    }

    /**
     * Get card class for Settled (05)
     */
    getCardClass05() {
        if (this.statusData.settlementFinalizedDate) return 'status-green';
        if (this.statusData.settlementReachedDate) return 'status-orange';
        return '';
    }

    /**
     * Calculate progress percentage
     */
    calculateProgress() {
        if (this.statusData.currentStatus === 'settled') return 100;
        if (this.statusData.currentStatus === 'negotiating') return 80;
        if (this.statusData.currentStatus === 'billing') return 60;
        if (this.statusData.currentStatus === 'treating') return 40;
        if (this.statusData.currentStatus === 'open') return 20;
        return 0;
    }

    /**
     * Get step class based on current status
     */
    getStepClass(step) {
        // Use the same date-based logic as timeline cards
        switch(step) {
            case 'open':
                return this.getCardClass01();
            case 'treating':
                return this.getCardClass02();
            case 'billing':
                return this.getCardClass03();
            case 'negotiating':
                return this.getCardClass04();
            case 'settled':
                return this.getCardClass05();
            default:
                return '';
        }
    }

    /**
     * Calculate days open
     */
    calculateDaysOpen() {
        if (!this.statusData.caseOpenedDate) return '-';

        const startDate = new Date(this.statusData.caseOpenedDate);
        const endDate = this.statusData.settlementReachedDate
            ? new Date(this.statusData.settlementReachedDate)
            : new Date();

        const days = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));

        // If date is in the future or invalid, return 0
        if (days < 0 || isNaN(days)) return 0;

        return days;
    }

    /**
     * Calculate negotiation days
     */
    calculateNegotiationDays() {
        if (!this.statusData.negotiationStartDate) return '-';

        const startDate = new Date(this.statusData.negotiationStartDate);
        const endDate = this.statusData.settlementReachedDate
            ? new Date(this.statusData.settlementReachedDate)
            : new Date();

        const days = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
        return days;
    }

    /**
     * Get status label
     */
    getStatusLabel() {
        const labels = {
            'open': 'Queued',
            'in_progress': 'In Progress',
            'litigation': 'Litigation',
            'settled': 'Settled'
        };
        return labels[this.statusData.currentStatus] || 'Queued';
    }

    /**
     * Format date
     */
    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    /**
     * Format date relative to now
     */
    formatDateRelative(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const days = Math.floor((now - date) / (1000 * 60 * 60 * 24));

        // Handle future dates
        if (days < 0) {
            const futureDays = Math.abs(days);
            if (futureDays === 0) return 'today';
            if (futureDays === 1) return 'tomorrow';
            if (futureDays < 7) return `in ${futureDays} days`;
            if (futureDays < 30) return `in ${Math.floor(futureDays / 7)} weeks`;
            if (futureDays < 365) return `in ${Math.floor(futureDays / 30)} months`;
            return `in ${Math.floor(futureDays / 365)} years`;
        }

        // Handle past dates
        if (days === 0) return 'today';
        if (days === 1) return 'yesterday';
        if (days < 7) return `${days} days ago`;
        if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
        if (days < 365) return `${Math.floor(days / 30)} months ago`;
        return `${Math.floor(days / 365)} years ago`;
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Accordion toggle functionality
        const accordionHeaders = document.querySelectorAll('.accordion-header');
        accordionHeaders.forEach(header => {
            const toggleBtn = header.querySelector('.accordion-toggle');
            if (toggleBtn) {
                toggleBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const card = header.closest('.timeline-card');
                    this.toggleAccordion(card);
                });
            }

            // Also make the entire header clickable
            header.addEventListener('click', (e) => {
                // Don't toggle if clicking on the toggle button itself
                if (e.target.closest('.accordion-toggle')) return;
                const card = header.closest('.timeline-card');
                this.toggleAccordion(card);
            });
        });

        // Date input changes
        const dateInputs = [
            'caseOpenedDate',
            'treatingStartDate', 'treatingEndDate',
            'billingStartDate', 'billingEndDate',
            'negotiationStartDate', 'topOfferDate', 'finalOfferDate', 'filedDate',
            'settlementReachedDate', 'settlementFinalizedDate',
            'paymentExpectedDate', 'paymentReceivedDate'
        ];

        dateInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                const handleDateChange = (e) => {
                    this.statusData[inputId] = e.target.value;
                    this.updateStatus();
                    this.saveStatusData();
                    this.updateProgressBar();
                    this.updateStatusDisplay();
                    this.updateTimelineCards();
                };

                // Handle both change (when blur) and input (when typing)
                input.addEventListener('change', handleDateChange);

                // Handle Enter key press
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        input.blur(); // Trigger blur to save
                        handleDateChange(e);
                    }
                });
            }
        });

        // Notes textarea
        const notesTextarea = document.getElementById('caseNotes');
        if (notesTextarea) {
            notesTextarea.addEventListener('input', (e) => {
                this.statusData.notes = e.target.value;
                this.saveStatusData();
            });
        }

        // Add milestone button
        const addMilestoneBtn = document.getElementById('addMilestoneBtn');
        if (addMilestoneBtn) {
            addMilestoneBtn.addEventListener('click', () => {
                this.showAddMilestoneDialog();
            });
        }


        // Delete milestone/offer buttons
        document.querySelectorAll('.btn-delete-milestone').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                const type = e.currentTarget.dataset.type;
                if (type === 'offer') {
                    this.deleteOffer(index);
                } else {
                    this.deleteMilestone(index);
                }
            });
        });

        // Offer accordion toggle functionality
        document.querySelectorAll('.offer-accordion-header').forEach(header => {
            header.addEventListener('click', (e) => {
                // Don't toggle if clicking on the toggle button itself
                if (e.target.closest('.offer-accordion-toggle')) return;

                const accordionItem = header.closest('.offer-accordion-item');
                accordionItem.classList.toggle('collapsed');
            });

            // Handle toggle button separately
            const toggleBtn = header.querySelector('.offer-accordion-toggle');
            if (toggleBtn) {
                toggleBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const accordionItem = header.closest('.offer-accordion-item');
                    accordionItem.classList.toggle('collapsed');
                });
            }
        });

        // Delete offer buttons (new accordion version)
        document.querySelectorAll('.btn-delete-offer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                this.deleteOffer(index);
            });
        });
    }

    /**
     * Update status based on dates
     */
    updateStatus() {
        let newStatus = 'open';

        if (this.statusData.settlementReachedDate) {
            newStatus = 'settled';
        } else if (this.statusData.filedDate) {
            newStatus = 'litigation';
        } else if (this.statusData.negotiationStartDate || this.statusData.billingStartDate || this.statusData.treatingStartDate) {
            newStatus = 'in_progress';
        } else if (this.statusData.caseOpenedDate) {
            newStatus = 'open';
        }

        this.statusData.currentStatus = newStatus;

        // Update case status in database
        this.updateCaseStatus(newStatus);
    }

    /**
     * Update case status in database
     */
    async updateCaseStatus(status) {
        try {
            const response = await fetch('../api/cases.php?action=update-status', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    case_id: this.calculator.caseId,
                    status: status
                })
            });

            if (response.ok) {
                const labels = {
                    'open': 'QUEUED',
                    'in_progress': 'IN PROGRESS',
                    'litigation': 'LITIGATION',
                    'settled': 'SETTLED'
                };

                // Update sidebar badge
                const sidebarBadge = document.querySelector('.case-status-badge');
                if (sidebarBadge) {
                    // Remove all status classes
                    sidebarBadge.classList.remove('status-open', 'status-progress', 'status-litigation', 'status-settled');
                    // Add new status class
                    const badgeClass = status === 'settled' ? 'status-settled' :
                                     (status === 'litigation' ? 'status-litigation' :
                                     (status === 'in_progress' ? 'status-progress' : 'status-open'));
                    sidebarBadge.classList.add(badgeClass);
                    // Update text
                    sidebarBadge.textContent = labels[status] || 'QUEUED';
                }

                // Update top status badge
                const topBadge = document.querySelector('.status-badge');
                if (topBadge) {
                    // Remove all status-badge-* classes
                    topBadge.classList.remove('status-badge-open', 'status-badge-in_progress', 'status-badge-litigation', 'status-badge-treating', 'status-badge-billing', 'status-badge-negotiating', 'status-badge-settled');
                    // Add new status class
                    topBadge.classList.add(`status-badge-${status}`);
                    // Update text
                    topBadge.textContent = labels[status] || 'QUEUED';
                }
            }
        } catch (error) {
            console.error('Failed to update case status:', error);
        }
    }

    /**
     * Update progress bar without full re-render
     */
    updateProgressBar() {
        const progressPercentage = this.calculateProgress();
        const progressFill = document.querySelector('.progress-bar-fill');
        if (progressFill) {
            progressFill.style.width = `${progressPercentage}%`;
        }

        // Update step classes
        const statusOrder = ['open', 'treating', 'billing', 'negotiating', 'settled'];
        statusOrder.forEach(step => {
            const stepElement = document.querySelector(`.progress-step:nth-child(${statusOrder.indexOf(step) + 1})`);
            if (stepElement) {
                stepElement.className = `progress-step ${this.getStepClass(step)}`;
            }
        });
    }

    /**
     * Update status display without full re-render
     */
    updateStatusDisplay() {
        const statusElement = document.querySelector('.stat-value-text');
        if (statusElement) {
            statusElement.textContent = this.getStatusLabel();
        }

        const daysElement = document.querySelector('.stat-value');
        if (daysElement) {
            daysElement.textContent = this.calculateDaysOpen();
        }
    }

    /**
     * Toggle accordion card
     */
    toggleAccordion(card) {
        if (!card) return;

        const isCollapsed = card.classList.contains('collapsed');

        if (isCollapsed) {
            // Expand this card
            card.classList.remove('collapsed');
        } else {
            // Collapse this card
            card.classList.add('collapsed');
        }
    }

    /**
     * Update timeline card classes without full re-render
     */
    updateTimelineCards() {
        // Update card states based on data
        const cards = [
            { selector: '.timeline-card:nth-child(1)', getClass: () => this.getCardClass01(), hasData: this.statusData.caseOpenedDate, dateField: 'caseOpenedDate', textTemplate: (date) => `Case opened ${this.formatDateRelative(date)}` },
            { selector: '.timeline-card:nth-child(2)', getClass: () => this.getCardClass02(), hasData: this.statusData.treatingStartDate, active: this.statusData.currentStatus === 'treating', dateField: 'treatingStartDate', textTemplate: (date) => `Treatment started ${this.formatDateRelative(date)}` },
            { selector: '.timeline-card:nth-child(3)', getClass: () => this.getCardClass03(), hasData: this.statusData.billingStartDate, active: this.statusData.currentStatus === 'billing', dateField: 'billingStartDate', textTemplate: (date) => `Billing started ${this.formatDateRelative(date)}` },
            { selector: '.timeline-card:nth-child(4)', getClass: () => this.getCardClass04(), hasData: this.statusData.negotiationStartDate, active: this.statusData.currentStatus === 'negotiating', dateField: 'negotiationStartDate', textTemplate: (date) => `${this.calculateNegotiationDays()} days ${this.statusData.currentStatus === 'settled' ? 'in negotiation' : 'ongoing'}` },
            { selector: '.timeline-card:nth-child(5)', getClass: () => this.getCardClass05(), hasData: this.statusData.settlementReachedDate, active: this.statusData.currentStatus === 'settled', completed: this.statusData.currentStatus === 'settled', dateField: 'settlementReachedDate', textTemplate: (date) => `Settlement finalized ${this.formatDateRelative(date)}` }
        ];

        cards.forEach(card => {
            const element = document.querySelector(card.selector);
            if (element) {
                // Preserve collapsed state
                const isCollapsed = element.classList.contains('collapsed');

                // Update class but keep collapsed state
                element.className = 'timeline-card';

                // Add color status class from getCardClass functions
                const statusClass = card.getClass();
                if (statusClass) element.classList.add(statusClass);

                if (card.hasData) element.classList.add('has-data');
                if (card.active) element.classList.add('active');
                if (card.completed) element.classList.add('completed');
                if (isCollapsed) element.classList.add('collapsed');

                // Update info-badge text
                const infoBadge = element.querySelector('.info-badge');
                if (infoBadge && card.hasData && card.textTemplate) {
                    infoBadge.textContent = card.textTemplate(this.statusData[card.dateField]);
                }
            }
        });
    }

    /**
     * Show add milestone dialog
     */
    showAddMilestoneDialog() {
        const title = prompt('Event Title (e.g., "Initial Demand Sent"):');
        if (!title) return;

        const description = prompt('Event Description (optional):');
        const date = prompt('Event Date (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);

        if (!date) return;

        this.addMilestone({
            title,
            description: description || '',
            date
        });
    }

    /**
     * Add milestone
     */
    addMilestone(milestone) {
        if (!this.statusData.negotiationMilestones) {
            this.statusData.negotiationMilestones = [];
        }

        this.statusData.negotiationMilestones.push(milestone);
        this.saveStatusData();
        this.render();
        this.attachEventListeners();
    }

    /**
     * Delete milestone
     */
    deleteMilestone(index) {
        if (confirm('Remove this event from the timeline?')) {
            this.statusData.negotiationMilestones.splice(index, 1);
            this.saveStatusData();
            this.render();
            this.attachEventListeners();
        }
    }

    /**
     * Show add offer dialog
     */
    showAddOfferDialog() {
        const modal = document.getElementById('addOfferModal');
        const form = document.getElementById('addOfferForm');

        // Set default date to today
        const dateInput = document.getElementById('offerDate');
        if (dateInput && !dateInput.value) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // Reset form
        form.reset();
        dateInput.value = new Date().toISOString().split('T')[0];

        // Show modal
        modal.style.display = 'flex';

        // Handle form submission
        const handleSubmit = (e) => {
            e.preventDefault();

            // Get selected radio button values
            const offerTypeRadio = document.querySelector('input[name="offerType"]:checked');
            const partyRadio = document.querySelector('input[name="offerParty"]:checked');

            if (!offerTypeRadio || !partyRadio) {
                alert('Please select both Offer Type and Party');
                return;
            }

            const offerData = {
                type: offerTypeRadio.value,
                amount: parseFloat(document.getElementById('offerAmount').value),
                party: partyRadio.value,
                date: document.getElementById('offerDate').value,
                note: document.getElementById('offerNote').value.trim()
            };

            this.addOffer(offerData);
            this.closeOfferModal();

            // Remove event listener
            form.removeEventListener('submit', handleSubmit);
        };

        form.addEventListener('submit', handleSubmit);

        // Handle close buttons
        const closeModal = () => {
            this.closeOfferModal();
            form.removeEventListener('submit', handleSubmit);
        };

        document.getElementById('closeOfferModal').addEventListener('click', closeModal);
        document.getElementById('cancelOfferBtn').addEventListener('click', closeModal);

        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    /**
     * Close offer modal
     */
    closeOfferModal() {
        const modal = document.getElementById('addOfferModal');
        modal.style.display = 'none';

        // Reset form
        document.getElementById('addOfferForm').reset();
    }

    /**
     * Add offer
     */
    addOffer(offer) {
        if (!this.statusData.negotiationOffers) {
            this.statusData.negotiationOffers = [];
        }

        this.statusData.negotiationOffers.push(offer);
        this.saveStatusData();
        this.render();
        this.attachEventListeners();
    }

    /**
     * Delete offer
     */
    deleteOffer(index) {
        if (confirm('Remove this offer?')) {
            this.statusData.negotiationOffers.splice(index, 1);
            this.saveStatusData();
            this.render();
            this.attachEventListeners();
        }
    }

    /**
     * Save status data to calculator
     */
    saveStatusData() {
        this.calculator.data.status_report = this.statusData;

        // Trigger auto-save
        if (this.calculator.autoSaveTimer) {
            clearTimeout(this.calculator.autoSaveTimer);
        }
        this.calculator.autoSaveTimer = setTimeout(() => {
            this.calculator.saveDraft();
        }, 1000);
    }

    /**
     * Get status data for export
     */
    getData() {
        return this.statusData;
    }
}
