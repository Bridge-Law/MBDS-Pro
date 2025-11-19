/**
 * Provider Utilities
 * Handles provider selection with autocomplete functionality
 */

// Extend FormGenerator with provider functionality
if (window.FormGenerator) {
    const dataManager = new DataManager();
    const originalGenerateField = window.FormGenerator.prototype.generateField;

    // Override generateField to handle provider_select type
    window.FormGenerator.prototype.generateField = function(field, value = '', prefix = '') {
        if (field.type === 'provider_select') {
            return this.generateProviderSelect(field, value, prefix);
        }
        return originalGenerateField.call(this, field, value, prefix);
    };

    /**
     * Generate provider select field with autocomplete
     */
    window.FormGenerator.prototype.generateProviderSelect = function(field, value, prefix) {
        console.log('[provider-utils] generateProviderSelect called with:', {
            fieldName: field.name,
            value: value,
            prefix: prefix,
            valueType: typeof value
        });
        const fieldName = prefix ? `${prefix}-${field.name}` : field.name;
        const uniqueId = `provider-${Math.random().toString(36).substr(2, 9)}`;

        // Create container
        const container = document.createElement('div');
        container.className = 'provider-autocomplete-container position-relative';

        // Create hidden input to store provider name
        const hiddenInput = document.createElement('input');
        hiddenInput.type = 'hidden';
        hiddenInput.name = fieldName;
        hiddenInput.value = value || '';
        hiddenInput.dataset.providerType = field.provider_type || 'medical';
        hiddenInput.dataset.fieldType = field.type;
        hiddenInput.setAttribute('data-field', field.name);
        hiddenInput.setAttribute('data-field-type', field.type);
        hiddenInput.id = uniqueId + '-hidden';

        // Create display input for autocomplete
        const displayInput = document.createElement('input');
        displayInput.type = 'text';
        displayInput.className = 'form-control provider-autocomplete-input';
        displayInput.placeholder = field.placeholder || 'Type at least 2 characters to search...';
        displayInput.id = uniqueId;
        displayInput.name = fieldName + '_display';
        displayInput.dataset.hiddenInputId = uniqueId + '-hidden';
        displayInput.autocomplete = 'off';
        if (field.required) displayInput.required = true;

        // Create dropdown for suggestions
        const dropdown = document.createElement('div');
        dropdown.className = 'provider-autocomplete-dropdown';
        dropdown.id = uniqueId + '-dropdown';
        dropdown.style.display = 'none';

        // Store all providers for this field
        let allProviders = [];
        let debounceTimer = null;
        const self = this;

        // Load providers
        const loadProviders = async () => {
            try {
                const providerType = field.provider_type || 'medical';
                const result = await dataManager.apiCall('providers', `list&type=${providerType}`, 'GET');

                if (result && result.success && result.data) {
                    allProviders = result.data;
                }
            } catch (error) {
                console.error('Error loading providers:', error);
            }
        };

        // Load providers immediately
        loadProviders();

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
                self.showProviderDropdown(
                    allProviders,
                    searchTerm,
                    dropdown,
                    hiddenInput,
                    displayInput
                );
            }, 300);
        });

        // Handle focus - show dropdown if has value
        displayInput.addEventListener('focus', () => {
            const searchTerm = displayInput.value.trim();
            if (searchTerm.length >= 2) {
                self.showProviderDropdown(
                    allProviders,
                    searchTerm,
                    dropdown,
                    hiddenInput,
                    displayInput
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
            console.log('[provider-utils] Loading initial value:', value, 'isNumber:', !isNaN(value));
            // If value is a number (provider ID), fetch the provider name
            if (!isNaN(value) && value !== '') {
                console.log('[provider-utils] Value is numeric ID, fetching from API...');
                const loadInitialValue = async () => {
                    try {
                        const result = await dataManager.apiCall('providers', `get&id=${value}`, 'GET');
                        if (result && result.success && result.data) {
                            displayInput.value = result.data.provider_name;
                            console.log('[provider-utils] Loaded provider name:', result.data.provider_name);
                        }
                    } catch (error) {
                        console.error('Error loading initial provider:', error);
                    }
                };
                loadInitialValue();
            } else {
                // If it's already a name, just set it
                console.log('[provider-utils] Value is already a name, setting directly:', value);
                displayInput.value = value;
            }
        }

        container.appendChild(hiddenInput);
        container.appendChild(displayInput);
        container.appendChild(dropdown);

        return container;
    };

    /**
     * Show provider dropdown with filtered results
     */
    window.FormGenerator.prototype.showProviderDropdown = function(
        allProviders,
        searchTerm,
        dropdown,
        hiddenInput,
        displayInput
    ) {
        const lowerSearch = searchTerm.toLowerCase();
        const self = this;

        // Filter providers
        const matches = allProviders.filter(provider =>
            provider.provider_name.toLowerCase().includes(lowerSearch)
        );

        // Clear dropdown
        dropdown.innerHTML = '';

        if (matches.length === 0) {
            // Show "no results" with Add New Provider button
            dropdown.innerHTML = `
                <div class="provider-autocomplete-item text-center py-3">
                    <p class="text-muted mb-2" style="font-size: 0.9rem;">No providers found for "${searchTerm}"</p>
                    <button type="button" class="btn btn-sm btn-primary add-provider-btn">
                        + Add New Provider
                    </button>
                </div>
            `;

            const addBtn = dropdown.querySelector('.add-provider-btn');
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = 'providers.php';
            });

            dropdown.style.display = 'block';
            return;
        }

        // Show matches (limit to 10)
        matches.slice(0, 10).forEach(provider => {
            const item = document.createElement('div');
            item.className = 'provider-autocomplete-item';
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <div style="font-weight: 600; font-size: 0.95rem;">${provider.provider_name}</div>
                        <div class="text-muted" style="font-size: 0.8rem;">
                            ${provider.phone || 'No phone'}
                            ${provider.phone_ext ? ' ext. ' + provider.phone_ext : ''}
                        </div>
                    </div>
                    <div class="text-muted" style="font-size: 0.75rem;">
                        ${provider.provider_type}
                    </div>
                </div>
            `;

            item.addEventListener('click', async (e) => {
                e.stopPropagation();

                // Set values - store provider NAME
                hiddenInput.value = provider.provider_name;
                displayInput.value = provider.provider_name;

                // Hide dropdown
                dropdown.style.display = 'none';

                // Trigger calculation
                if (self.triggerCalculation) {
                    self.triggerCalculation();
                }
            });

            dropdown.appendChild(item);
        });

        // Show "Add New Provider" button at bottom if there are results
        if (matches.length > 0) {
            const addItem = document.createElement('div');
            addItem.className = 'provider-autocomplete-item border-top text-center';
            addItem.innerHTML = `
                <button type="button" class="btn btn-sm btn-link add-provider-btn">
                    + Add New Provider
                </button>
            `;

            const addBtn = addItem.querySelector('.add-provider-btn');
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = 'providers.php';
            });

            dropdown.appendChild(addItem);
        }

        dropdown.style.display = 'block';
    };
}
