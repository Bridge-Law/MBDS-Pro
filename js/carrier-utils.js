/**
 * Carrier Utilities
 * Handles carrier selection with modal and auto-fill functionality
 */

// Extend FormGenerator with carrier functionality
if (window.FormGenerator) {
    const dataManager = new DataManager();
    const originalGenerateField = window.FormGenerator.prototype.generateField;

    // Override generateField to handle carrier_select type
    window.FormGenerator.prototype.generateField = function(field, value = '', prefix = '') {
        if (field.type === 'carrier_select') {
            return this.generateCarrierSelect(field, value, prefix);
        }
        return originalGenerateField.call(this, field, value, prefix);
    };

    /**
     * Generate carrier select field with autocomplete
     */
    window.FormGenerator.prototype.generateCarrierSelect = function(field, value, prefix) {
        console.log('[carrier-utils] generateCarrierSelect called with:', {
            fieldName: field.name,
            value: value,
            prefix: prefix,
            valueType: typeof value
        });
        const fieldName = prefix ? `${prefix}-${field.name}` : field.name;
        const uniqueId = `carrier-${Math.random().toString(36).substr(2, 9)}`;

        // Create container
        const container = document.createElement('div');
        container.className = 'carrier-autocomplete-container position-relative';

        // Create hidden input to store carrier ID or name
        const hiddenInput = document.createElement('input');
        hiddenInput.type = 'hidden';
        hiddenInput.name = fieldName;
        hiddenInput.value = value || '';
        hiddenInput.dataset.carrierType = field.carrier_type || 'auto';
        hiddenInput.dataset.autoFillFields = JSON.stringify(field.auto_fill_fields || []);
        hiddenInput.dataset.prefix = prefix;
        hiddenInput.dataset.fieldType = field.type;
        hiddenInput.setAttribute('data-field', field.name);
        hiddenInput.setAttribute('data-field-type', field.type);
        hiddenInput.id = uniqueId + '-hidden';
        // Not required - we'll validate display input instead
        // hiddenInput.required = false;

        // Create display input for autocomplete
        const displayInput = document.createElement('input');
        displayInput.type = 'text';
        displayInput.className = 'form-control carrier-autocomplete-input';
        displayInput.placeholder = field.placeholder || 'Type at least 2 characters to search...';
        displayInput.id = uniqueId;
        displayInput.name = fieldName + '_display'; // Add name for form submission
        displayInput.dataset.hiddenInputId = uniqueId + '-hidden';
        displayInput.autocomplete = 'off';
        if (field.required) displayInput.required = true;

        // Create dropdown for suggestions
        const dropdown = document.createElement('div');
        dropdown.className = 'carrier-autocomplete-dropdown';
        dropdown.id = uniqueId + '-dropdown';
        dropdown.style.display = 'none';

        // Store all carriers for this field
        let allCarriers = [];
        let debounceTimer = null;
        const self = this; // Store reference to FormGenerator instance

        // Load carriers on focus or initial load
        const loadCarriers = async () => {
            try {
                const carrierType = field.carrier_type || 'auto';
                const result = await dataManager.apiCall('carriers', `list&type=${carrierType}`, 'GET');

                if (result && result.success && result.data) {
                    allCarriers = result.data;
                }
            } catch (error) {
                console.error('Error loading carriers:', error);
            }
        };

        // Load carriers immediately
        loadCarriers();

        // Handle input with debouncing
        displayInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();

            // Update hidden input with display value (for manual entry)
            hiddenInput.value = searchTerm;

            // Clear previous timer
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }

            // If less than 2 characters, hide dropdown
            if (searchTerm.length < 2) {
                dropdown.style.display = 'none';
                return;
            }

            // Debounce search
            debounceTimer = setTimeout(() => {
                self.showCarrierDropdown(
                    allCarriers,
                    searchTerm,
                    dropdown,
                    hiddenInput,
                    displayInput,
                    field.auto_fill_fields,
                    prefix
                );
            }, 300);
        });

        // Handle focus - show dropdown if has value
        displayInput.addEventListener('focus', () => {
            const searchTerm = displayInput.value.trim();
            if (searchTerm.length >= 2) {
                self.showCarrierDropdown(
                    allCarriers,
                    searchTerm,
                    dropdown,
                    hiddenInput,
                    displayInput,
                    field.auto_fill_fields,
                    prefix
                );
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });

        // Load initial value if exists
        if (value) {
            console.log('[carrier-utils] Loading initial value:', value, 'isNumber:', !isNaN(value));
            // If value is a number (carrier ID), fetch the carrier name
            if (!isNaN(value) && value !== '') {
                console.log('[carrier-utils] Value is numeric ID, fetching from API...');
                const loadInitialValue = async () => {
                    try {
                        const result = await dataManager.apiCall('carriers', `get&id=${value}`, 'GET');
                        if (result && result.success && result.data) {
                            displayInput.value = result.data.carrier_name;
                            console.log('[carrier-utils] Loaded carrier name:', result.data.carrier_name);
                        }
                    } catch (error) {
                        console.error('Error loading initial carrier:', error);
                    }
                };
                loadInitialValue();
            } else {
                // If it's already a name, just set it
                console.log('[carrier-utils] Value is already a name, setting directly:', value);
                displayInput.value = value;
            }
        }

        container.appendChild(hiddenInput);
        container.appendChild(displayInput);
        container.appendChild(dropdown);

        return container;
    };

    /**
     * Show carrier dropdown with filtered results
     */
    window.FormGenerator.prototype.showCarrierDropdown = function(
        allCarriers,
        searchTerm,
        dropdown,
        hiddenInput,
        displayInput,
        autoFillFields,
        prefix
    ) {
        const lowerSearch = searchTerm.toLowerCase();
        const self = this; // Store reference for event handlers

        // Filter carriers
        const matches = allCarriers.filter(carrier =>
            carrier.carrier_name.toLowerCase().includes(lowerSearch)
        );

        // Clear dropdown
        dropdown.innerHTML = '';

        if (matches.length === 0) {
            // Show "no results" with Add New Carrier button
            dropdown.innerHTML = `
                <div class="carrier-autocomplete-item text-center py-3">
                    <p class="text-muted mb-2" style="font-size: 0.9rem;">No carriers found for "${searchTerm}"</p>
                    <button type="button" class="btn btn-sm btn-primary add-carrier-btn">
                        + Add New Carrier
                    </button>
                </div>
            `;

            const addBtn = dropdown.querySelector('.add-carrier-btn');
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = 'carriers.php';
            });

            dropdown.style.display = 'block';
            return;
        }

        // Show matches (limit to 10)
        matches.slice(0, 10).forEach(carrier => {
            const item = document.createElement('div');
            item.className = 'carrier-autocomplete-item';
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <div style="font-weight: 600; font-size: 0.95rem;">${carrier.carrier_name}</div>
                        <div class="text-muted" style="font-size: 0.8rem;">
                            ${carrier.phone || 'No phone'}
                            ${carrier.phone_ext ? ' ext. ' + carrier.phone_ext : ''}
                        </div>
                    </div>
                    <div class="text-muted" style="font-size: 0.75rem;">
                        ${carrier.carrier_type}
                    </div>
                </div>
            `;

            item.addEventListener('click', async (e) => {
                e.stopPropagation();

                // Set values - store carrier NAME instead of ID
                hiddenInput.value = carrier.carrier_name;
                displayInput.value = carrier.carrier_name;

                // Auto-fill if needed
                if (autoFillFields && autoFillFields.length > 0) {
                    await self.autoFillCarrierData(carrier, autoFillFields, prefix);
                }

                // Hide dropdown
                dropdown.style.display = 'none';

                // Trigger calculation
                if (self.triggerCalculation) {
                    self.triggerCalculation();
                }
            });

            dropdown.appendChild(item);
        });

        // Show "Add New Carrier" button at bottom if there are results
        if (matches.length > 0) {
            const addItem = document.createElement('div');
            addItem.className = 'carrier-autocomplete-item border-top text-center';
            addItem.innerHTML = `
                <button type="button" class="btn btn-sm btn-link add-carrier-btn">
                    + Add New Carrier
                </button>
            `;

            const addBtn = addItem.querySelector('.add-carrier-btn');
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = 'carriers.php';
            });

            dropdown.appendChild(addItem);
        }

        dropdown.style.display = 'block';
    };

    /**
     * Open carrier selection modal
     */
    window.FormGenerator.prototype.openCarrierModal = function(field, hiddenInput, displayInput, prefix) {
        // Create modal
        const modalId = 'carrierModal-' + Math.random().toString(36).substr(2, 9);
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.id = modalId;
        modal.tabIndex = -1;

        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Select Insurance Carrier</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <input type="text" class="form-control" id="${modalId}-search" placeholder="Search carriers...">
                        </div>
                        <div class="carrier-list" style="max-height: 400px; overflow-y: auto;">
                            <div class="text-center py-4">
                                <div class="spinner-border text-primary" role="status">
                                    <span class="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Initialize Bootstrap modal
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();

        // Load carriers
        this.loadCarriersForModal(modal, field.carrier_type, hiddenInput, displayInput, prefix, field.auto_fill_fields);

        // Setup search
        const searchInput = modal.querySelector(`#${modalId}-search`);
        searchInput.addEventListener('input', (e) => {
            this.filterCarriers(modal, e.target.value);
        });

        // Clean up modal on close
        modal.addEventListener('hidden.bs.modal', () => {
            modal.remove();
        });
    };

    /**
     * Load carriers for modal
     */
    window.FormGenerator.prototype.loadCarriersForModal = async function(modal, carrierType, hiddenInput, displayInput, prefix, autoFillFields) {
        const listContainer = modal.querySelector('.carrier-list');

        try {
            const result = await dataManager.apiCall('carriers', `list&type=${carrierType}`, 'GET');

            if (result && result.success && result.data) {
                listContainer.innerHTML = '';

                if (result.data.length === 0) {
                    listContainer.innerHTML = `
                        <div class="text-center py-4">
                            <p class="text-muted mb-3">No carriers found</p>
                            <button type="button" class="btn btn-primary" id="addNewCarrierFromModal">
                                + Add New Carrier
                            </button>
                        </div>
                    `;

                    // Add event listener for the new carrier button
                    const addBtn = listContainer.querySelector('#addNewCarrierFromModal');
                    addBtn.addEventListener('click', () => {
                        // Close current modal
                        const bsModal = bootstrap.Modal.getInstance(modal);
                        bsModal.hide();

                        // Redirect to carriers management page
                        window.location.href = 'carriers.php';
                    });

                    return;
                }

                result.data.forEach(carrier => {
                    const item = document.createElement('div');
                    item.className = 'carrier-item p-3 border-bottom';
                    item.style.cursor = 'pointer';
                    item.dataset.carrierName = carrier.carrier_name.toLowerCase();

                    item.innerHTML = `
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <div style="font-weight: 600;">${carrier.carrier_name}</div>
                                <div class="text-muted" style="font-size: 0.85rem;">
                                    ${carrier.claims_phone || carrier.phone || 'No phone'}
                                </div>
                            </div>
                            <div class="text-end text-muted" style="font-size: 0.85rem;">
                                ${carrier.carrier_type}
                            </div>
                        </div>
                    `;

                    item.addEventListener('click', async () => {
                        hiddenInput.value = carrier.id;
                        displayInput.value = carrier.carrier_name;

                        // Auto-fill if needed - pass carrier data directly
                        if (autoFillFields && autoFillFields.length > 0) {
                            await this.autoFillCarrierData(carrier, autoFillFields, prefix);
                        }

                        // Close modal
                        const bsModal = bootstrap.Modal.getInstance(modal);
                        bsModal.hide();

                        this.triggerCalculation();
                    });

                    item.addEventListener('mouseenter', () => {
                        item.style.backgroundColor = '#f1f5f9';
                    });

                    item.addEventListener('mouseleave', () => {
                        item.style.backgroundColor = '';
                    });

                    listContainer.appendChild(item);
                });
            }
        } catch (error) {
            console.error('Error loading carriers:', error);
            listContainer.innerHTML = '<p class="text-center text-danger">Error loading carriers</p>';
        }
    };

    /**
     * Filter carriers in modal
     */
    window.FormGenerator.prototype.filterCarriers = function(modal, searchTerm) {
        const items = modal.querySelectorAll('.carrier-item');
        const lowerSearch = searchTerm.toLowerCase();
        const listContainer = modal.querySelector('.carrier-list');
        let visibleCount = 0;

        items.forEach(item => {
            const carrierName = item.dataset.carrierName;
            if (carrierName.includes(lowerSearch)) {
                item.style.display = '';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });

        // Check if no results are visible
        let noResultsMsg = listContainer.querySelector('.no-results-message');

        if (visibleCount === 0 && searchTerm.trim() !== '') {
            // Show "no results" message with Add New button
            if (!noResultsMsg) {
                noResultsMsg = document.createElement('div');
                noResultsMsg.className = 'no-results-message text-center py-4';
                noResultsMsg.innerHTML = `
                    <p class="text-muted mb-3">No carriers found for "${searchTerm}"</p>
                    <button type="button" class="btn btn-primary" id="addNewCarrierFromSearch">
                        + Add New Carrier
                    </button>
                `;
                listContainer.appendChild(noResultsMsg);

                // Add event listener
                const addBtn = noResultsMsg.querySelector('#addNewCarrierFromSearch');
                addBtn.addEventListener('click', () => {
                    const bsModal = bootstrap.Modal.getInstance(modal);
                    bsModal.hide();
                    window.location.href = 'carriers.php';
                });
            }
        } else if (noResultsMsg) {
            // Remove message if results are found
            noResultsMsg.remove();
        }
    };

    /**
     * Auto-fill carrier information from carrier object (no API call needed)
     */
    window.FormGenerator.prototype.autoFillCarrierData = function(carrier, autoFillFields, prefix = '') {
        console.log('[autoFillCarrierData] Carrier data:', carrier, 'autoFillFields:', autoFillFields, 'prefix:', prefix);

        // Build full address from components
        const fullAddress = [
            carrier.address,
            carrier.city,
            carrier.state,
            carrier.zip
        ].filter(Boolean).join(', ');

        const fieldMap = {
            'carrier_phone': carrier.phone,
            'carrier_extension': carrier.phone_ext,
            'carrier_fax': carrier.fax,
            'carrier_email': carrier.email,
            'carrier_address': fullAddress || carrier.address,
            'adjuster_phone': carrier.claims_phone,
            'adjuster_email': carrier.claims_email
        };

        console.log('[autoFillCarrierData] Field map:', fieldMap);

        // Fill in the fields specified in autoFillFields
        autoFillFields.forEach(fieldName => {
            if (fieldMap[fieldName] !== undefined) {
                const inputName = prefix ? `${prefix}-${fieldName}` : fieldName;
                const input = document.querySelector(`[name="${inputName}"]`);

                console.log(`[autoFillCarrierData] Looking for field "${fieldName}" as "${inputName}":`, input ? 'FOUND' : 'NOT FOUND');

                if (input) {
                    input.value = fieldMap[fieldName] || '';
                    console.log(`[autoFillCarrierData] Set ${inputName} to:`, input.value);

                    // Trigger change event
                    const event = new Event('change', { bubbles: true });
                    input.dispatchEvent(event);
                }
            }
        });
    };

    /**
     * Load carrier name by ID or use name directly
     */
    window.FormGenerator.prototype.loadCarrierName = async function(carrierIdOrName, displayInput) {
        try {
            // If it's a number (ID), fetch from API
            if (!isNaN(carrierIdOrName) && carrierIdOrName !== '') {
                const result = await dataManager.apiCall('carriers', `get&id=${carrierIdOrName}`, 'GET');

                if (result && result.success && result.data) {
                    displayInput.value = result.data.carrier_name;
                }
            } else {
                // If it's already a name (string), just use it directly
                displayInput.value = carrierIdOrName;
            }
        } catch (error) {
            console.error('Error loading carrier name:', error);
            // Fallback: just display the value as-is
            displayInput.value = carrierIdOrName;
        }
    };

    /**
     * Auto-fill carrier information
     */
    window.FormGenerator.prototype.autoFillCarrierInfo = async function(carrierId, autoFillFields, prefix) {
        try {
            const result = await dataManager.apiCall('carriers', `get&id=${carrierId}`, 'GET');

            if (result && result.success && result.data) {
                const carrier = result.data;
                const fieldMapping = {
                    'adjuster_phone': carrier.claims_phone || carrier.phone || '',
                    'adjuster_email': carrier.claims_email || carrier.email || ''
                };

                autoFillFields.forEach(fieldName => {
                    const targetFieldName = prefix ? `${prefix}-${fieldName}` : fieldName;
                    const targetField = document.querySelector(`input[name="${targetFieldName}"]`);

                    if (targetField && fieldMapping[fieldName]) {
                        // Fill with carrier data
                        targetField.value = fieldMapping[fieldName];

                        // Mark as auto-filled (red color)
                        targetField.style.color = '#ef4444';
                        targetField.dataset.autoFilled = 'true';

                        // Add event listener to change color when user edits
                        if (!targetField.dataset.listenerAdded) {
                            targetField.addEventListener('input', function() {
                                if (this.dataset.autoFilled === 'true') {
                                    this.style.color = '#111827';
                                    this.dataset.autoFilled = 'false';
                                }
                            });
                            targetField.dataset.listenerAdded = 'true';
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error auto-filling carrier info:', error);
        }
    };
}
