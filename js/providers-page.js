/**
 * Medical Providers Page
 * Manages medical provider information
 */

class ProvidersPage {
    constructor() {
        this.providers = [];
        this.filteredProviders = [];
        this.dataManager = new DataManager();
        this.currentProvider = null;

        // Type badge colors
        this.typeBadgeColors = {
            'imaging': 'badge bg-primary',
            'specialist': 'badge bg-success',
            'hospital': 'badge bg-danger',
            'medical': 'badge bg-info',
            'physical_therapy': 'badge bg-warning text-dark'
        };
    }

    getTypeBadgeClass(type) {
        if (!type) return 'badge bg-secondary';
        const normalizedType = type.toLowerCase().replace(/\s+/g, '_');
        return this.typeBadgeColors[normalizedType] || 'badge bg-secondary';
    }

    async init() {
        console.log('[ProvidersPage] Initializing...');
        await this.loadProviders();
        this.render();
    }

    async loadProviders() {
        try {
            const response = await this.dataManager.apiCall('providers', 'list', 'GET');
            if (response && response.success) {
                this.providers = response.data || [];
                this.filteredProviders = [...this.providers];
                console.log('[ProvidersPage] Loaded providers:', this.providers.length);
            }
        } catch (error) {
            console.error('Error loading providers:', error);
            alert('Failed to load providers');
        }
    }

    render() {
        console.log('[ProvidersPage] render() called');
        const container = document.getElementById('providers-container');
        if (!container) {
            console.error('[ProvidersPage] Container not found!');
            return;
        }
        console.log('[ProvidersPage] Container found, rendering HTML...');

        let html = `
            <div class="providers-page">
                <h2 class="mb-3">Medical Provider Management</h2>

                <button class="btn btn-warning mb-4" id="addNewProviderBtn">
                    + Add New Provider
                </button>

                <!-- Search and Filter -->
                <div class="row mb-4">
                    <div class="col-md-6">
                        <input type="text" class="form-control" id="providerSearchInput" placeholder="Search providers...">
                    </div>
                    <div class="col-md-6">
                        <select class="form-select" id="providerTypeFilter">
                            <option value="">All Types</option>
                            <option value="medical">Medical</option>
                            <option value="hospital">Hospital</option>
                            <option value="physical_therapy">Physical Therapy</option>
                            <option value="imaging">Imaging</option>
                            <option value="specialist">Specialist</option>
                        </select>
                    </div>
                </div>

                <!-- Providers Table -->
                <div class="card">
                    <div class="card-body">
                        <div class="table-responsive">
                            ${this.renderProvidersTable()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
        console.log('[ProvidersPage] HTML set, checking button...');

        // Wait for next tick to ensure DOM is updated
        setTimeout(() => {
            const addBtn = document.getElementById('addNewProviderBtn');
            console.log('[ProvidersPage] Add button found:', addBtn);
            console.log('[ProvidersPage] Button visible:', addBtn?.offsetWidth > 0);
            console.log('[ProvidersPage] Button styles:', addBtn ? window.getComputedStyle(addBtn).display : 'N/A');
        }, 100);

        this.attachEventListeners();
        console.log('[ProvidersPage] render() complete');
    }

    renderProvidersTable() {
        if (this.filteredProviders.length === 0) {
            return `
                <div class="alert alert-info">
                    No providers found. Click "Add New Provider" to create one.
                </div>
            `;
        }

        let html = `
            <table class="table table-hover table-striped">
                <thead>
                    <tr>
                        <th>Provider Name</th>
                        <th>Type</th>
                        <th>Phone</th>
                        <th>Ext</th>
                        <th>Fax</th>
                        <th>Email</th>
                        <th width="150">Actions</th>
                    </tr>
                </thead>
                <tbody id="providersTableBody">
        `;

        this.filteredProviders.forEach(provider => {
            const badgeClass = this.getTypeBadgeClass(provider.provider_type);
            html += `
                <tr data-provider-id="${provider.id}" style="cursor: pointer;" class="provider-row">
                    <td><strong>${this.escapeHtml(provider.provider_name)}</strong></td>
                    <td><span class="${badgeClass}">${this.escapeHtml(provider.provider_type || 'N/A').toUpperCase()}</span></td>
                    <td>${this.escapeHtml(provider.phone || 'N/A')}</td>
                    <td>${this.escapeHtml(provider.phone_ext || '-')}</td>
                    <td>${this.escapeHtml(provider.fax || 'N/A')}</td>
                    <td>${this.escapeHtml(provider.email || 'N/A')}</td>
                    <td>
                        <button class="btn btn-sm edit-provider-btn" data-provider-id="${provider.id}" style="background-color: #2f1b13; color: white; border-color: #2f1b13;">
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
        const searchInput = document.getElementById('providerSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterProviders());
        }

        const typeFilter = document.getElementById('providerTypeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterProviders());
        }

        const addBtn = document.getElementById('addNewProviderBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddProviderModal());
        }

        // Add click event to table rows - opens view mode
        document.querySelectorAll('.provider-row').forEach(row => {
            row.addEventListener('click', (e) => {
                // Don't trigger if clicking on buttons
                if (e.target.closest('button')) return;

                const providerId = parseInt(row.dataset.providerId);
                this.showProviderDetails(providerId);
            });
        });

        // Edit button event listener
        document.querySelectorAll('.edit-provider-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const providerId = parseInt(btn.dataset.providerId);
                this.showEditProviderModal(providerId);
            });
        });
    }

    filterProviders() {
        const search = document.getElementById('providerSearchInput')?.value.toLowerCase() || '';
        const type = document.getElementById('providerTypeFilter')?.value || '';

        this.filteredProviders = this.providers.filter(provider => {
            const matchesSearch = provider.provider_name.toLowerCase().includes(search) ||
                                  (provider.phone && provider.phone.includes(search)) ||
                                  (provider.email && provider.email.toLowerCase().includes(search));
            const matchesType = !type || provider.provider_type === type;
            return matchesSearch && matchesType;
        });

        // Re-render table
        const tbody = document.getElementById('providersTableBody');
        if (tbody) {
            const container = document.querySelector('.table-responsive');
            if (container) {
                container.innerHTML = this.renderProvidersTable();
                this.attachEventListeners();
            }
        }
    }

    showAddProviderModal() {
        this.currentProvider = null;
        this.showProviderModal(false);
    }

    async showEditProviderModal(providerId) {
        try {
            const response = await this.dataManager.apiCall('providers', `get&id=${providerId}`, 'GET');
            if (response && response.success) {
                this.currentProvider = response.data;
                this.showProviderModal(true);
            }
        } catch (error) {
            console.error('Error loading provider:', error);
            alert('Failed to load provider details');
        }
    }

    showProviderModal(isEdit) {
        const provider = this.currentProvider;
        const modalHtml = `
            <div class="modal fade" id="providerModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${isEdit ? 'Edit Provider' : 'Add New Provider'}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="providerForm">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Provider Name *</label>
                                        <input type="text" class="form-control" id="provider_name" value="${this.escapeHtml(provider?.provider_name || '')}" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Type *</label>
                                        <select class="form-select" id="provider_type" required>
                                            <option value="">Select Type</option>
                                            <option value="medical" ${provider?.provider_type === 'medical' ? 'selected' : ''}>Medical</option>
                                            <option value="hospital" ${provider?.provider_type === 'hospital' ? 'selected' : ''}>Hospital</option>
                                            <option value="physical_therapy" ${provider?.provider_type === 'physical_therapy' ? 'selected' : ''}>Physical Therapy</option>
                                            <option value="imaging" ${provider?.provider_type === 'imaging' ? 'selected' : ''}>Imaging</option>
                                            <option value="specialist" ${provider?.provider_type === 'specialist' ? 'selected' : ''}>Specialist</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Phone</label>
                                        <input type="text" class="form-control" id="phone" value="${this.escapeHtml(provider?.phone || '')}" placeholder="800-123-4567">
                                    </div>
                                    <div class="col-md-2 mb-3">
                                        <label class="form-label">Ext</label>
                                        <input type="text" class="form-control" id="phone_ext" value="${this.escapeHtml(provider?.phone_ext || '')}" placeholder="1234">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Fax</label>
                                        <input type="text" class="form-control" id="fax" value="${this.escapeHtml(provider?.fax || '')}" placeholder="800-123-4568">
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" id="email" value="${this.escapeHtml(provider?.email || '')}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Website</label>
                                        <input type="text" class="form-control" id="website" value="${this.escapeHtml(provider?.website || '')}" placeholder="www.example.com">
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Address</label>
                                    <input type="text" class="form-control" id="address" value="${this.escapeHtml(provider?.address || '')}">
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">City</label>
                                        <input type="text" class="form-control" id="city" value="${this.escapeHtml(provider?.city || '')}">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">State</label>
                                        <input type="text" class="form-control" id="state" value="${this.escapeHtml(provider?.state || '')}">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">ZIP</label>
                                        <input type="text" class="form-control" id="zip" value="${this.escapeHtml(provider?.zip || '')}">
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">NPI Number</label>
                                        <input type="text" class="form-control" id="npi_number" value="${this.escapeHtml(provider?.npi_number || '')}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Tax ID</label>
                                        <input type="text" class="form-control" id="tax_id" value="${this.escapeHtml(provider?.tax_id || '')}">
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="saveProviderBtn">
                                ${isEdit ? 'Update Provider' : 'Add Provider'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('providerModal');
        if (existingModal) {
            existingModal.remove();
        }

        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modal = new bootstrap.Modal(document.getElementById('providerModal'));
        modal.show();

        document.getElementById('saveProviderBtn').addEventListener('click', () => {
            this.saveProvider(isEdit);
        });
    }

    async saveProvider(isEdit) {
        const formData = {
            provider_name: document.getElementById('provider_name').value,
            provider_type: document.getElementById('provider_type').value,
            phone: document.getElementById('phone').value,
            phone_ext: document.getElementById('phone_ext').value,
            fax: document.getElementById('fax').value,
            email: document.getElementById('email').value,
            website: document.getElementById('website').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zip: document.getElementById('zip').value,
            npi_number: document.getElementById('npi_number').value,
            tax_id: document.getElementById('tax_id').value
        };

        if (!formData.provider_name || !formData.provider_type) {
            alert('Please fill in required fields (Provider Name and Type)');
            return;
        }

        try {
            let response;
            if (isEdit) {
                formData.id = this.currentProvider.id;
                response = await this.dataManager.apiCall('providers', 'update', 'POST', formData);
            } else {
                response = await this.dataManager.apiCall('providers', 'create', 'POST', formData);
            }

            if (response && response.success) {
                alert(isEdit ? 'Provider updated successfully!' : 'Provider added successfully!');
                bootstrap.Modal.getInstance(document.getElementById('providerModal')).hide();
                await this.loadProviders();
                this.render();
            }
        } catch (error) {
            console.error('Error saving provider:', error);
            alert('Failed to save provider');
        }
    }

    showProviderDetails(providerId) {
        const provider = this.providers.find(p => p.id === providerId);
        if (!provider) return;

        const detailsHtml = `
            <div class="modal fade" id="providerDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${this.escapeHtml(provider.provider_name)}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <strong>Type:</strong><br>
                                    <span class="badge bg-secondary">${this.escapeHtml(provider.provider_type || 'N/A')}</span>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <strong>Phone:</strong><br>
                                    ${this.escapeHtml(provider.phone || 'N/A')} ${provider.phone_ext ? 'ext. ' + this.escapeHtml(provider.phone_ext) : ''}
                                </div>
                                <div class="col-md-6 mb-3">
                                    <strong>Fax:</strong><br>
                                    ${this.escapeHtml(provider.fax || 'N/A')}
                                </div>
                                <div class="col-md-6 mb-3">
                                    <strong>Email:</strong><br>
                                    ${this.escapeHtml(provider.email || 'N/A')}
                                </div>
                                <div class="col-md-12 mb-3">
                                    <strong>Address:</strong><br>
                                    ${this.escapeHtml(provider.address || 'N/A')}<br>
                                    ${this.escapeHtml(provider.city || '')} ${this.escapeHtml(provider.state || '')} ${this.escapeHtml(provider.zip || '')}
                                </div>
                                <div class="col-md-6 mb-3">
                                    <strong>NPI Number:</strong><br>
                                    ${this.escapeHtml(provider.npi_number || 'N/A')}
                                </div>
                                <div class="col-md-6 mb-3">
                                    <strong>Tax ID:</strong><br>
                                    ${this.escapeHtml(provider.tax_id || 'N/A')}
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-primary" id="editFromDetailsBtn">Edit</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('providerDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }

        document.body.insertAdjacentHTML('beforeend', detailsHtml);

        const modal = new bootstrap.Modal(document.getElementById('providerDetailsModal'));
        modal.show();

        document.getElementById('editFromDetailsBtn').addEventListener('click', () => {
            modal.hide();
            this.showEditProviderModal(providerId);
        });
    }

    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.toString().replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize page when DOM is ready
let providersPageInstance;
let providersPageInitialized = false;

document.addEventListener('DOMContentLoaded', () => {
    console.log('[ProvidersPage] DOM loaded, checking if already initialized:', providersPageInitialized);

    if (providersPageInitialized) {
        console.log('[ProvidersPage] Already initialized, skipping');
        return;
    }

    providersPageInitialized = true;
    console.log('[ProvidersPage] Creating new instance...');

    try {
        providersPageInstance = new ProvidersPage();
        providersPageInstance.init().catch(err => {
            console.error('[ProvidersPage] Init failed:', err);
            providersPageInitialized = false;
        });
    } catch (error) {
        console.error('[ProvidersPage] Error during initialization:', error);
        providersPageInitialized = false;
    }
});
