/**
 * Carriers Page - Standalone carrier management
 */

class CarriersPage {
    constructor() {
        this.carriers = [];

        // Type badge colors for insurance carriers
        this.typeBadgeColors = {
            'auto': 'badge bg-primary',
            'health': 'badge bg-success'
        };
    }

    getTypeBadgeClass(type) {
        if (!type) return 'badge bg-secondary';
        const normalizedType = type.toLowerCase().replace(/\s+/g, '_');
        return this.typeBadgeColors[normalizedType] || 'badge bg-secondary';
    }

    async init() {
        console.log('[CarriersPage] Initializing...');
        console.log('[CarriersPage] Document ready state:', document.readyState);
        await this.loadCarriers();
        console.log('[CarriersPage] Carriers loaded:', this.carriers.length);
        this.render();
        console.log('[CarriersPage] Initialization complete!');
    }

    async loadCarriers() {
        try {
            const response = await fetch('../api/carriers.php?action=list');
            const result = await response.json();
            console.log('[CarriersPage] API response:', result);
            if (result && result.success && Array.isArray(result.data)) {
                this.carriers = result.data;
            } else {
                this.carriers = [];
            }
        } catch (error) {
            console.error('[CarriersPage] Error loading carriers:', error);
            this.carriers = [];
        }
    }

    render() {
        console.log('[CarriersPage] render() called');
        const container = document.getElementById('carriers-container');
        if (!container) {
            console.error('[CarriersPage] Container not found!');
            return;
        }
        console.log('[CarriersPage] Container found, rendering HTML...');

        let html = `
            <div class="carriers-page">
                <h2 class="mb-3">Insurance Carrier Management</h2>

                <button class="btn btn-warning mb-4" id="addNewCarrierBtn">
                    + Add New Insurance
                </button>

                <!-- Search and Filter -->
                <div class="row mb-4">
                    <div class="col-md-6">
                        <input type="text" class="form-control" id="carrierSearchInput" placeholder="Search carriers...">
                    </div>
                    <div class="col-md-6">
                        <select class="form-select" id="carrierTypeFilter">
                            <option value="">All Types</option>
                            <option value="auto">Auto</option>
                            <option value="health">Health</option>
                            <option value="pip">PIP</option>
                            <option value="umbrella">Umbrella</option>
                        </select>
                    </div>
                </div>

                <!-- Carriers Table -->
                <div class="card">
                    <div class="card-body">
                        <div class="table-responsive">
                            ${this.renderCarriersTable()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
        console.log('[CarriersPage] HTML set, checking button...');

        // Wait for next tick to ensure DOM is updated
        setTimeout(() => {
            const addBtn = document.getElementById('addNewCarrierBtn');
            console.log('[CarriersPage] Add button found:', addBtn);
            console.log('[CarriersPage] Button visible:', addBtn?.offsetWidth > 0);
            console.log('[CarriersPage] Button styles:', addBtn ? window.getComputedStyle(addBtn).display : 'N/A');
        }, 100);

        this.attachEventListeners();
        console.log('[CarriersPage] render() complete');
    }

    renderCarriersTable() {
        if (this.carriers.length === 0) {
            return `
                <div class="alert alert-info">
                    <p class="mb-0">No insurance carriers saved yet.</p>
                    <p class="mb-0 small mt-2">Click "Add New Insurance" to create one.</p>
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
                        <th>Ext</th>
                        <th>Fax</th>
                        <th>Email</th>
                        <th width="150">Actions</th>
                    </tr>
                </thead>
                <tbody id="carriersTableBody">
        `;

        this.carriers.forEach(carrier => {
            const badgeClass = this.getTypeBadgeClass(carrier.carrier_type);
            html += `
                <tr data-carrier-id="${carrier.id}" style="cursor: pointer;" class="carrier-row">
                    <td><strong>${this.escapeHtml(carrier.carrier_name)}</strong></td>
                    <td><span class="${badgeClass}">${this.escapeHtml(carrier.carrier_type || 'N/A').toUpperCase()}</span></td>
                    <td>${this.escapeHtml(carrier.phone || 'N/A')}</td>
                    <td>${this.escapeHtml(carrier.phone_ext || '-')}</td>
                    <td>${this.escapeHtml(carrier.fax || 'N/A')}</td>
                    <td>${this.escapeHtml(carrier.email || 'N/A')}</td>
                    <td>
                        <button class="btn btn-sm edit-carrier-btn" data-carrier-id="${carrier.id}" style="background-color: #2f1b13; color: white; border-color: #2f1b13;">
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
        const searchInput = document.getElementById('carrierSearchInput');
        const typeFilter = document.getElementById('carrierTypeFilter');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterCarriers());
        }

        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterCarriers());
        }

        const addBtn = document.getElementById('addNewCarrierBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddCarrierModal());
        }

        // Add click event to table rows - opens view mode
        document.querySelectorAll('.carrier-row').forEach(row => {
            row.addEventListener('click', (e) => {
                // Don't trigger if clicking on buttons
                if (e.target.closest('button')) return;

                const carrierId = parseInt(row.dataset.carrierId);
                this.showCarrierDetails(carrierId);
            });
        });

        // Edit button event listener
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

    showAddCarrierModal() {
        this.showCarrierFormModal(null);
    }

    async showEditCarrierModal(carrierId) {
        try {
            const response = await fetch(`../api/carriers.php?action=get&id=${carrierId}`);
            const result = await response.json();
            console.log('[CarriersPage] Edit carrier API response:', result);
            if (result && result.success && result.data) {
                this.showCarrierFormModal(result.data);
            } else {
                alert('Failed to load carrier details');
            }
        } catch (error) {
            console.error('[CarriersPage] Error loading carrier:', error);
            alert('Failed to load carrier details');
        }
    }

    async showCarrierDetails(carrierId) {
        try {
            const response = await fetch(`../api/carriers.php?action=get&id=${carrierId}`);
            const result = await response.json();
            console.log('[CarriersPage] View carrier API response:', result);
            if (result && result.success && result.data) {
                this.renderCarrierModal(result.data);
            } else {
                alert('Failed to load carrier details');
            }
        } catch (error) {
            console.error('[CarriersPage] Error loading carrier details:', error);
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
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('carrierDetailModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modal = new bootstrap.Modal(document.getElementById('carrierDetailModal'));
        modal.show();

        document.getElementById('carrierDetailModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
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
                                            <option value="pip" ${carrier?.carrier_type === 'pip' ? 'selected' : ''}>PIP</option>
                                            <option value="umbrella" ${carrier?.carrier_type === 'umbrella' ? 'selected' : ''}>Umbrella</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Phone</label>
                                        <input type="text" class="form-control" id="phone" value="${this.escapeHtml(carrier?.phone || '')}" placeholder="800-123-4567">
                                    </div>
                                    <div class="col-md-2 mb-3">
                                        <label class="form-label">Ext</label>
                                        <input type="text" class="form-control" id="phone_ext" value="${this.escapeHtml(carrier?.phone_ext || '')}" placeholder="1234">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Fax</label>
                                        <input type="text" class="form-control" id="fax" value="${this.escapeHtml(carrier?.fax || '')}" placeholder="800-123-4568">
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" id="email" value="${this.escapeHtml(carrier?.email || '')}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Website</label>
                                        <input type="text" class="form-control" id="website" value="${this.escapeHtml(carrier?.website || '')}" placeholder="www.example.com">
                                    </div>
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

        const existingModal = document.getElementById('carrierFormModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modal = new bootstrap.Modal(document.getElementById('carrierFormModal'));
        modal.show();

        document.getElementById('saveCarrierBtn').addEventListener('click', () => {
            this.saveCarrier(isEdit);
        });

        document.getElementById('carrierFormModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    async saveCarrier(isEdit) {
        const formData = {
            carrier_name: document.getElementById('carrier_name').value,
            carrier_type: document.getElementById('carrier_type').value,
            phone: document.getElementById('phone').value,
            phone_ext: document.getElementById('phone_ext').value,
            fax: document.getElementById('fax').value,
            email: document.getElementById('email').value,
            website: document.getElementById('website').value,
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

                const modal = bootstrap.Modal.getInstance(document.getElementById('carrierFormModal'));
                modal.hide();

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

// Global flag to prevent double initialization
let carriersPageInitialized = false;
let carriersPageInstance = null;

// Initialize on page load with error handling
document.addEventListener('DOMContentLoaded', function() {
    console.log('[CarriersPage] DOMContentLoaded event fired');
    if (carriersPageInitialized) {
        console.log('[CarriersPage] Already initialized, skipping');
        return;
    }

    try {
        carriersPageInitialized = true;
        carriersPageInstance = new CarriersPage();
        console.log('[CarriersPage] CarriersPage instance created');
        carriersPageInstance.init().catch(err => {
            console.error('[CarriersPage] Init failed:', err);
            carriersPageInitialized = false; // Reset flag on error
        });
    } catch (error) {
        console.error('[CarriersPage] Error during initialization:', error);
        carriersPageInitialized = false; // Reset flag on error
    }
});
