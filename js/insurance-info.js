/**
 * Insurance Info Module
 * Displays saved insurance carrier information
 */

class InsuranceInfoManager {
    constructor(caseId) {
        this.caseId = caseId;
        this.carriers = [];
    }

    async init() {
        console.log('[InsuranceInfo] Initializing...');
        await this.loadCarriers();
        this.render();
        console.log('[InsuranceInfo] Initialized with', this.carriers.length, 'carriers');
    }

    async loadCarriers() {
        try {
            console.log('[InsuranceInfo] Loading carriers from API...');
            const response = await fetch('../api/carriers.php?action=list');
            const result = await response.json();
            console.log('[InsuranceInfo] API response:', result);
            if (result && result.success) {
                // Handle both array and data.data structures
                if (Array.isArray(result.data)) {
                    this.carriers = result.data;
                } else if (result.data && Array.isArray(result.data.data)) {
                    this.carriers = result.data.data;
                } else {
                    this.carriers = [];
                }
            } else {
                this.carriers = [];
            }
        } catch (error) {
            console.error('[InsuranceInfo] Error loading carriers:', error);
            this.carriers = [];
        }
    }

    render() {
        console.log('[InsuranceInfo] Rendering...');
        const container = document.getElementById('insurance-info');
        if (!container) {
            console.error('[InsuranceInfo] Container not found!');
            return;
        }

        let html = `
            <div class="insurance-info-container">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h4>Insurance Carrier Management</h4>
                    <button class="btn btn-primary btn-sm" id="addNewCarrierBtn">
                        + Add New Carrier
                    </button>
                </div>

                <!-- Search and Filter -->
                <div class="row mb-3">
                    <div class="col-md-6">
                        <input type="text" class="form-control" id="carrierSearchInput" placeholder="Search carriers...">
                    </div>
                    <div class="col-md-3">
                        <select class="form-select" id="carrierTypeFilter">
                            <option value="">All Types</option>
                            <option value="auto">Auto</option>
                            <option value="health">Health</option>
                            <option value="property">Property</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>

                <!-- Carriers Table -->
                <div class="table-responsive" id="carriersTableContainer">
                    ${this.renderCarriersTable()}
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Add event listeners
        this.attachEventListeners();
    }

    renderCarriersTable() {
        if (this.carriers.length === 0) {
            return `
                <div class="alert alert-info">
                    <p class="mb-0">No insurance carriers saved yet.</p>
                    <p class="mb-0 small mt-2">Click "Add New Carrier" to create one, or save carriers from the Insurance module.</p>
                </div>
            `;
        }

        let html = `
            <table class="table table-hover table-striped">
                <thead>
                    <tr>
                        <th>Carrier Name</th>
                        <th>Type</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Address</th>
                        <th width="150">Actions</th>
                    </tr>
                </thead>
                <tbody id="carriersTableBody">
        `;

        this.carriers.forEach(carrier => {
            html += `
                <tr data-carrier-id="${carrier.id}">
                    <td><strong>${this.escapeHtml(carrier.carrier_name)}</strong></td>
                    <td><span class="badge bg-secondary">${this.escapeHtml(carrier.carrier_type || 'N/A')}</span></td>
                    <td>${this.escapeHtml(carrier.phone || 'N/A')}</td>
                    <td>${this.escapeHtml(carrier.email || 'N/A')}</td>
                    <td>${this.escapeHtml(carrier.address || 'N/A')}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-carrier-btn" data-carrier-id="${carrier.id}">
                            View
                        </button>
                        <button class="btn btn-sm btn-outline-secondary edit-carrier-btn" data-carrier-id="${carrier.id}">
                            Edit
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        return html;
    }

    attachEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('carrierSearchInput');
        const typeFilter = document.getElementById('carrierTypeFilter');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterCarriers());
        }

        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterCarriers());
        }

        // Add new carrier button
        const addBtn = document.getElementById('addNewCarrierBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddCarrierModal());
        }

        // View and Edit buttons
        document.querySelectorAll('.view-carrier-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const carrierId = parseInt(btn.dataset.carrierId);
                this.showCarrierDetails(carrierId);
            });
        });

        document.querySelectorAll('.edit-carrier-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const carrierId = parseInt(btn.dataset.carrierId);
                this.showEditCarrierModal(carrierId);
            });
        });
    }

    filterCarriers() {
        const searchTerm = document.getElementById('carrierSearchInput').value.toLowerCase();
        const typeFilter = document.getElementById('carrierTypeFilter').value;

        const rows = document.querySelectorAll('#carriersTableBody tr');
        rows.forEach(row => {
            const carrierId = parseInt(row.dataset.carrierId);
            const carrier = this.carriers.find(c => c.id === carrierId);

            if (!carrier) {
                row.style.display = 'none';
                return;
            }

            const matchesSearch = !searchTerm ||
                (carrier.carrier_name && carrier.carrier_name.toLowerCase().includes(searchTerm)) ||
                (carrier.phone && carrier.phone.toLowerCase().includes(searchTerm)) ||
                (carrier.email && carrier.email.toLowerCase().includes(searchTerm)) ||
                (carrier.address && carrier.address.toLowerCase().includes(searchTerm));

            const matchesType = !typeFilter || carrier.carrier_type === typeFilter;

            row.style.display = (matchesSearch && matchesType) ? '' : 'none';
        });
    }

    async showCarrierDetails(carrierId) {
        try {
            const response = await fetch(`../api/carriers.php?action=get&id=${carrierId}`);
            const result = await response.json();
            if (result && result.success && result.data) {
                this.renderCarrierModal(result.data);
            }
        } catch (error) {
            console.error('Error loading carrier details:', error);
            alert('Failed to load carrier details');
        }
    }

    renderCarrierModal(carrier) {
        const modalHtml = `
            <div class="modal fade" id="carrierDetailModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${this.escapeHtml(carrier.carrier_name)}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6 class="text-muted">Basic Information</h6>
                                    <table class="table table-sm">
                                        <tr>
                                            <th width="40%">Type:</th>
                                            <td>${this.escapeHtml(carrier.carrier_type || 'N/A')}</td>
                                        </tr>
                                        <tr>
                                            <th>Phone:</th>
                                            <td>${this.escapeHtml(carrier.phone || 'N/A')}</td>
                                        </tr>
                                        <tr>
                                            <th>Fax:</th>
                                            <td>${this.escapeHtml(carrier.fax || 'N/A')}</td>
                                        </tr>
                                        <tr>
                                            <th>Email:</th>
                                            <td>${carrier.email ? `<a href="mailto:${this.escapeHtml(carrier.email)}">${this.escapeHtml(carrier.email)}</a>` : 'N/A'}</td>
                                        </tr>
                                        <tr>
                                            <th>Address:</th>
                                            <td>${this.escapeHtml(carrier.address || 'N/A')}</td>
                                        </tr>
                                        ${carrier.city || carrier.state || carrier.zip ? `
                                        <tr>
                                            <th>City/State/Zip:</th>
                                            <td>${this.escapeHtml([carrier.city, carrier.state, carrier.zip].filter(Boolean).join(', '))}</td>
                                        </tr>
                                        ` : ''}
                                    </table>
                                </div>
                                <div class="col-md-6">
                                    <h6 class="text-muted">Claims Information</h6>
                                    <table class="table table-sm">
                                        <tr>
                                            <th width="40%">Claims Phone:</th>
                                            <td>${this.escapeHtml(carrier.claims_phone || 'N/A')}</td>
                                        </tr>
                                        <tr>
                                            <th>Claims Fax:</th>
                                            <td>${this.escapeHtml(carrier.claims_fax || 'N/A')}</td>
                                        </tr>
                                        <tr>
                                            <th>Claims Email:</th>
                                            <td>${carrier.claims_email ? `<a href="mailto:${this.escapeHtml(carrier.claims_email)}">${this.escapeHtml(carrier.claims_email)}</a>` : 'N/A'}</td>
                                        </tr>
                                        ${carrier.website ? `
                                        <tr>
                                            <th>Website:</th>
                                            <td><a href="${this.escapeHtml(carrier.website)}" target="_blank">${this.escapeHtml(carrier.website)}</a></td>
                                        </tr>
                                        ` : ''}
                                    </table>
                                </div>
                            </div>
                            ${carrier.notes ? `
                            <div class="row mt-3">
                                <div class="col-12">
                                    <h6 class="text-muted">Notes</h6>
                                    <p class="small">${this.escapeHtml(carrier.notes)}</p>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('carrierDetailModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('carrierDetailModal'));
        modal.show();

        // Clean up modal after it's hidden
        document.getElementById('carrierDetailModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    showAddCarrierModal() {
        this.showCarrierFormModal(null);
    }

    async showEditCarrierModal(carrierId) {
        try {
            const response = await fetch(`../api/carriers.php?action=get&id=${carrierId}`);
            const result = await response.json();
            if (result && result.success && result.data) {
                this.showCarrierFormModal(result.data);
            }
        } catch (error) {
            console.error('Error loading carrier:', error);
            alert('Failed to load carrier details');
        }
    }

    showCarrierFormModal(carrier) {
        const isEdit = carrier !== null;
        const modalTitle = isEdit ? 'Edit Carrier' : 'Add New Carrier';

        const modalHtml = `
            <div class="modal fade" id="carrierFormModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${modalTitle}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="carrierForm">
                                <input type="hidden" id="carrier_id" value="${carrier?.id || ''}">

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Carrier Name *</label>
                                        <input type="text" class="form-control" id="carrier_name" value="${this.escapeHtml(carrier?.carrier_name || '')}" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Type *</label>
                                        <select class="form-select" id="carrier_type" required>
                                            <option value="">Select Type</option>
                                            <option value="auto" ${carrier?.carrier_type === 'auto' ? 'selected' : ''}>Auto</option>
                                            <option value="health" ${carrier?.carrier_type === 'health' ? 'selected' : ''}>Health</option>
                                            <option value="property" ${carrier?.carrier_type === 'property' ? 'selected' : ''}>Property</option>
                                            <option value="other" ${carrier?.carrier_type === 'other' ? 'selected' : ''}>Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Phone</label>
                                        <input type="text" class="form-control" id="phone" value="${this.escapeHtml(carrier?.phone || '')}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Fax</label>
                                        <input type="text" class="form-control" id="fax" value="${this.escapeHtml(carrier?.fax || '')}">
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" id="email" value="${this.escapeHtml(carrier?.email || '')}">
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Address</label>
                                    <input type="text" class="form-control" id="address" value="${this.escapeHtml(carrier?.address || '')}">
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">City</label>
                                        <input type="text" class="form-control" id="city" value="${this.escapeHtml(carrier?.city || '')}">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">State</label>
                                        <input type="text" class="form-control" id="state" value="${this.escapeHtml(carrier?.state || '')}">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Zip</label>
                                        <input type="text" class="form-control" id="zip" value="${this.escapeHtml(carrier?.zip || '')}">
                                    </div>
                                </div>

                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="saveCarrierBtn">${isEdit ? 'Update' : 'Create'} Carrier</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('carrierFormModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('carrierFormModal'));
        modal.show();

        // Add save handler
        document.getElementById('saveCarrierBtn').addEventListener('click', () => {
            this.saveCarrier(isEdit);
        });

        // Clean up modal after it's hidden
        document.getElementById('carrierFormModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    async saveCarrier(isEdit) {
        const formData = {
            carrier_name: document.getElementById('carrier_name').value,
            carrier_type: document.getElementById('carrier_type').value,
            phone: document.getElementById('phone').value,
            fax: document.getElementById('fax').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zip: document.getElementById('zip').value
        };

        if (!formData.carrier_name || !formData.carrier_type) {
            alert('Please fill in required fields (Carrier Name and Type)');
            return;
        }

        if (isEdit) {
            formData.id = parseInt(document.getElementById('carrier_id').value);
        }

        try {
            const action = isEdit ? 'update' : 'create';
            const response = await fetch(`../api/carriers.php?action=${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                alert(result.message || (isEdit ? 'Carrier updated successfully' : 'Carrier created successfully'));

                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('carrierFormModal'));
                modal.hide();

                // Reload carriers
                await this.loadCarriers();
                this.render();
            } else {
                alert('Error: ' + (result.message || 'Failed to save carrier'));
            }
        } catch (error) {
            console.error('Error saving carrier:', error);
            alert('Failed to save carrier');
        }
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize when DOM is ready or immediately if already loaded
console.log('[InsuranceInfo] Script loaded, caseId:', typeof caseId !== 'undefined' ? caseId : 'undefined');
if (typeof caseId !== 'undefined') {
    window.insuranceInfoManager = new InsuranceInfoManager(caseId);
    console.log('[InsuranceInfo] Manager created, readyState:', document.readyState);

    if (document.readyState === 'loading') {
        console.log('[InsuranceInfo] Waiting for DOMContentLoaded...');
        document.addEventListener('DOMContentLoaded', function() {
            console.log('[InsuranceInfo] DOMContentLoaded fired');
            window.insuranceInfoManager.init();
        });
    } else {
        // DOM already loaded, initialize immediately
        console.log('[InsuranceInfo] DOM already loaded, initializing now');
        window.insuranceInfoManager.init();
    }
} else {
    console.error('[InsuranceInfo] caseId not defined!');
}
