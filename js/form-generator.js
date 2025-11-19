/**
 * Form Generator
 * Dynamically generates forms from JSON schemas
 */

class FormGenerator {
    constructor() {
        this.schemas = {};
        this.dataManager = new DataManager();
        this.insuranceData = null; // Store insurance data for conditional field display
    }

    /**
     * Set insurance data for conditional field display
     */
    setInsuranceData(data) {
        this.insuranceData = data;
    }

    /**
     * Check if an insurance type is being used
     */
    hasInsuranceType(insuranceType) {
        console.log('[hasInsuranceType] Checking for:', insuranceType);
        console.log('[hasInsuranceType] insuranceData:', this.insuranceData);

        if (!this.insuranceData || !Array.isArray(this.insuranceData)) {
            console.log('[hasInsuranceType] No insurance data or not array');
            return false;
        }

        const found = this.insuranceData.some(item => {
            console.log('[hasInsuranceType] Checking item:', item, 'insurance_type:', item.insurance_type);
            return item.insurance_type === insuranceType;
        });

        console.log('[hasInsuranceType] Result for', insuranceType, ':', found);
        return found;
    }

    /**
     * Filter fields based on conditional display rules
     */
    filterConditionalFields(fields) {
        return fields.filter(field => {
            // If no conditional display rule, always show
            if (!field.conditional_display) {
                return true;
            }

            // Check if the condition is met
            const { check_module, insurance_type } = field.conditional_display;

            if (check_module === 'insurance' && insurance_type) {
                return this.hasInsuranceType(insurance_type);
            }

            return true;
        });
    }

    /**
     * Load schema from JSON file
     */
    async loadSchema(schemaName) {
        if (this.schemas[schemaName]) {
            return this.schemas[schemaName];
        }

        try {
            const response = await fetch(`../schemas/${schemaName}.json`);
            const schema = await response.json();
            this.schemas[schemaName] = schema;
            return schema;
        } catch (error) {
            console.error(`Error loading schema ${schemaName}:`, error);
            return null;
        }
    }

    /**
     * Generate form from schema
     */
    generateForm(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'schema-form';

        // Add title with brown header
        if (schema.title) {
            const headerDiv = document.createElement('div');
            headerDiv.className = 'module-header';

            const headerContent = document.createElement('div');
            headerContent.className = 'd-flex justify-content-between align-items-center';

            const titleSection = document.createElement('div');
            const title = document.createElement('h4');
            title.textContent = schema.title;
            titleSection.appendChild(title);

            // Add description in header if available
            if (schema.description) {
                const desc = document.createElement('p');
                desc.className = 'module-subtitle';
                desc.textContent = schema.description;
                titleSection.appendChild(desc);
            }

            // Add zoom controls
            const zoomControls = document.createElement('div');
            zoomControls.className = 'zoom-controls';
            zoomControls.innerHTML = `
                <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
                <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
            `;

            headerContent.appendChild(titleSection);
            headerContent.appendChild(zoomControls);
            headerDiv.appendChild(headerContent);

            container.appendChild(headerDiv);
        } else if (schema.description) {
            // If no title but has description
            const desc = document.createElement('p');
            desc.className = 'text-muted mb-4';
            desc.textContent = schema.description;
            container.appendChild(desc);
        }

        // Generate based on type
        if (schema.type === 'table') {
            container.appendChild(this.generateTable(schema, data));
        } else if (schema.sections) {
            // Check if this is the expenses schema (has costs or litigation sections)
            const isExpensesSchema = schema.sections.some(s => s.id === 'costs' || s.id === 'litigation');

            // Check if this is the medical bills schema (has special_entries or providers sections)
            const isMedicalBillsSchema = schema.sections.some(s => s.id === 'special_entries' || s.id === 'providers');

            if (isExpensesSchema) {
                // Use 2-column module for expenses
                container.appendChild(this.generateExpensesModule(schema, data));
            } else if (isMedicalBillsSchema) {
                // Use 2-column module for medical bills
                container.appendChild(this.generateMedicalBillsModule(schema, data));
            } else {
                // Default: render all sections sequentially
                schema.sections.forEach(section => {
                    container.appendChild(this.generateSection(section, data[section.id] || {}));
                });
            }
        }

        return container;
    }

    /**
     * Generate table form
     */
    generateTable(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'table-form mb-4';

        // Check if this is insurance schema (has insurance_type field)
        const isInsuranceSchema = schema.fields.some(f => f.name === 'insurance_type');

        // Check if this is negotiation schema (has offer_type field)
        const isNegotiationSchema = schema.fields.some(f => f.name === 'offer_type');

        // Check if this is expenses schema (has costs or litigation sections)
        const isExpensesSchema = schema.sections && schema.sections.length > 0 && schema.sections.some(s => s.id === 'costs' || s.id === 'litigation');

        // Check if this is medical bills schema (has special_entries or providers sections)
        const isMedicalBillsSchema = schema.sections && schema.sections.length > 0 && schema.sections.some(s => s.id === 'special_entries' || s.id === 'providers');

        if (isInsuranceSchema) {
            // Use 2-column module layout for insurance (like negotiation)
            return this.generateInsuranceModule(schema, data);
        }

        if (isNegotiationSchema) {
            // Use 3-stage negotiation module
            return this.generateNegotiationModule(schema, data);
        }

        if (isExpensesSchema) {
            // Use 2-column module for expenses
            return this.generateExpensesModule(schema, data);
        }

        if (isMedicalBillsSchema) {
            // Use 2-column module for medical bills
            return this.generateMedicalBillsModule(schema, data);
        }

        // Original table layout for other schemas
        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-responsive';

        const table = document.createElement('table');
        table.className = 'table table-bordered';
        table.style.tableLayout = 'fixed';
        table.style.width = '100%';

        // Table header
        const thead = document.createElement('thead');
        thead.style.backgroundColor = '#21130d';
        thead.style.color = '#ffffff';
        const headerRow = document.createElement('tr');

        schema.fields.forEach(field => {
            const th = document.createElement('th');
            th.textContent = field.label;
            th.style.backgroundColor = '#21130d';
            th.style.color = '#ffffff';
            th.style.borderColor = '#21130d';

            // Set column widths based on field type and name
            if (field.type === 'date') {
                th.style.width = '140px';
                th.style.minWidth = '140px';
            } else if (field.type === 'currency') {
                th.style.width = '160px';
                th.style.minWidth = '160px';
            } else if (field.type === 'select') {
                th.style.width = '160px';
                th.style.minWidth = '160px';
            } else if (field.name === 'payee') {
                th.style.width = '150px';
                th.style.minWidth = '150px';
            } else if (field.name === 'description') {
                th.style.width = '200px';
                th.style.minWidth = '200px';
            }

            if (field.required) {
                th.innerHTML += ' <span class="text-danger">*</span>';
            }
            headerRow.appendChild(th);
        });

        // Actions column
        const actionsHeader = document.createElement('th');
        actionsHeader.textContent = 'Actions';
        actionsHeader.style.width = '100px';
        actionsHeader.style.backgroundColor = '#21130d';
        actionsHeader.style.color = '#ffffff';
        actionsHeader.style.borderColor = '#21130d';
        headerRow.appendChild(actionsHeader);

        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Table body
        const tbody = document.createElement('tbody');
        tbody.setAttribute('data-table-body', '');

        // Add section ID if provided
        if (schema.sectionId) {
            tbody.setAttribute('data-section-id', schema.sectionId);
        }

        // Add existing rows
        const rows = data.providers || data.expenses || data.offers || data.insurance || [];
        rows.forEach((rowData, index) => {
            tbody.appendChild(this.generateTableRow(schema.fields, rowData, index));
        });

        // Add empty row if no data
        if (rows.length === 0) {
            tbody.appendChild(this.generateTableRow(schema.fields, {}, 0));
        }

        table.appendChild(tbody);

        // Table footer with totals
        if (schema.calculations) {
            const tfoot = document.createElement('tfoot');
            tfoot.setAttribute('data-table-footer', '');
            table.appendChild(tfoot);
        }

        tableWrapper.appendChild(table);
        container.appendChild(tableWrapper);

        // Add row button
        if (schema.display?.show_add_button !== false) {
            const addButton = document.createElement('button');
            addButton.type = 'button';
            addButton.className = 'btn btn-outline-primary btn-sm mt-2';
            addButton.textContent = '+ Add Row';
            addButton.addEventListener('click', () => {
                const newRow = this.generateTableRow(schema.fields, {}, tbody.children.length);
                tbody.appendChild(newRow);
                this.triggerCalculation();
            });
            container.appendChild(addButton);
        }

        return container;
    }

    /**
     * Generate card-based table for insurance
     */
    generateCardBasedTable(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'insurance-accordion-container mb-4';

        // Section header with zoom controls
        const sectionHeader = document.createElement('div');
        sectionHeader.className = 'insurance-section-header';

        const headerContent = document.createElement('div');
        headerContent.className = 'd-flex justify-content-between align-items-center';

        const titleSection = document.createElement('div');
        const title = document.createElement('h2');
        title.className = 'insurance-section-title';
        title.textContent = schema.title || 'Insurance Information';

        const subtitle = document.createElement('p');
        subtitle.className = 'insurance-section-subtitle';
        subtitle.textContent = schema.description || 'Manage all insurance-related recoveries and payments';

        titleSection.appendChild(title);
        titleSection.appendChild(subtitle);

        // Add zoom controls
        const zoomControls = document.createElement('div');
        zoomControls.className = 'zoom-controls';
        zoomControls.innerHTML = `
            <button class="btn btn-sm btn-outline-secondary zoom-btn active" data-zoom="100">100%</button>
            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="75">75%</button>
            <button class="btn btn-sm btn-outline-secondary zoom-btn" data-zoom="50">50%</button>
        `;

        headerContent.appendChild(titleSection);
        headerContent.appendChild(zoomControls);
        sectionHeader.appendChild(headerContent);
        container.appendChild(sectionHeader);

        // Get insurance type options
        const typeField = schema.fields.find(f => f.name === 'insurance_type');
        const insuranceTypes = typeField?.options || [];

        // Group existing items by type
        const items = data.insurance || [];
        const groupedItems = {};
        insuranceTypes.forEach(opt => {
            groupedItems[opt.value] = items.filter(item => item.insurance_type === opt.value);
        });

        // Store schema for later use
        container.dataset.schemaFields = JSON.stringify(schema.fields);

        // Add button to open modal for insurance type selection
        const selectorDiv = document.createElement('div');
        selectorDiv.className = 'mb-4';

        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.className = 'btn btn-primary';
        addButton.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style="margin-right: 6px;"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/></svg>Add Entry';

        addButton.addEventListener('click', () => {
            this.showInsuranceTypeModalOld(insuranceTypes, (selectedType) => {
                // Find summary cards container
                const summaryGrid = container.querySelector('.insurance-summary-grid');
                if (!summaryGrid) return;

                // Get all items to determine next index
                const allCards = summaryGrid.querySelectorAll('.insurance-summary-card');
                const newIndex = allCards.length;

                // Create new item with pre-selected type
                const newItemData = { insurance_type: selectedType, amount: 0 };
                const newSummaryCard = this.generateInsuranceSummaryCard(schema.fields, newItemData, newIndex);
                summaryGrid.appendChild(newSummaryCard);

                // Show detail immediately for new entry
                this.showInsuranceDetail(schema.fields, newItemData, newIndex);

                this.triggerCalculation();

                // Dispatch custom event for insurance update
                console.log('[Add Entry] Dispatching insuranceUpdated event');
                document.dispatchEvent(new CustomEvent('insuranceUpdated'));
            });
        });

        selectorDiv.appendChild(addButton);
        container.appendChild(selectorDiv);

        // Create summary cards grid
        const summaryGrid = document.createElement('div');
        summaryGrid.className = 'insurance-summary-grid';
        summaryGrid.setAttribute('data-cards-body', '');
        summaryGrid.style.display = 'grid';
        summaryGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
        summaryGrid.style.gap = '1.5rem';
        summaryGrid.style.marginBottom = '2rem';

        // Add existing items as summary cards
        items.forEach((itemData, index) => {
            const summaryCard = this.generateInsuranceSummaryCard(schema.fields, itemData, index);
            summaryGrid.appendChild(summaryCard);
        });

        container.appendChild(summaryGrid);

        // Create detail section (initially hidden)
        const detailSection = document.createElement('div');
        detailSection.className = 'insurance-detail-section';
        detailSection.setAttribute('data-detail-section', '');
        detailSection.style.display = 'none';
        detailSection.style.marginTop = '2rem';

        container.appendChild(detailSection);

        // Calculations summary
        if (schema.calculations) {
            const summaryDiv = document.createElement('div');
            summaryDiv.className = 'insurance-summary mt-4';
            summaryDiv.setAttribute('data-table-footer', '');
            container.appendChild(summaryDiv);
        }

        return container;
    }

    /**
     * Generate negotiation cards
     */
    generateNegotiationCards(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'negotiation-cards-container mb-4';

        // Header with Add Offer button
        const headerDiv = document.createElement('div');
        headerDiv.style.display = 'flex';
        headerDiv.style.justifyContent = 'flex-end';
        headerDiv.style.marginBottom = '1rem';

        // Add button in header
        if (schema.display?.show_add_button !== false) {
            const addButton = document.createElement('button');
            addButton.type = 'button';
            addButton.className = 'btn btn-primary';
            addButton.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style="margin-right: 6px;"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/></svg>Add Offer';
            addButton.addEventListener('click', () => {
                const newCard = this.generateNegotiationCard(schema.fields, {}, cardsGrid.children.length);
                cardsGrid.appendChild(newCard);
                this.triggerCalculation();
            });
            headerDiv.appendChild(addButton);
        }

        container.appendChild(headerDiv);

        // Cards grid
        const cardsGrid = document.createElement('div');
        cardsGrid.className = 'row g-3';
        cardsGrid.setAttribute('data-cards-body', '');

        // Add existing cards
        const items = data.offers || [];
        items.forEach((itemData, index) => {
            cardsGrid.appendChild(this.generateNegotiationCard(schema.fields, itemData, index));
        });

        // Add empty card if no data
        if (items.length === 0) {
            cardsGrid.appendChild(this.generateNegotiationCard(schema.fields, {}, 0));
        }

        container.appendChild(cardsGrid);

        return container;
    }

    /**
     * Generate negotiation card
     */
    generateNegotiationCard(fields, data = {}, index = 0) {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4';

        const card = document.createElement('div');
        card.className = 'negotiation-card collapsed';

        const typeColors = {
            '3rd_party': '#3b82f6',
            'um_uim': '#10b981',
            'beasley': '#f59e0b',
            'pip': '#8b5cf6',
            'other': '#6b7280'
        };

        const typeColor = typeColors[data.offer_type] || '#6b7280';
        card.style.borderLeft = `5px solid ${typeColor}`;

        // Settled badge
        if (data.settled) {
            const settledBadge = document.createElement('div');
            settledBadge.className = 'settled-badge';
            settledBadge.textContent = 'Settled';
            card.appendChild(settledBadge);
        }

        // Card header
        const cardHeader = document.createElement('div');
        cardHeader.className = 'card-header accordion-header';

        const carrierInfo = document.createElement('div');
        carrierInfo.className = 'carrier-info flex-grow-1';
        carrierInfo.style.cursor = 'pointer';

        // Carrier name
        const carrierName = document.createElement('h6');
        carrierName.textContent = data.carrier_name || 'New Offer';
        carrierName.style.marginBottom = '0.25rem';
        carrierInfo.appendChild(carrierName);

        // Type label
        const typeField = fields.find(f => f.name === 'offer_type');
        const typeLabel = typeField?.options?.find(o => o.value === data.offer_type)?.label || '';
        const typeDiv = document.createElement('div');
        typeDiv.className = 'offer-type-label';
        typeDiv.style.fontSize = '0.75rem';
        typeDiv.style.color = '#6b7280';
        typeDiv.style.marginBottom = '0.25rem';
        typeDiv.textContent = typeLabel;
        carrierInfo.appendChild(typeDiv);

        // Offer amount
        const offerAmount = document.createElement('div');
        offerAmount.className = 'offer-amount';
        if (data.top_offer) {
            const amount = parseFloat(data.top_offer.toString().replace(/,/g, ''));
            offerAmount.textContent = `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        carrierInfo.appendChild(offerAmount);

        // Add click event to carrier info only
        carrierInfo.addEventListener('click', () => {
            card.classList.toggle('collapsed');
        });

        cardHeader.appendChild(carrierInfo);

        // Header buttons container
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.gap = '0.5rem';
        buttonsContainer.style.alignItems = 'center';
        buttonsContainer.style.justifyContent = 'flex-end';
        buttonsContainer.style.width = '33.33%';

        // Delete button (badge style matching settled)
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'delete-badge-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
        deleteBtn.style.color = 'white';
        deleteBtn.style.padding = '0.25rem 0.5rem';
        deleteBtn.style.borderRadius = '12px';
        deleteBtn.style.fontSize = '0.65rem';
        deleteBtn.style.fontWeight = '600';
        deleteBtn.style.textTransform = 'uppercase';
        deleteBtn.style.boxShadow = '0 2px 4px rgba(239, 68, 68, 0.3)';
        deleteBtn.style.border = 'none';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.style.height = 'fit-content';
        deleteBtn.style.alignSelf = 'center';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this offer?')) {
                col.remove();
                this.triggerCalculation();
            }
        });

        // Settled badge in header (inline)
        const settledBadgeInline = document.createElement('span');
        settledBadgeInline.className = 'settled-badge-inline';
        settledBadgeInline.textContent = 'SETTLED';
        settledBadgeInline.style.display = data.settled ? 'inline-block' : 'none';
        settledBadgeInline.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        settledBadgeInline.style.color = 'white';
        settledBadgeInline.style.padding = '0.25rem 0.5rem';
        settledBadgeInline.style.borderRadius = '12px';
        settledBadgeInline.style.fontSize = '0.65rem';
        settledBadgeInline.style.fontWeight = '600';
        settledBadgeInline.style.textTransform = 'uppercase';
        settledBadgeInline.style.boxShadow = '0 2px 4px rgba(16, 185, 129, 0.3)';
        settledBadgeInline.style.height = 'fit-content';
        settledBadgeInline.style.alignSelf = 'center';

        // Add accordion toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'accordion-toggle';
        toggleBtn.setAttribute('aria-label', 'Toggle offer details');
        toggleBtn.innerHTML = '<svg class="accordion-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="M6 8l4 4 4-4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        buttonsContainer.appendChild(deleteBtn);
        buttonsContainer.appendChild(settledBadgeInline);
        buttonsContainer.appendChild(toggleBtn);
        cardHeader.appendChild(buttonsContainer);
        card.appendChild(cardHeader);

        // Accordion content wrapper
        const accordionContent = document.createElement('div');
        accordionContent.className = 'accordion-content';

        // Fields grid
        const fieldsGrid = document.createElement('div');
        fieldsGrid.className = 'row g-2';

        fields.forEach(field => {
            const colDiv = document.createElement('div');
            if (field.type === 'textarea') {
                colDiv.className = 'col-12';
            } else if (field.type === 'checkbox') {
                colDiv.className = 'col-12';
            } else {
                colDiv.className = 'col-md-6';
            }

            const formGroup = document.createElement('div');
            formGroup.className = 'mb-2';

            const label = document.createElement('label');
            label.className = 'form-label';
            label.textContent = field.label;
            formGroup.appendChild(label);

            let input = this.generateField(field, data[field.name], `card-${index}`);

            // Add small class to inputs
            if (input.classList.contains('form-control')) {
                input.classList.add('form-control-sm');
            }
            if (input.classList.contains('form-select')) {
                input.classList.add('form-select-sm');
            }

            // Update header when carrier name or amount changes
            if (field.name === 'carrier_name') {
                input.addEventListener('input', (e) => {
                    carrierName.textContent = e.target.value || 'New Offer';
                });
            }

            if (field.name === 'top_offer') {
                input.addEventListener('input', (e) => {
                    const value = parseFloat(e.target.value.replace(/,/g, '')) || 0;
                    offerAmount.textContent = value ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '';
                });
            }

            if (field.name === 'offer_type') {
                input.addEventListener('change', (e) => {
                    const newColor = typeColors[e.target.value] || '#6b7280';
                    card.style.borderLeft = `5px solid ${newColor}`;
                    // Update type label
                    const newTypeLabel = typeField?.options?.find(o => o.value === e.target.value)?.label || '';
                    typeDiv.textContent = newTypeLabel;
                });
            }

            if (field.name === 'settled') {
                input.addEventListener('change', (e) => {
                    // Update inline badge in header
                    settledBadgeInline.style.display = e.target.checked ? 'inline-block' : 'none';

                    // Auto-populate settled_date with today's date
                    if (e.target.checked) {
                        const dateInput = card.querySelector('input[name$="settled_date"]');
                        if (dateInput && !dateInput.value) {
                            const today = new Date().toISOString().split('T')[0];
                            dateInput.value = today;
                        }
                    } else {
                        // Clear settled_date when unchecked
                        const dateInput = card.querySelector('input[name$="settled_date"]');
                        if (dateInput) {
                            dateInput.value = '';
                        }
                    }
                });
            }

            formGroup.appendChild(input);
            colDiv.appendChild(formGroup);
            fieldsGrid.appendChild(colDiv);
        });

        accordionContent.appendChild(fieldsGrid);
        card.appendChild(accordionContent);

        // Toggle button click handler
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.toggle('collapsed');
        });

        col.appendChild(card);

        return col;
    }

    /**
     * Generate negotiation module with 3-stage interface
     * Stage 1: Carrier selection form (hidden by default)
     * Stage 2: Card list view (visible by default)
     * Stage 3: Detailed history view (hidden by default)
     */
    generateNegotiationModule(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'negotiation-module';

        // Get negotiations data
        const negotiations = data.negotiations || [];

        // Store reference for data collection
        container._negotiations = negotiations;

        // Create 2-column layout container
        const layoutContainer = document.createElement('div');
        layoutContainer.style.cssText = `
            display: grid;
            grid-template-columns: 380px 1fr;
            gap: 24px;
            align-items: start;
        `;

        // Left column: Cards
        const leftColumn = document.createElement('div');
        leftColumn.style.cssText = `
            position: sticky;
            top: 20px;
            max-height: calc(100vh - 40px);
            overflow-y: auto;
        `;

        // Right column: Details
        const rightColumn = document.createElement('div');
        rightColumn.style.minHeight = '400px';

        // Create Stage 1: Carrier Selection (hidden by default)
        const stage1 = this.generateNegotiationStage1(schema);
        stage1.style.display = 'none';
        stage1.setAttribute('data-stage', '1');

        // Create Stage 2: Card List View (visible by default) - goes in LEFT column
        const stage2 = this.generateNegotiationStage2(schema, negotiations);
        stage2.setAttribute('data-stage', '2');
        leftColumn.appendChild(stage2);

        // Create Stage 3: Detailed History View (hidden by default) - goes in RIGHT column
        const stage3 = document.createElement('div');
        stage3.className = 'negotiation-stage-3';
        stage3.style.display = 'none';
        stage3.setAttribute('data-stage', '3');
        rightColumn.appendChild(stage3);

        // Add empty state message to right column
        const emptyState = document.createElement('div');
        emptyState.className = 'negotiation-empty-state';
        emptyState.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
            color: #94a3b8;
            min-height: 400px;
        `;
        emptyState.innerHTML = `
            <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-bottom: 16px; opacity: 0.5;">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <div style="font-size: 1.125rem; font-weight: 600; margin-bottom: 8px; color: #64748b;">Select a Negotiation</div>
            <div style="font-size: 0.95rem;">Click on a card to view negotiation details and history</div>
        `;
        rightColumn.appendChild(emptyState);

        // Append columns to layout
        layoutContainer.appendChild(leftColumn);
        layoutContainer.appendChild(rightColumn);

        // Add stage1 (full width when shown) and layout to container
        container.appendChild(stage1);
        container.appendChild(layoutContainer);

        // Navigation helper function
        const showStage = (stageNumber) => {
            if (stageNumber === 1) {
                stage1.style.display = 'block';
                layoutContainer.style.display = 'none';
            } else if (stageNumber === 2) {
                stage1.style.display = 'none';
                layoutContainer.style.display = 'grid';
                stage3.style.display = 'none';
                emptyState.style.display = 'flex';
            } else if (stageNumber === 3) {
                stage1.style.display = 'none';
                layoutContainer.style.display = 'grid';
                stage3.style.display = 'block';
                emptyState.style.display = 'none';
            }
        };

        // Store navigation function for use by child elements
        container.showStage = showStage;
        container.stage3Container = stage3;
        container.stage2Container = stage2;
        container.leftColumn = leftColumn;
        container.rightColumn = rightColumn;
        container.emptyState = emptyState;
        container.negotiationsData = negotiations;
        container.schema = schema;

        return container;
    }

    /**
     * Generate Insurance Module with 2-column layout (similar to Negotiation)
     */
    generateInsuranceModule(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'insurance-module';

        // Get insurance data
        const insurances = data.insurance || [];

        // Store reference for data collection
        container._insurances = insurances;

        // Create 2-column layout container
        const layoutContainer = document.createElement('div');
        layoutContainer.style.cssText = `
            display: grid;
            grid-template-columns: 380px 1fr;
            gap: 24px;
            align-items: start;
        `;

        // Left column: Cards list
        const leftColumn = document.createElement('div');
        leftColumn.style.cssText = `
            position: sticky;
            top: 20px;
            max-height: calc(100vh - 40px);
            overflow-y: auto;
        `;

        // Right column: Details
        const rightColumn = document.createElement('div');
        rightColumn.style.minHeight = '400px';

        // Create Stage 1: Insurance Type Selection (hidden by default)
        const stage1 = this.generateInsuranceStage1(schema);
        stage1.style.display = 'none';
        stage1.setAttribute('data-stage', '1');

        // Create Stage 2: Card List View (visible by default) - goes in LEFT column
        const stage2 = this.generateInsuranceStage2(schema, insurances);
        stage2.setAttribute('data-stage', '2');
        leftColumn.appendChild(stage2);

        // Create Stage 3: Detailed View (hidden by default) - goes in RIGHT column
        const stage3 = document.createElement('div');
        stage3.className = 'insurance-stage-3';
        stage3.style.display = 'none';
        stage3.setAttribute('data-stage', '3');
        rightColumn.appendChild(stage3);

        // Add empty state message to right column
        const emptyState = document.createElement('div');
        emptyState.className = 'insurance-empty-state';
        emptyState.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
            color: #94a3b8;
            min-height: 400px;
        `;
        emptyState.innerHTML = `
            <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-bottom: 16px; opacity: 0.5;">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <div style="font-size: 1.125rem; font-weight: 600; margin-bottom: 8px; color: #64748b;">Select an Insurance</div>
            <div style="font-size: 0.95rem;">Click on a card to view insurance details</div>
        `;
        rightColumn.appendChild(emptyState);

        // Append columns to layout
        layoutContainer.appendChild(leftColumn);
        layoutContainer.appendChild(rightColumn);

        // Add stage1 (full width when shown) and layout to container
        container.appendChild(stage1);
        container.appendChild(layoutContainer);

        // Navigation helper function
        const showStage = (stageNumber) => {
            if (stageNumber === 1) {
                stage1.style.display = 'block';
                layoutContainer.style.display = 'none';
            } else if (stageNumber === 2) {
                stage1.style.display = 'none';
                layoutContainer.style.display = 'grid';
                stage3.style.display = 'none';
                emptyState.style.display = 'flex';
            } else if (stageNumber === 3) {
                stage1.style.display = 'none';
                layoutContainer.style.display = 'grid';
                stage3.style.display = 'block';
                emptyState.style.display = 'none';
            }
        };

        // Store navigation function for use by child elements
        container.showStage = showStage;
        container.stage3Container = stage3;
        container.stage2Container = stage2;
        container.leftColumn = leftColumn;
        container.rightColumn = rightColumn;
        container.emptyState = emptyState;
        container.insurancesData = insurances;
        container.schema = schema;

        return container;
    }

    /**
     * Generate Insurance Stage 1: Insurance Type Selection
     */
    generateInsuranceStage1(schema) {
        const stage = document.createElement('div');
        stage.className = 'insurance-stage-1';

        // Header with back button
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.75rem 2rem;
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            border-radius: 12px;
            color: white;
            margin-bottom: 2rem;
        `;

        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.textContent = '← Back';
        backBtn.style.cssText = `
            background: rgba(255, 255, 255, 0.15);
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            padding: 0.5rem 1rem;
            border-radius: 6px;
            margin-right: 1rem;
        `;
        backBtn.addEventListener('click', () => {
            const module = stage.closest('.insurance-module');
            if (module && module.showStage) {
                module.showStage(2);
            }
        });

        const headerText = document.createElement('span');
        headerText.textContent = 'Add New Insurance';
        headerText.style.cssText = `
            font-size: 1.5rem;
            font-weight: 700;
        `;

        header.appendChild(backBtn);
        header.appendChild(headerText);
        stage.appendChild(header);

        // Insurance Type Options
        const typeField = schema.fields.find(f => f.name === 'insurance_type');
        const insuranceTypes = typeField?.options || [];

        const optionsContainer = document.createElement('div');
        optionsContainer.style.cssText = `
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 1rem;
        `;

        insuranceTypes.forEach(option => {
            const optionCard = document.createElement('div');
            optionCard.style.cssText = `
                padding: 1.5rem;
                border: 2px solid #e5e7eb;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s;
                background: white;
            `;

            optionCard.addEventListener('mouseenter', () => {
                optionCard.style.borderColor = '#3b82f6';
                optionCard.style.background = '#eff6ff';
            });

            optionCard.addEventListener('mouseleave', () => {
                optionCard.style.borderColor = '#e5e7eb';
                optionCard.style.background = 'white';
            });

            optionCard.addEventListener('click', () => {
                const module = stage.closest('.insurance-module');
                if (!module) return;

                // Create new insurance with selected type
                const newInsurance = { insurance_type: option.value };
                const newIndex = (module.insurancesData || []).length;

                // Add to data
                module.insurancesData.push(newInsurance);

                // Update Stage 2 (card list)
                const newStage2 = this.generateInsuranceStage2(module.schema, module.insurancesData);
                const oldStage2 = module.stage2Container;
                if (oldStage2 && oldStage2.parentNode) {
                    oldStage2.parentNode.replaceChild(newStage2, oldStage2);
                    module.stage2Container = newStage2;
                }

                // Show detail view for new insurance
                const stage3 = this.generateInsuranceStage3(module.schema, newInsurance, newIndex);
                module.stage3Container.innerHTML = '';
                module.stage3Container.appendChild(stage3);

                // Navigate to detail view
                module.showStage(3);

                this.triggerCalculation();
            });

            const optionTitle = document.createElement('div');
            optionTitle.textContent = option.label;
            optionTitle.style.cssText = `
                font-weight: 600;
                font-size: 1.125rem;
                color: #1e293b;
            `;

            optionCard.appendChild(optionTitle);
            optionsContainer.appendChild(optionCard);
        });

        stage.appendChild(optionsContainer);

        return stage;
    }

    /**
     * Generate Insurance Stage 2: Card List (Negotiation style)
     */
    generateInsuranceStage2(schema, insurances = []) {
        const stage = document.createElement('div');
        stage.className = 'insurance-stage-2';

        // Header (Minimalist 3-Color Design - Navy)
        const header = document.createElement('div');
        header.className = 'insurance-header';
        header.style.cssText = `
            background: white;
            color: #0f172a;
            font-size: 1.9rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            padding: 1rem 1.5rem;
            border-radius: 0;
            border-bottom: 3px solid #ffc107;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            letter-spacing: -0.02em;
            line-height: 1.3;
        `;
        header.textContent = 'Insurance';
        stage.appendChild(header);

        // Cards list (vertical stack)
        const list = document.createElement('div');
        list.className = 'insurance-cards-list';
        list.setAttribute('data-cards-body', '');
        list.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-bottom: 1.5rem;
        `;

        insurances.forEach((insurance, index) => {
            const card = this.generateInsuranceCardSimple(insurance, index);
            list.appendChild(card);
        });

        stage.appendChild(list);

        // Add New button (Minimalist 3-Color Design - Brown dashed border)
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.textContent = '+ Add New';
        addBtn.style.cssText = `
            width: 100%;
            padding: 1rem;
            border: 2px dashed #8B4513;
            background: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            font-weight: 600;
            color: #8B4513;
            cursor: pointer;
            transition: all 0.2s ease;
            border-radius: 0;
        `;

        addBtn.addEventListener('mouseenter', () => {
            addBtn.style.borderColor = '#6B3410';
            addBtn.style.background = '#FFF8F0';
            addBtn.style.color = '#6B3410';
        });

        addBtn.addEventListener('mouseleave', () => {
            addBtn.style.borderColor = '#8B4513';
            addBtn.style.background = 'white';
            addBtn.style.color = '#8B4513';
        });

        addBtn.addEventListener('click', () => {
            // Show modal instead of stage 1
            const module = stage.closest('.insurance-module');
            const typeField = schema.fields.find(f => f.name === 'insurance_type');
            const insuranceTypes = typeField?.options || [];
            this.showInsuranceTypeModal(insuranceTypes, schema, module);
        });

        stage.appendChild(addBtn);

        return stage;
    }

    /**
     * Generate simple insurance card for list view (Negotiation style)
     */
    generateInsuranceCardSimple(insurance, index) {
        const card = document.createElement('div');
        card.className = 'insurance-card-item';
        card.style.cssText = `
            background: white;
            border-radius: 8px;
            padding: 1.125rem 1rem;
            border: 1px solid #cbd5e1;
            cursor: pointer;
            transition: all 0.2s ease;
            position: relative;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
            margin-bottom: 12px;
        `;
        card.dataset.insuranceIndex = index;

        // Left accent bar (animated on hover)
        const accentBar = document.createElement('div');
        accentBar.style.cssText = `
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 0;
            background: #f39c12;
            transition: width 0.3s ease;
        `;
        card.appendChild(accentBar);

        // Hover effects
        card.addEventListener('mouseenter', () => {
            accentBar.style.width = '4px';
            card.style.background = '#fafafa';
            card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
            card.style.transform = 'translateY(-2px)';
        });

        card.addEventListener('mouseleave', () => {
            if (!card.classList.contains('active')) {
                accentBar.style.width = '0';
                card.style.background = 'white';
                card.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.06)';
                card.style.transform = 'translateY(0)';
            }
        });

        card.addEventListener('click', () => {
            const module = card.closest('.insurance-module');
            if (!module) return;

            // Mark as active (keep all cards visible - don't hide)
            const allCards = card.parentElement.querySelectorAll('[data-insurance-index]');
            allCards.forEach(c => {
                c.classList.remove('active');
                c.style.background = 'white';
                const bar = c.querySelector('div');
                if (bar) bar.style.width = '0';
            });

            // Mark selected card as active
            card.classList.add('active');
            card.style.background = '#fafafa';
            accentBar.style.width = '4px';

            // Show detail view
            const stage3 = this.generateInsuranceStage3(module.schema, insurance, index);
            module.stage3Container.innerHTML = '';
            module.stage3Container.appendChild(stage3);

            module.showStage(3);
        });

        // Insurance Type (like carrier name in negotiation)
        const typeField = card.closest('.insurance-module')?.schema?.fields.find(f => f.name === 'insurance_type');
        const typeOption = typeField?.options?.find(o => o.value === insurance.insurance_type);
        const typeLabel = typeOption?.label || insurance.insurance_type || 'Unknown';

        const carrierName = document.createElement('div');
        carrierName.style.cssText = `
            font-size: 1.05rem;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 0.375rem;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.3;
        `;
        carrierName.textContent = (insurance.carrier_name || typeLabel).toUpperCase();

        // Type (like offer type in negotiation)
        const type = document.createElement('div');
        type.style.cssText = `
            font-size: 0.8rem;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        `;
        type.textContent = typeLabel;

        card.appendChild(carrierName);
        card.appendChild(type);

        return card;
    }

    /**
     * Show Insurance Type Selection Modal (Original Design)
     */
    showInsuranceTypeModal(insuranceTypes, schema, module) {
        // Create modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'insurance-modal-overlay';
        modalOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            animation: fadeIn 0.2s ease;
        `;

        // Create modal dialog
        const modalDialog = document.createElement('div');
        modalDialog.style.cssText = `
            background: white;
            border-radius: 0;
            border-left: 6px solid #f59e0b;
            box-shadow: 0 30px 90px rgba(0, 0, 0, 0.2);
            max-width: 480px;
            width: 90%;
            max-height: 80vh;
            overflow: hidden;
            animation: slideUp 0.3s ease;
        `;

        // Modal header
        const modalHeader = document.createElement('div');
        modalHeader.style.cssText = `
            padding: 40px 35px 30px 35px;
            position: relative;
        `;

        const title = document.createElement('h3');
        title.textContent = 'Select Insurance Type';
        title.style.cssText = `
            margin: 0;
            font-size: 1.4rem;
            font-weight: 300;
            color: #0f172a;
            letter-spacing: 0.5px;
        `;

        const subtitle = document.createElement('p');
        subtitle.textContent = 'Choose the type of insurance coverage to add';
        subtitle.style.cssText = `
            margin: 8px 0 0 0;
            font-size: 0.85rem;
            color: #64748b;
            font-weight: 400;
        `;

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.innerHTML = '×';
        closeButton.style.cssText = `
            position: absolute;
            top: 35px;
            right: 35px;
            background: none;
            border: none;
            font-size: 1.5rem;
            color: #cbd5e1;
            cursor: pointer;
            transition: all 0.2s ease;
            padding: 0;
            line-height: 1;
        `;

        closeButton.addEventListener('mouseenter', () => {
            closeButton.style.color = '#0f172a';
            closeButton.style.transform = 'rotate(90deg)';
        });

        closeButton.addEventListener('mouseleave', () => {
            closeButton.style.color = '#cbd5e1';
            closeButton.style.transform = 'rotate(0deg)';
        });

        closeButton.addEventListener('click', () => {
            document.body.removeChild(modalOverlay);
        });

        modalHeader.appendChild(title);
        modalHeader.appendChild(subtitle);
        modalHeader.appendChild(closeButton);

        // Modal body
        const modalBody = document.createElement('div');
        modalBody.className = 'minimalist-modal-body';
        modalBody.style.cssText = `
            padding: 0 35px 40px 35px;
            max-height: 400px;
            overflow-y: auto;
        `;

        // Create insurance type selection options
        insuranceTypes.forEach((type, index) => {
            const option = document.createElement('div');
            option.className = 'modal-option-item';
            option.textContent = type.label;
            option.style.cssText = `
                padding: 18px 0;
                border-bottom: ${index < insuranceTypes.length - 1 ? '1px solid #f1f5f9' : 'none'};
                cursor: pointer;
                transition: all 0.2s ease;
                font-weight: 400;
                color: #475569;
                font-size: 1rem;
                position: relative;
            `;

            // Left line indicator
            const lineIndicator = document.createElement('span');
            lineIndicator.style.cssText = `
                position: absolute;
                left: -35px;
                top: 50%;
                transform: translateY(-50%);
                width: 0;
                height: 2px;
                background: #10b981;
                transition: all 0.3s ease;
            `;
            option.appendChild(lineIndicator);

            option.addEventListener('mouseenter', () => {
                option.style.color = '#10b981';
                option.style.paddingLeft = '10px';
                lineIndicator.style.width = '20px';
            });

            option.addEventListener('mouseleave', () => {
                option.style.color = '#475569';
                option.style.paddingLeft = '0';
                lineIndicator.style.width = '0';
            });

            option.addEventListener('click', () => {
                if (!module) {
                    console.error('Insurance module not found');
                    return;
                }

                // Create new insurance with selected type
                const newInsurance = { insurance_type: type.value };
                const newIndex = (module.insurancesData || []).length;

                // Add to data
                module.insurancesData.push(newInsurance);

                // Update Stage 2 (card list)
                const newStage2 = this.generateInsuranceStage2(module.schema, module.insurancesData);
                const oldStage2 = module.stage2Container;
                if (oldStage2 && oldStage2.parentNode) {
                    oldStage2.parentNode.replaceChild(newStage2, oldStage2);
                    module.stage2Container = newStage2;
                }

                // Show detail view for new insurance
                const stage3 = this.generateInsuranceStage3(module.schema, newInsurance, newIndex);
                module.stage3Container.innerHTML = '';
                module.stage3Container.appendChild(stage3);

                // Navigate to detail view
                module.showStage(3);

                this.triggerCalculation();

                // Close modal
                document.body.removeChild(modalOverlay);
            });

            modalBody.appendChild(option);
        });

        // Assemble modal
        modalDialog.appendChild(modalHeader);
        modalDialog.appendChild(modalBody);
        modalOverlay.appendChild(modalDialog);
        document.body.appendChild(modalOverlay);

        // Close on overlay click
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    /**
     * Generate Insurance Stage 3: Detailed View
     */
    generateInsuranceStage3(schema, insurance, insuranceIndex) {
        const stage = document.createElement('div');
        stage.className = 'insurance-detail-stage';
        stage.setAttribute('data-stage', '3');
        stage.dataset.insuranceIndex = insuranceIndex;

        // Store references
        stage._insurance = insurance;
        stage._schema = schema;
        stage._insuranceIndex = insuranceIndex;

        // Header
        const typeField = schema.fields.find(f => f.name === 'insurance_type');
        const typeOption = typeField?.options?.find(o => o.value === insurance.insurance_type);
        const typeLabel = typeOption?.label || insurance.insurance_type || 'Insurance';

        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.5rem 2rem;
            background: white;
            margin-bottom: 1.5rem;
            border-radius: 0;
            border-left: 5px solid #1e40af;
            border-bottom: 1px solid #f3f4f6;
        `;

        const headerTitle = document.createElement('h3');
        headerTitle.textContent = typeLabel;
        headerTitle.style.cssText = `
            font-size: 2rem;
            font-weight: 600;
            color: #0f172a;
            margin: 0;
        `;

        header.appendChild(headerTitle);
        stage.appendChild(header);

        // Define field groups for better organization
        const fieldGroups = {
            basic: {
                title: 'Basic Information',
                fields: ['carrier_name', 'carrier_phone', 'carrier_extension', 'carrier_fax', 'carrier_email', 'carrier_address']
            },
            adjuster: {
                title: 'Adjuster Information',
                fields: ['adjuster_name', 'adjuster_phone', 'adjuster_fax', 'adjuster_email']
            },
            case_info: {
                title: 'Case Info',
                fields: ['claim_number', 'adjuster_upload_link', 'policy_limit', 'note']
            },
            health_basic: {
                title: 'Health Insurance Details',
                fields: ['health_insurance_name', 'health_phone', 'member_id', 'name_of_insured']
            },
            medicare: {
                title: 'Medicare Information',
                fields: ['medicare_recipient', 'medicare_id_number', 'medicare_claim_number']
            },
            health_claims: {
                title: 'Claims Representative',
                fields: ['health_claims_representative', 'health_phone_number', 'health_fax_number', 'health_email']
            }
        };

        // Determine which groups to show based on insurance type
        const isHealthInsurance = insurance.insurance_type === 'health_1' || insurance.insurance_type === 'health_2';
        const groupsToShow = isHealthInsurance
            ? ['health_basic', 'medicare', 'health_claims']  // Only health-specific sections for health insurance
            : ['basic', 'adjuster', 'case_info'];  // Only common sections for other types

        // Main container with 3-column grid
        const fieldsContainer = document.createElement('div');
        fieldsContainer.style.cssText = `
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            margin-bottom: 2rem;
        `;

        groupsToShow.forEach(groupKey => {
            const group = fieldGroups[groupKey];
            if (!group) return;

            // Check if group has any visible fields
            const visibleFields = group.fields.filter(fieldName => {
                const field = schema.fields.find(f => f.name === fieldName);
                if (!field) return false;
                if (field.show_for_types && !field.show_for_types.includes(insurance.insurance_type)) {
                    return false;
                }
                return true;
            });

            if (visibleFields.length === 0) return;

            // Group container
            const groupContainer = document.createElement('div');
            groupContainer.style.cssText = `
                background: white;
                padding: 1.5rem;
                border-radius: 8px;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
                border-top: 3px solid #21130d;
            `;

            // Group title
            const groupTitle = document.createElement('h4');
            groupTitle.textContent = group.title;
            groupTitle.style.cssText = `
                margin: 0 0 1.25rem 0;
                font-size: 1rem;
                font-weight: 700;
                color: #21130d;
                padding-bottom: 0.75rem;
                border-bottom: 2px solid #e5e7eb;
            `;
            groupContainer.appendChild(groupTitle);

            // Add fields to group
            visibleFields.forEach(fieldName => {
                const field = schema.fields.find(f => f.name === fieldName);
                if (!field) return;

                const formGroup = document.createElement('div');
                formGroup.style.cssText = 'margin-bottom: 1.25rem;';

                const label = document.createElement('label');
                label.textContent = field.label;
                label.style.cssText = `
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                    color: #374151;
                    font-size: 0.875rem;
                `;

                const fieldElement = this.generateField(field, insurance[field.name], `insurance-${insuranceIndex}`);

                // Add change listener to update data
                if (fieldElement) {
                    const input = fieldElement.querySelector ? (fieldElement.querySelector('input') || fieldElement.querySelector('select') || fieldElement) : fieldElement;
                    if (input && input.addEventListener) {
                        input.addEventListener('change', () => {
                            // Handle currency fields - remove commas and parse as float
                            if (field.type === 'currency') {
                                const cleanValue = input.value.replace(/,/g, '');
                                insurance[field.name] = parseFloat(cleanValue) || 0;
                            } else {
                                insurance[field.name] = input.value;
                            }
                            this.triggerCalculation();
                        });
                    }
                }

                formGroup.appendChild(label);
                formGroup.appendChild(fieldElement);
                groupContainer.appendChild(formGroup);
            });

            fieldsContainer.appendChild(groupContainer);
        });

        stage.appendChild(fieldsContainer);

        // Button container
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
        `;

        // Save button
        const saveCarrierBtn = document.createElement('button');
        saveCarrierBtn.type = 'button';
        saveCarrierBtn.textContent = 'Save';
        saveCarrierBtn.className = 'save-module-btn';
        saveCarrierBtn.style.cssText = `
            background: #3b82f6;
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
        `;
        saveCarrierBtn.addEventListener('click', async () => {
            // Save the case data
            if (window.calculator) {
                await window.calculator.saveDraft('Manual save');
            }
        });

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.textContent = 'Delete Insurance';
        deleteBtn.style.cssText = `
            background: #ef4444;
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
        `;
        deleteBtn.addEventListener('click', () => {
            if (!confirm('Are you sure you want to delete this insurance entry?')) return;

            const module = stage.closest('.insurance-module');
            if (!module) return;

            // Remove from data
            module.insurancesData.splice(insuranceIndex, 1);

            // Update Stage 2
            const newStage2 = this.generateInsuranceStage2(module.schema, module.insurancesData);
            const oldStage2 = module.stage2Container;
            if (oldStage2 && oldStage2.parentNode) {
                oldStage2.parentNode.replaceChild(newStage2, oldStage2);
                module.stage2Container = newStage2;
            }

            // Go back to empty state
            module.showStage(2);

            this.triggerCalculation();
        });

        buttonContainer.appendChild(saveCarrierBtn);
        buttonContainer.appendChild(deleteBtn);
        stage.appendChild(buttonContainer);

        return stage;
    }

    /**
     * Generate Stage 1: Carrier selection form
     */
    generateNegotiationStage1(schema) {
        const stage = document.createElement('div');
        stage.className = 'negotiation-stage-1';

        // Header with back button
        const header = document.createElement('div');
        header.className = 'negotiation-header';
        header.style.cssText = `
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 1.5rem;
            font-weight: 700;
            margin-bottom: 2rem;
            padding: 1.75rem 2rem;
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            border-radius: 12px;
            color: white;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        `;

        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.textContent = '← Back';
        backBtn.style.cssText = `
            background: rgba(255, 255, 255, 0.15);
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            margin-right: 1rem;
            padding: 0.5rem 1rem;
            border-radius: 6px;
            transition: all 0.2s;
        `;
        backBtn.addEventListener('mouseover', () => {
            backBtn.style.background = 'rgba(255, 255, 255, 0.25)';
        });
        backBtn.addEventListener('mouseout', () => {
            backBtn.style.background = 'rgba(255, 255, 255, 0.15)';
        });
        backBtn.addEventListener('click', () => {
            const module = stage.closest('.negotiation-module');
            if (module && module.showStage) module.showStage(2);
        });

        const headerText = document.createElement('span');
        headerText.textContent = 'Select Insurance Carrier & Type';

        header.appendChild(backBtn);
        header.appendChild(headerText);
        stage.appendChild(header);

        // Form container
        const formContainer = document.createElement('div');
        formContainer.style.cssText = `
            padding: 2rem;
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
            border: 1px solid #e2e8f0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        // Carrier name input
        const carrierGroup = document.createElement('div');
        carrierGroup.style.marginBottom = '1.5rem';

        const carrierLabel = document.createElement('label');
        carrierLabel.textContent = 'Insurance Carrier:';
        carrierLabel.style.cssText = `
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 600;
            font-size: 0.875rem;
            color: #334155;
        `;

        const carrierInput = document.createElement('input');
        carrierInput.type = 'text';
        carrierInput.className = 'negotiation-carrier-input';
        carrierInput.style.cssText = `
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            transition: all 0.2s;
        `;
        carrierInput.placeholder = 'Enter carrier name...';
        carrierInput.addEventListener('focus', () => {
            carrierInput.style.borderColor = '#3b82f6';
            carrierInput.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
        });
        carrierInput.addEventListener('blur', () => {
            carrierInput.style.borderColor = '#cbd5e1';
            carrierInput.style.boxShadow = 'none';
        });

        carrierGroup.appendChild(carrierLabel);
        carrierGroup.appendChild(carrierInput);

        // Type select
        const typeGroup = document.createElement('div');
        typeGroup.style.marginBottom = '2rem';

        const typeLabel = document.createElement('label');
        typeLabel.textContent = 'Type:';
        typeLabel.style.cssText = `
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 600;
            font-size: 0.875rem;
            color: #334155;
        `;

        const typeSelect = document.createElement('select');
        typeSelect.className = 'negotiation-type-select';
        typeSelect.style.cssText = `
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            transition: all 0.2s;
            background: white;
        `;
        typeSelect.addEventListener('focus', () => {
            typeSelect.style.borderColor = '#3b82f6';
            typeSelect.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
        });
        typeSelect.addEventListener('blur', () => {
            typeSelect.style.borderColor = '#cbd5e1';
            typeSelect.style.boxShadow = 'none';
        });

        const typeOptions = [
            { value: '', label: '-- Select Type --' },
            { value: '3rd_party', label: '3rd Party' },
            { value: 'um_uim', label: 'UM/UIM' },
            { value: 'beasley', label: 'Beasley' },
            { value: 'pip', label: 'PIP' },
            { value: 'other', label: 'Other' }
        ];

        typeOptions.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.label;
            typeSelect.appendChild(option);
        });

        typeGroup.appendChild(typeLabel);
        typeGroup.appendChild(typeSelect);

        // Load button
        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.textContent = 'Load';
        loadBtn.style.cssText = `
            padding: 0.875rem 2.5rem;
            border: none;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            color: #78350f;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(251, 191, 36, 0.2);
            transition: all 0.2s;
        `;
        loadBtn.addEventListener('mouseover', () => {
            loadBtn.style.transform = 'translateY(-1px)';
            loadBtn.style.boxShadow = '0 4px 8px rgba(251, 191, 36, 0.3)';
            loadBtn.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
        });
        loadBtn.addEventListener('mouseout', () => {
            loadBtn.style.transform = 'translateY(0)';
            loadBtn.style.boxShadow = '0 2px 4px rgba(251, 191, 36, 0.2)';
            loadBtn.style.background = 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)';
        });

        loadBtn.addEventListener('click', () => {
            const carrier = carrierInput.value.trim();
            const type = typeSelect.value;

            if (!carrier || !type) {
                alert('Please enter carrier name and select type');
                return;
            }

            // Create new negotiation
            const module = stage.closest('.negotiation-module');
            if (module && module.negotiationsData) {
                const newNegotiation = {
                    carrier_name: carrier,
                    offer_type: type,
                    offers: []
                };
                module.negotiationsData.push(newNegotiation);

                // Refresh stage 2
                const stage2 = module.stage2Container;
                const newStage2 = this.generateNegotiationStage2(module.schema, module.negotiationsData);
                newStage2.setAttribute('data-stage', '2');
                stage2.replaceWith(newStage2);
                module.stage2Container = newStage2;

                // Reset form
                carrierInput.value = '';
                typeSelect.value = '';

                // Go to stage 2
                module.showStage(2);
                this.triggerCalculation();
            }
        });

        formContainer.appendChild(carrierGroup);
        formContainer.appendChild(typeGroup);
        formContainer.appendChild(loadBtn);
        stage.appendChild(formContainer);

        return stage;
    }

    /**
     * Generate Stage 2: Card list view (vertical layout for left column)
     */
    generateNegotiationStage2(schema, negotiations = []) {
        const stage = document.createElement('div');
        stage.className = 'negotiation-stage-2';

        // Header (Minimalist 3-Color Design - Navy)
        const header = document.createElement('div');
        header.className = 'negotiation-header';
        header.style.cssText = `
            background: white;
            color: #0f172a;
            font-size: 1.9rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            padding: 1rem 1.5rem;
            border-radius: 0;
            border-bottom: 3px solid #ffc107;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            letter-spacing: -0.02em;
            line-height: 1.3;
        `;
        header.textContent = 'Negotiations';
        stage.appendChild(header);

        // Cards list (vertical stack)
        const list = document.createElement('div');
        list.className = 'negotiation-cards-list';
        list.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-bottom: 1.5rem;
        `;

        negotiations.forEach((negotiation, index) => {
            const card = this.generateNegotiationCardNew(negotiation, index);
            list.appendChild(card);
        });

        stage.appendChild(list);

        // Add New button (Minimalist 3-Color Design - Brown dashed border)
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.textContent = '+ Add New';
        addBtn.style.cssText = `
            width: 100%;
            padding: 1rem;
            border: 2px dashed #8B4513;
            background: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 0.875rem;
            font-weight: 600;
            color: #8B4513;
            cursor: pointer;
            transition: all 0.2s ease;
            border-radius: 0;
        `;

        addBtn.addEventListener('mouseenter', () => {
            addBtn.style.borderColor = '#6B3410';
            addBtn.style.background = '#FFF8F0';
            addBtn.style.color = '#6B3410';
        });

        addBtn.addEventListener('mouseleave', () => {
            addBtn.style.borderColor = '#8B4513';
            addBtn.style.background = 'white';
            addBtn.style.color = '#8B4513';
        });

        addBtn.addEventListener('click', () => {
            const module = stage.closest('.negotiation-module');
            if (module && module.showStage) module.showStage(1);
        });

        stage.appendChild(addBtn);

        return stage;
    }

    /**
     * Generate individual negotiation card for Stage 2
     */
    generateNegotiationCardNew(negotiation, index) {
        const card = document.createElement('div');
        card.className = 'negotiation-card-item';
        card.style.cssText = `
            background: white;
            border-radius: 8px;
            padding: 1.125rem 1rem;
            border: 1px solid #cbd5e1;
            cursor: pointer;
            transition: all 0.2s ease;
            position: relative;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
            margin-bottom: 12px;
        `;

        // Left accent bar (animated on hover)
        const accentBar = document.createElement('div');
        accentBar.style.cssText = `
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 0;
            background: #f39c12;
            transition: width 0.3s ease;
        `;
        card.appendChild(accentBar);

        // Carrier name
        const carrier = document.createElement('div');
        carrier.style.cssText = `
            font-size: 1.575rem;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 0.75rem;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.3;
        `;
        carrier.textContent = negotiation.carrier_name || 'Unknown Carrier';

        const typeLabels = {
            '3rd_party': '3rd Party',
            'um_uim': 'UM/UIM',
            'beasley': 'Beasley',
            'pip': 'PIP',
            'other': 'Other'
        };

        const type = document.createElement('div');
        type.style.cssText = `
            font-size: 1.2rem;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 1.25rem;
        `;
        type.textContent = typeLabels[negotiation.offer_type] || negotiation.offer_type;

        card.appendChild(carrier);
        card.appendChild(type);

        // Calculate offers
        const offers = negotiation.offers || [];
        const clientOffers = offers.filter(o => o.from === 'client');
        const insuranceOffers = offers.filter(o => o.from === 'insurance');
        const latestOffer = offers.length > 0 ? offers[offers.length - 1] : null;
        const latestClientOffer = clientOffers.length > 0 ? clientOffers[clientOffers.length - 1] : null;
        const latestInsuranceOffer = insuranceOffers.length > 0 ? insuranceOffers[insuranceOffers.length - 1] : null;

        // Offer amounts grid (compact stat boxes like HTML sample)
        const offersGrid = document.createElement('div');
        offersGrid.style.cssText = `
            display: flex;
            gap: 0.375rem;
            margin-bottom: 0.5rem;
        `;

        // Client offer (Navy - #1e40af)
        const clientBox = document.createElement('div');
        clientBox.style.cssText = `
            flex: 1;
            background: #eff6ff;
            border-left: 2px solid #1e40af;
            border-radius: 0;
            padding: 0.375rem 0.25rem;
        `;

        const clientLabel = document.createElement('div');
        clientLabel.style.cssText = `
            font-size: 1.125rem;
            color: #1e40af;
            margin-bottom: 0.25rem;
            text-transform: uppercase;
            font-weight: 700;
            letter-spacing: 0.5px;
        `;
        clientLabel.textContent = 'Demand';

        const clientAmount = document.createElement('div');
        clientAmount.style.cssText = `
            font-size: 1.275rem;
            font-weight: 700;
            color: #0f172a;
        `;
        const clientValue = latestClientOffer ? parseFloat(latestClientOffer.amount) || 0 : 0;
        clientAmount.textContent = clientValue > 0 ? `$${(clientValue / 1000).toFixed(0)}k` : '-';

        clientBox.appendChild(clientLabel);
        clientBox.appendChild(clientAmount);

        // Insurance offer (Amber - #f59e0b)
        const insuranceBox = document.createElement('div');
        insuranceBox.style.cssText = `
            flex: 1;
            background: #fffbeb;
            border-left: 2px solid #f59e0b;
            border-radius: 0;
            padding: 0.375rem 0.25rem;
        `;

        const insuranceLabel = document.createElement('div');
        insuranceLabel.style.cssText = `
            font-size: 1.125rem;
            color: #f59e0b;
            margin-bottom: 0.25rem;
            text-transform: uppercase;
            font-weight: 700;
            letter-spacing: 0.5px;
        `;
        insuranceLabel.textContent = 'Insurance';

        const insuranceAmount = document.createElement('div');
        insuranceAmount.style.cssText = `
            font-size: 1.275rem;
            font-weight: 700;
            color: #0f172a;
        `;
        const insuranceValue = latestInsuranceOffer ? parseFloat(latestInsuranceOffer.amount) || 0 : 0;
        insuranceAmount.textContent = insuranceValue > 0 ? `$${(insuranceValue / 1000).toFixed(0)}k` : '-';

        insuranceBox.appendChild(insuranceLabel);
        insuranceBox.appendChild(insuranceAmount);

        offersGrid.appendChild(clientBox);
        offersGrid.appendChild(insuranceBox);

        // Footer with Total Offers (like HTML sample)
        const footer = document.createElement('div');
        footer.style.cssText = `
            font-size: 1.05rem;
            color: #6b7280;
            display: flex;
            justify-content: space-between;
            padding-top: 0.75rem;
            font-weight: 600;
        `;

        const footerLabel = document.createElement('span');
        footerLabel.textContent = 'Total Offers';

        const footerValue = document.createElement('span');
        footerValue.textContent = `${offers.length}`;

        footer.appendChild(footerLabel);
        footer.appendChild(footerValue);

        // Assemble card
        card.appendChild(offersGrid);
        card.appendChild(footer);

        // Hover effects with left accent bar animation (like HTML sample)
        card.addEventListener('mouseenter', () => {
            accentBar.style.width = '3px';
            card.style.background = '#f8f9fa';
            card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
            card.style.transform = 'translateY(-2px)';
        });

        card.addEventListener('mouseleave', () => {
            accentBar.style.width = '0';
            card.style.background = 'white';
            card.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.06)';
            card.style.transform = 'translateY(0)';
        });

        // Click to show Stage 3
        card.addEventListener('click', () => {
            const module = card.closest('.negotiation-module');
            if (module && module.stage3Container) {
                const stage3 = this.generateNegotiationStage3(module.schema, negotiation, index);
                stage3.style.display = 'block';
                stage3.setAttribute('data-stage', '3');
                module.stage3Container.replaceWith(stage3);
                module.stage3Container = stage3;
                module.showStage(3);
            }
        });

        return card;
    }

    /**
     * Generate Stage 3: Detailed Negotiation History View
     */
    generateNegotiationStage3(schema, negotiation, negotiationIndex) {
        const stage = document.createElement('div');
        stage.className = 'negotiation-stage-3';
        stage.setAttribute('data-stage', '3');
        stage.dataset.negotiationIndex = negotiationIndex;
        // Store references for later use
        stage._negotiation = negotiation;
        stage._schema = schema;
        stage._negotiationIndex = negotiationIndex;

        const module = this.currentContainer || stage.closest('.negotiation-module');

        // Header (Minimalist 3-Color Design - Navy left border)
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.5rem 2rem;
            background: white;
            margin-bottom: 1.5rem;
            border-radius: 0;
            border-left: 5px solid #1e40af;
            border-bottom: 1px solid #f3f4f6;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        const carrierName = document.createElement('div');
        carrierName.style.cssText = `
            font-size: 3rem;
            font-weight: 600;
            margin-bottom: 0.5rem;
            color: #0f172a;
            letter-spacing: -0.02em;
            line-height: 1.3;
        `;
        carrierName.textContent = negotiation.carrier_name || 'N/A';

        const carrierType = document.createElement('div');
        carrierType.style.cssText = `
            font-size: 1.575rem;
            color: #64748b;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        `;
        carrierType.textContent = this.formatOfferType(negotiation.offer_type);

        header.appendChild(carrierName);
        header.appendChild(carrierType);
        stage.appendChild(header);

        // Add insurance details section (separate from header)
        const insuranceDetails = document.createElement('div');
        insuranceDetails.style.cssText = `
            padding: 1.25rem 2rem;
            background: white;
            margin-bottom: 1.5rem;
            border-radius: 0;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
            font-size: 1.3125rem;
            border-left: 5px solid #1e40af;
            border-bottom: 1px solid #f3f4f6;
        `;

        // Define insurance fields to display
        const insuranceFields = [
            { label: 'Claim #', key: 'claim_number' },
            { label: 'Adjuster Name', key: 'adjuster_name' },
            { label: 'Phone #', key: 'adjuster_phone' },
            { label: 'Email', key: 'adjuster_email' },
            { label: 'Policy Limit', key: 'policy_limit', isCurrency: true }
        ];

        // Get insurance data based on offer_type
        const insurances = this.currentFormData?.insurance || [];
        const linkedInsurance = insurances.find(ins => {
            // Match insurance type (e.g., "3rd_party_1" matches negotiation with offer_type "3rd_party_1")
            return ins.insurance_type === negotiation.offer_type;
        });

        insuranceFields.forEach(field => {
            const fieldContainer = document.createElement('div');

            const label = document.createElement('div');
            label.style.cssText = `
                color: #6b7280;
                font-weight: 500;
                margin-bottom: 0.25rem;
            `;
            label.textContent = field.label;

            const value = document.createElement('div');
            value.style.cssText = `
                color: #0f172a;
                font-weight: 600;
            `;

            let displayValue = '-';
            if (linkedInsurance && linkedInsurance[field.key]) {
                if (field.isCurrency) {
                    const amount = parseFloat(linkedInsurance[field.key]);
                    displayValue = !isNaN(amount) ? `$${amount.toLocaleString()}` : '-';
                } else {
                    displayValue = linkedInsurance[field.key];
                }
            }
            value.textContent = displayValue;

            fieldContainer.appendChild(label);
            fieldContainer.appendChild(value);
            insuranceDetails.appendChild(fieldContainer);
        });

        stage.appendChild(insuranceDetails);

        // Info bar
        const infoBar = document.createElement('div');
        infoBar.style.cssText = `
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
            margin-bottom: 24px;
        `;

        const offers = negotiation.offers || [];
        const latestOffer = offers.length > 0 ? offers[offers.length - 1] : null;
        const latestAmount = latestOffer ? (parseFloat(latestOffer.amount) || 0) : 0;
        const clientOffers = offers.filter(o => o.from === 'client');
        const insuranceOffers = offers.filter(o => o.from === 'insurance');
        const latestClientOffer = clientOffers.length > 0 ? clientOffers[clientOffers.length - 1] : null;
        const latestInsuranceOffer = insuranceOffers.length > 0 ? insuranceOffers[insuranceOffers.length - 1] : null;

        const infoItems = [
            {
                label: 'Client Demand',
                value: latestClientOffer ? `$${(parseFloat(latestClientOffer.amount) || 0).toLocaleString()}` : '-',
                color: '#1e40af',
                bgColor: '#eff6ff',
                borderColor: '#1e40af'
            },
            {
                label: 'Insurance Offer',
                value: latestInsuranceOffer ? `$${(parseFloat(latestInsuranceOffer.amount) || 0).toLocaleString()}` : '-',
                color: '#f59e0b',
                bgColor: '#fffbeb',
                borderColor: '#f59e0b'
            },
            {
                label: 'Total Offers',
                value: offers.length,
                color: '#6b7280',
                bgColor: '#f9fafb',
                borderColor: '#9ca3af'
            }
        ];

        infoItems.forEach(item => {
            const infoItem = document.createElement('div');
            infoItem.style.cssText = `
                padding: 1.25rem;
                border: 1px solid #e5e7eb;
                border-left: 3px solid ${item.borderColor};
                background: ${item.bgColor};
                border-radius: 0;
            `;

            const label = document.createElement('div');
            label.style.cssText = `
                font-size: 1.35rem;
                color: ${item.color};
                font-weight: 700;
                margin-bottom: 0.75rem;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            `;
            label.textContent = item.label;

            const value = document.createElement('div');
            value.style.cssText = `
                font-size: 3rem;
                font-weight: 600;
                color: ${item.color};
                line-height: 1.2;
            `;
            value.textContent = item.value;

            infoItem.appendChild(label);
            infoItem.appendChild(value);
            infoBar.appendChild(infoItem);
        });

        stage.appendChild(infoBar);

        // Negotiation History section
        const historySection = document.createElement('div');
        historySection.style.cssText = `
            margin-bottom: 24px;
        `;

        const historyHeader = document.createElement('div');
        historyHeader.style.cssText = `
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 2.1rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            color: #0f172a;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid #f3f4f6;
            line-height: 1.3;
        `;
        historyHeader.textContent = 'History';

        historySection.appendChild(historyHeader);

        // History table
        const historyTable = this.generateNegotiationHistoryTable(negotiation);
        historySection.appendChild(historyTable);

        // Add Offer button (YELLOW - compact square button)
        const addOfferBtn = document.createElement('button');
        addOfferBtn.textContent = '+ Add Offer';
        addOfferBtn.style.cssText = `
            background: #f39c12;
            border: none;
            color: white;
            padding: 1.125rem 1.875rem;
            cursor: pointer;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 1.3125rem;
            font-weight: 600;
            margin-top: 1.5rem;
            width: auto;
            display: inline-block;
            border-radius: 4px;
            transition: all 0.2s ease;
        `;
        addOfferBtn.addEventListener('mouseenter', () => {
            addOfferBtn.style.background = '#e08e0b';
            addOfferBtn.style.transform = 'translateY(-1px)';
            addOfferBtn.style.boxShadow = '0 2px 8px rgba(243, 156, 18, 0.3)';
        });
        addOfferBtn.addEventListener('mouseleave', () => {
            addOfferBtn.style.background = '#f39c12';
            addOfferBtn.style.transform = 'translateY(0)';
            addOfferBtn.style.boxShadow = 'none';
        });
        addOfferBtn.addEventListener('click', () => {
            this.showAddOfferModal(negotiation, negotiationIndex, stage);
        });

        historySection.appendChild(addOfferBtn);
        stage.appendChild(historySection);

        // Summary calculations box
        const summaryBox = document.createElement('div');
        summaryBox.style.cssText = `
            border: 1px solid #e5e7eb;
            padding: 1.5rem;
            background: white;
            border-radius: 0;
        `;

        const summaryTitle = document.createElement('div');
        summaryTitle.style.cssText = `
            font-size: 2.1rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            color: #0f172a;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid #f3f4f6;
            line-height: 1.3;
        `;
        summaryTitle.textContent = 'Summary';

        summaryBox.appendChild(summaryTitle);

        // Calculate summary values
        // Find initial client demand (first demand type from client, sorted by date)
        const sortedOffersByDate = [...offers].sort((a, b) => {
            const dateA = a.date ? new Date(a.date) : new Date(0);
            const dateB = b.date ? new Date(b.date) : new Date(0);
            return dateA - dateB; // Ascending order (oldest first)
        });
        const firstClientDemand = sortedOffersByDate.find(o => o.from === 'client' && o.type === 'demand');
        const initialDemand = firstClientDemand ? parseFloat(firstClientDemand.amount) || 0 : 0;

        // Find latest client offer (most recent from client)
        const sortedOffersDescending = [...offers].sort((a, b) => {
            const dateA = a.date ? new Date(a.date) : new Date(0);
            const dateB = b.date ? new Date(b.date) : new Date(0);
            return dateB - dateA; // Descending order (newest first)
        });
        const latestClientOfferObj = sortedOffersDescending.find(o => o.from === 'client');
        const latestClientOfferAmount = latestClientOfferObj ? parseFloat(latestClientOfferObj.amount) || 0 : 0;

        // Find latest insurance offer (most recent from insurance)
        const latestInsuranceOfferObj = sortedOffersDescending.find(o => o.from === 'insurance');
        const latestInsuranceOfferAmount = latestInsuranceOfferObj ? parseFloat(latestInsuranceOfferObj.amount) || 0 : 0;

        const totalOffers = offers.length;
        const settledOffer = offers.find(o => o.status === 'settled');
        const finalAmount = settledOffer ? parseFloat(settledOffer.amount) || 0 : 0;
        const status = settledOffer ? 'Settled' : 'In Progress';

        // Calculate difference and gap
        const latestClientOfferVal = latestClientOffer ? parseFloat(latestClientOffer.amount) || 0 : 0;
        const latestInsuranceOfferVal = latestInsuranceOffer ? parseFloat(latestInsuranceOffer.amount) || 0 : 0;
        const gap = latestClientOfferVal > 0 && latestInsuranceOfferVal > 0 ? latestClientOfferVal - latestInsuranceOfferVal : 0;
        const gapPercent = latestInsuranceOfferVal > 0 ? ((gap / latestInsuranceOfferVal) * 100).toFixed(1) : 0;

        const summaryItems = [
            { label: 'Initial Client Demand', value: `$${initialDemand.toLocaleString()}`, highlight: false },
            { label: 'Client Current Offer', value: latestClientOfferAmount > 0 ? `$${latestClientOfferAmount.toLocaleString()}` : 'N/A', highlight: false },
            { label: 'Insurance Current Offer', value: latestInsuranceOfferAmount > 0 ? `$${latestInsuranceOfferAmount.toLocaleString()}` : 'N/A', highlight: false },
            { label: 'Current Gap', value: gap > 0 ? `$${gap.toLocaleString()} (${gapPercent}%)` : 'N/A', highlight: gap > 0 },
            { label: 'Total Offers Exchanged', value: totalOffers.toString(), highlight: false },
            { label: 'Current Status', value: status, highlight: settledOffer },
            { label: 'Final Settlement', value: finalAmount > 0 ? `$${finalAmount.toLocaleString()}` : 'Pending', highlight: finalAmount > 0 }
        ];

        summaryItems.forEach((item, index) => {
            const summaryRow = document.createElement('div');
            const isFinalSettlement = item.label === 'Final Settlement';
            summaryRow.style.cssText = `
                display: flex;
                justify-content: space-between;
                padding: 0.625rem 0;
                border-bottom: ${index < summaryItems.length - 1 ? '1px solid #f3f4f6' : 'none'};
                ${isFinalSettlement && item.highlight ? 'background: #eff6ff; padding: 0.75rem; margin: 0.5rem -0.5rem 0; border-radius: 0;' : ''}
            `;

            const labelSpan = document.createElement('span');
            labelSpan.style.cssText = `
                color: ${isFinalSettlement && item.highlight ? '#1e40af' : '#64748b'};
                font-size: 1.575rem;
                font-weight: ${isFinalSettlement && item.highlight ? '600' : '500'};
            `;
            labelSpan.textContent = item.label;

            const valueSpan = document.createElement('span');
            valueSpan.style.cssText = `
                color: ${isFinalSettlement && item.highlight ? '#1e40af' : '#0f172a'};
                font-weight: ${isFinalSettlement && item.highlight ? '700' : '700'};
                font-size: ${isFinalSettlement && item.highlight ? '1.875rem' : '1.575rem'};
            `;
            valueSpan.textContent = item.value;

            summaryRow.appendChild(labelSpan);
            summaryRow.appendChild(valueSpan);
            summaryBox.appendChild(summaryRow);
        });

        stage.appendChild(summaryBox);

        return stage;
    }

    /**
     * Generate negotiation history table
     */
    generateNegotiationHistoryTable(negotiation) {
        const tableContainer = document.createElement('div');
        tableContainer.style.cssText = `
            border: 1px solid #e5e7eb;
            border-radius: 0;
            overflow: hidden;
        `;

        const table = document.createElement('table');
        table.style.cssText = `
            width: 100%;
            border-collapse: collapse;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        // Table header (Brown background)
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        headerRow.style.cssText = `
            background: #21130d;
            color: white;
        `;

        const headers = ['DATE', 'TYPE', 'AMOUNT', 'FROM', 'STATUS', 'NOTE'];
        headers.forEach((headerText, idx) => {
            const th = document.createElement('th');
            th.style.cssText = `
                padding: 1.125rem 1.5rem;
                text-align: left;
                font-weight: 700;
                font-size: 1.125rem;
                letter-spacing: 0.05em;
                text-transform: uppercase;
            `;
            th.textContent = headerText;
            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Table body
        const tbody = document.createElement('tbody');
        const offers = negotiation.offers || [];

        if (offers.length === 0) {
            const emptyRow = document.createElement('tr');
            const emptyCell = document.createElement('td');
            emptyCell.colSpan = 6;
            emptyCell.style.cssText = `
                padding: 48px;
                text-align: center;
                color: #94a3b8;
                font-style: italic;
                font-size: 0.95rem;
            `;
            emptyCell.textContent = 'No offers recorded yet. Click "+ Add Offer" to begin tracking negotiations.';
            emptyRow.appendChild(emptyCell);
            tbody.appendChild(emptyRow);
        } else {
            // Sort offers by date (oldest first)
            const sortedOffers = [...offers].sort((a, b) => {
                // Parse dates more reliably
                let dateA, dateB;

                if (a.date) {
                    // Handle both ISO format (YYYY-MM-DD) and parsed dates
                    dateA = new Date(a.date);
                    // If invalid, try treating as ISO string
                    if (isNaN(dateA.getTime())) {
                        dateA = new Date(0);
                    }
                } else {
                    dateA = new Date(0);
                }

                if (b.date) {
                    dateB = new Date(b.date);
                    if (isNaN(dateB.getTime())) {
                        dateB = new Date(0);
                    }
                } else {
                    dateB = new Date(0);
                }

                return dateA.getTime() - dateB.getTime(); // Ascending order (oldest first)
            });

            sortedOffers.forEach((offer, index) => {
                const row = document.createElement('tr');
                row.style.cssText = `
                    background: ${index % 2 === 0 ? 'white' : '#f8fafc'};
                    border-bottom: 1px solid #e2e8f0;
                    transition: background 0.15s ease;
                `;

                row.addEventListener('mouseenter', () => {
                    row.style.background = '#f1f5f9';
                });
                row.addEventListener('mouseleave', () => {
                    row.style.background = index % 2 === 0 ? 'white' : '#f8fafc';
                });

                const date = offer.date || '';
                const type = offer.type || 'Offer';
                const amount = parseFloat(offer.amount) || 0;
                const from = offer.from || 'N/A';
                const status = offer.status || 'pending';
                const note = offer.note || '';

                // Format date
                const formattedDate = date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

                // Format type with badge
                const typeCell = document.createElement('td');
                typeCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    border-right: 1px solid #e2e8f0;
                `;
                const typeBadge = document.createElement('span');
                const typeColors = {
                    'offer': { bg: '#f1f5f9', color: '#475569' },
                    'counter': { bg: '#e2e8f0', color: '#334155' },
                    'demand': { bg: '#cbd5e1', color: '#1e293b' }
                };
                const typeColor = typeColors[type.toLowerCase()] || { bg: '#f1f5f9', color: '#475569' };
                typeBadge.style.cssText = `
                    display: inline-block;
                    padding: 6px 12px;
                    border-radius: 4px;
                    font-size: 1.125rem;
                    font-weight: 600;
                    background: ${typeColor.bg};
                    color: ${typeColor.color};
                `;
                typeBadge.textContent = type.toUpperCase();
                typeCell.appendChild(typeBadge);

                // Format from with badge (3-color: Navy for client, Amber for insurance)
                const fromCell = document.createElement('td');
                fromCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    border-right: 1px solid #e2e8f0;
                `;
                const fromBadge = document.createElement('span');
                const fromColors = {
                    'insurance': { bg: '#fffbeb', color: '#f59e0b' },
                    'client': { bg: '#eff6ff', color: '#1e40af' }
                };
                const fromColor = fromColors[from.toLowerCase()] || { bg: '#f9fafb', color: '#6b7280' };
                fromBadge.style.cssText = `
                    display: inline-block;
                    padding: 6px 12px;
                    border-radius: 0;
                    font-size: 1.125rem;
                    font-weight: 600;
                    background: ${fromColor.bg};
                    color: ${fromColor.color};
                `;
                fromBadge.textContent = from.toUpperCase();
                fromCell.appendChild(fromBadge);

                // Format status with badge
                const statusCell = document.createElement('td');
                statusCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    border-right: 1px solid #e2e8f0;
                `;
                const statusBadge = document.createElement('span');
                const statusColors = {
                    'pending': { bg: '#f1f5f9', color: '#64748b' },
                    'accepted': { bg: '#dbeafe', color: '#2563eb' },
                    'rejected': { bg: '#fff7ed', color: '#ea580c' },
                    'settled': { bg: '#ecfdf5', color: '#059669' }
                };
                const statusColor = statusColors[status.toLowerCase()] || { bg: '#f1f5f9', color: '#475569' };
                statusBadge.style.cssText = `
                    display: inline-block;
                    padding: 6px 12px;
                    border-radius: 4px;
                    font-size: 1.125rem;
                    font-weight: 600;
                    background: ${statusColor.bg};
                    color: ${statusColor.color};
                `;
                statusBadge.textContent = status.toUpperCase();
                statusCell.appendChild(statusBadge);

                // Create cells
                const dateCell = document.createElement('td');
                dateCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    color: #64748b;
                    font-weight: 500;
                    border-right: 1px solid #e2e8f0;
                `;
                dateCell.textContent = formattedDate.toUpperCase();

                const amountCell = document.createElement('td');
                amountCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    color: #1e293b;
                    font-weight: 600;
                    border-right: 1px solid #e2e8f0;
                `;
                amountCell.textContent = `$${amount.toLocaleString()}`;

                const noteCell = document.createElement('td');
                noteCell.style.cssText = `
                    padding: 18px 24px;
                    font-size: 1.3125rem;
                    color: #64748b;
                    max-width: 400px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                `;
                noteCell.textContent = note.toUpperCase();
                noteCell.title = note.toUpperCase(); // Show full text on hover

                // Find original index in unsorted array
                const originalIndex = offers.indexOf(offer);

                // Make row clickable to edit
                row.style.cursor = 'pointer';
                row.style.transition = 'background-color 0.2s';

                row.addEventListener('mouseenter', () => {
                    row.style.backgroundColor = '#f8fafc';
                });

                row.addEventListener('mouseleave', () => {
                    row.style.backgroundColor = rowIndex % 2 === 0 ? '#ffffff' : '#f9fafb';
                });

                row.addEventListener('click', () => {
                    this.showEditOfferModal(negotiation, originalIndex, tableContainer.closest('.negotiation-stage-3'));
                });

                row.appendChild(dateCell);
                row.appendChild(typeCell);
                row.appendChild(amountCell);
                row.appendChild(fromCell);
                row.appendChild(statusCell);
                row.appendChild(noteCell);

                tbody.appendChild(row);
            });
        }

        table.appendChild(tbody);
        tableContainer.appendChild(table);

        return tableContainer;
    }

    /**
     * Format offer type for display
     */
    formatOfferType(type) {
        const typeMap = {
            '3rd_party': '3rd Party',
            'um_uim': 'UM/UIM',
            'beasley': 'Beasley',
            'pip': 'PIP',
            'other': 'Other'
        };
        return typeMap[type] || type || 'N/A';
    }

    /**
     * Show modal to add new offer
     */
    showAddOfferModal(negotiation, negotiationIndex, stage3Element) {
        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: white;
            border-radius: 12px;
            padding: 32px;
            max-width: 480px;
            width: 90%;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        `;

        // Modal header with close button
        const header = document.createElement('div');
        header.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 1px solid #e5e7eb;
        `;

        const modalTitle = document.createElement('h3');
        modalTitle.style.cssText = `
            margin: 0;
            font-size: 1.875rem;
            font-weight: 600;
            color: #1e293b;
        `;
        modalTitle.textContent = 'Add Offer';

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            background: none;
            border: none;
            font-size: 2.25rem;
            color: #94a3b8;
            cursor: pointer;
            padding: 0;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        closeBtn.onclick = () => document.body.removeChild(overlay);

        header.appendChild(modalTitle);
        header.appendChild(closeBtn);
        modal.appendChild(header);

        // Form fields
        const form = document.createElement('div');
        const formData = {};

        // Party field (radio buttons)
        const partyGroup = document.createElement('div');
        partyGroup.style.cssText = `margin-bottom: 20px;`;

        const partyLabel = document.createElement('label');
        partyLabel.style.cssText = `
            display: block;
            margin-bottom: 10px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        partyLabel.innerHTML = 'Party <span style="color: #ef4444;">*</span>';

        const partyOptions = document.createElement('div');
        partyOptions.style.cssText = `
            display: flex;
            gap: 24px;
        `;

        const parties = [
            { value: 'client', label: 'Plaintiff' },
            { value: 'insurance', label: 'Insurance' }
        ];

        parties.forEach((party, index) => {
            const radioLabel = document.createElement('label');
            radioLabel.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                font-size: 1.3125rem;
                color: #374151;
                padding: 15px 24px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                flex: 1;
                transition: all 0.2s ease;
                background: white;
            `;

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'party';
            radio.value = party.value;
            radio.checked = index === 0;
            radio.style.cssText = `
                margin-right: 8px;
                cursor: pointer;
            `;

            // Update label style when radio changes
            radio.addEventListener('change', () => {
                document.querySelectorAll('input[name="party"]').forEach(r => {
                    const label = r.parentElement;
                    if (r.checked) {
                        label.style.borderColor = '#3b82f6';
                        label.style.background = '#eff6ff';
                    } else {
                        label.style.borderColor = '#d1d5db';
                        label.style.background = 'white';
                    }
                });
            });

            // Set initial state
            if (index === 0) {
                radioLabel.style.borderColor = '#3b82f6';
                radioLabel.style.background = '#eff6ff';
            }

            radioLabel.appendChild(radio);
            radioLabel.appendChild(document.createTextNode(party.label));
            partyOptions.appendChild(radioLabel);

            if (index === 0) formData.from = radio;
        });

        partyGroup.appendChild(partyLabel);
        partyGroup.appendChild(partyOptions);
        form.appendChild(partyGroup);

        // Offer Type field (radio buttons)
        const typeGroup = document.createElement('div');
        typeGroup.style.cssText = `margin-bottom: 20px;`;

        const typeLabel = document.createElement('label');
        typeLabel.style.cssText = `
            display: block;
            margin-bottom: 10px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        typeLabel.innerHTML = 'Offer Type <span style="color: #ef4444;">*</span>';

        const typeOptions = document.createElement('div');
        typeOptions.style.cssText = `
            display: flex;
            gap: 24px;
        `;

        const types = [
            { value: 'offer', label: 'Offer' },
            { value: 'counter', label: 'Top Offer' },
            { value: 'demand', label: 'Final Offer' }
        ];

        types.forEach((type, index) => {
            const radioLabel = document.createElement('label');
            radioLabel.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                font-size: 1.3125rem;
                color: #374151;
                padding: 15px 24px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                flex: 1;
                transition: all 0.2s ease;
                background: white;
            `;

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'offerType';
            radio.value = type.value;
            radio.checked = index === 0;
            radio.style.cssText = `
                margin-right: 8px;
                cursor: pointer;
            `;

            // Update label style when radio changes
            radio.addEventListener('change', () => {
                document.querySelectorAll('input[name="offerType"]').forEach(r => {
                    const label = r.parentElement;
                    if (r.checked) {
                        label.style.borderColor = '#3b82f6';
                        label.style.background = '#eff6ff';
                    } else {
                        label.style.borderColor = '#d1d5db';
                        label.style.background = 'white';
                    }
                });
            });

            // Set initial state
            if (index === 0) {
                radioLabel.style.borderColor = '#3b82f6';
                radioLabel.style.background = '#eff6ff';
            }

            radioLabel.appendChild(radio);
            radioLabel.appendChild(document.createTextNode(type.label));
            typeOptions.appendChild(radioLabel);

            if (index === 0) formData.type = radio;
        });

        typeGroup.appendChild(typeLabel);
        typeGroup.appendChild(typeOptions);
        form.appendChild(typeGroup);

        // Amount field
        const amountGroup = document.createElement('div');
        amountGroup.style.cssText = `margin-bottom: 20px;`;

        const amountLabel = document.createElement('label');
        amountLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        amountLabel.innerHTML = 'Amount ($) <span style="color: #ef4444;">*</span>';

        const amountInput = document.createElement('input');
        amountInput.type = 'number';
        amountInput.step = '0.01';
        amountInput.placeholder = '0.00';
        amountInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
        `;
        formData.amount = amountInput;

        amountGroup.appendChild(amountLabel);
        amountGroup.appendChild(amountInput);
        form.appendChild(amountGroup);

        // Offer Date field
        const dateGroup = document.createElement('div');
        dateGroup.style.cssText = `margin-bottom: 20px;`;

        const dateLabel = document.createElement('label');
        dateLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        dateLabel.innerHTML = 'Offer Date <span style="color: #ef4444;">*</span>';

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        // Use local timezone instead of UTC
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        dateInput.value = `${year}-${month}-${day}`;
        dateInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
        `;
        formData.date = dateInput;

        dateGroup.appendChild(dateLabel);
        dateGroup.appendChild(dateInput);
        form.appendChild(dateGroup);

        // Note field
        const noteGroup = document.createElement('div');
        noteGroup.style.cssText = `margin-bottom: 20px;`;

        const noteLabel = document.createElement('label');
        noteLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        noteLabel.textContent = 'Note';

        const noteInput = document.createElement('textarea');
        noteInput.rows = 3;
        noteInput.placeholder = 'Add any additional notes...';
        noteInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
            resize: vertical;
        `;
        formData.note = noteInput;

        noteGroup.appendChild(noteLabel);
        noteGroup.appendChild(noteInput);
        form.appendChild(noteGroup);

        // Hidden status field (always pending for new offers)
        formData.status = { value: 'pending' };

        modal.appendChild(form);

        // Buttons
        const buttonGroup = document.createElement('div');
        buttonGroup.style.cssText = `
            display: flex;
            gap: 12px;
            margin-top: 24px;
            justify-content: flex-end;
        `;

        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'Cancel';
        cancelBtn.style.cssText = `
            padding: 15px 30px;
            background: #e5e7eb;
            color: #374151;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 500;
            font-size: 1.3125rem;
            transition: background 0.2s ease;
        `;

        cancelBtn.addEventListener('mouseenter', () => {
            cancelBtn.style.background = '#d1d5db';
        });

        cancelBtn.addEventListener('mouseleave', () => {
            cancelBtn.style.background = '#e5e7eb';
        });

        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Add Offer';
        saveBtn.style.cssText = `
            padding: 15px 36px;
            background: #475569;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 500;
            font-size: 1.3125rem;
            transition: background 0.2s ease;
        `;

        saveBtn.addEventListener('mouseenter', () => {
            saveBtn.style.background = '#334155';
        });

        saveBtn.addEventListener('mouseleave', () => {
            saveBtn.style.background = '#475569';
        });

        saveBtn.addEventListener('click', () => {
            // Validate required fields
            if (!formData.amount.value || !formData.date.value) {
                alert('Please fill in all required fields');
                return;
            }

            // Get selected party (from radio buttons)
            const selectedParty = modal.querySelector('input[name="party"]:checked');
            // Get selected offer type (from radio buttons)
            const selectedType = modal.querySelector('input[name="offerType"]:checked');

            // Create new offer object
            const newOffer = {
                date: formData.date.value,
                type: selectedType ? selectedType.value : 'offer',
                amount: formData.amount.value,
                from: selectedParty ? selectedParty.value : 'client',
                status: formData.status.value,
                note: formData.note.value
            };

            // Add to negotiation offers array
            if (!negotiation.offers) {
                negotiation.offers = [];
            }
            negotiation.offers.push(newOffer);

            // Close modal
            document.body.removeChild(overlay);

            // Refresh stage 3
            if (stage3Element && stage3Element._schema && typeof stage3Element._negotiationIndex !== 'undefined') {
                const newStage3 = this.generateNegotiationStage3(
                    stage3Element._schema,
                    negotiation,
                    stage3Element._negotiationIndex
                );
                stage3Element.replaceWith(newStage3);

                // Update container reference
                const container = newStage3.closest('.negotiation-module');
                if (container) {
                    container.stage3Container = newStage3;
                }
            }

            // Trigger calculation and auto-save AFTER UI update
            this.triggerCalculation();
        });

        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });

        buttonGroup.appendChild(cancelBtn);
        buttonGroup.appendChild(saveBtn);
        modal.appendChild(buttonGroup);

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                document.body.removeChild(overlay);
            }
        });
    }

    /**
     * Show modal to edit existing offer
     */
    showEditOfferModal(negotiation, offerIndex, stage3Element) {
        const existingOffer = negotiation.offers[offerIndex];

        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: white;
            border-radius: 12px;
            padding: 32px;
            max-width: 500px;
            width: 90%;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        `;

        // Modal header with close button
        const header = document.createElement('div');
        header.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 1px solid #e5e7eb;
        `;

        const modalTitle = document.createElement('h3');
        modalTitle.style.cssText = `
            margin: 0;
            font-size: 1.875rem;
            font-weight: 700;
            color: #1f2937;
        `;
        modalTitle.textContent = 'Edit Offer';

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            background: none;
            border: none;
            font-size: 3rem;
            color: #9ca3af;
            cursor: pointer;
            padding: 0;
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 6px;
            transition: all 0.2s ease;
        `;
        closeBtn.onmouseover = () => {
            closeBtn.style.background = '#f3f4f6';
            closeBtn.style.color = '#374151';
        };
        closeBtn.onmouseout = () => {
            closeBtn.style.background = 'none';
            closeBtn.style.color = '#9ca3af';
        };
        closeBtn.onclick = () => document.body.removeChild(overlay);

        header.appendChild(modalTitle);
        header.appendChild(closeBtn);
        modal.appendChild(header);

        // Form fields
        const form = document.createElement('div');
        const formData = {};

        // Party field (radio buttons)
        const partyGroup = document.createElement('div');
        partyGroup.style.cssText = `margin-bottom: 20px;`;

        const partyLabel = document.createElement('label');
        partyLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        partyLabel.innerHTML = 'Party <span style="color: #ef4444;">*</span>';

        const partyOptions = document.createElement('div');
        partyOptions.style.cssText = `
            display: flex;
            gap: 12px;
        `;

        const parties = [
            { value: 'client', label: 'Plaintiff' },
            { value: 'insurance', label: 'Insurance' }
        ];

        parties.forEach((party) => {
            const radioLabel = document.createElement('label');
            radioLabel.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                font-size: 1.3125rem;
                color: #374151;
                padding: 15px 24px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                flex: 1;
                transition: all 0.2s ease;
                background: white;
            `;

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'edit-party';
            radio.value = party.value;
            radio.checked = existingOffer.from === party.value;
            radio.style.cssText = `
                margin-right: 8px;
                cursor: pointer;
            `;

            const labelText = document.createElement('span');
            labelText.textContent = party.label;

            radio.addEventListener('change', () => {
                document.querySelectorAll('input[name="edit-party"]').forEach(r => {
                    const label = r.parentElement;
                    if (r.checked) {
                        label.style.borderColor = '#3b82f6';
                        label.style.background = '#eff6ff';
                    } else {
                        label.style.borderColor = '#d1d5db';
                        label.style.background = 'white';
                    }
                });
            });

            if (existingOffer.from === party.value) {
                radioLabel.style.borderColor = '#3b82f6';
                radioLabel.style.background = '#eff6ff';
            }

            radioLabel.appendChild(radio);
            radioLabel.appendChild(labelText);
            partyOptions.appendChild(radioLabel);
        });

        formData.from = () => document.querySelector('input[name="edit-party"]:checked')?.value;

        partyGroup.appendChild(partyLabel);
        partyGroup.appendChild(partyOptions);
        form.appendChild(partyGroup);

        // Offer Type field (radio buttons)
        const typeGroup = document.createElement('div');
        typeGroup.style.cssText = `margin-bottom: 20px;`;

        const typeLabel = document.createElement('label');
        typeLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        typeLabel.innerHTML = 'Offer Type <span style="color: #ef4444;">*</span>';

        const typeOptions = document.createElement('div');
        typeOptions.style.cssText = `
            display: flex;
            gap: 12px;
        `;

        const types = [
            { value: 'offer', label: 'Offer' },
            { value: 'counter', label: 'Top Offer' },
            { value: 'demand', label: 'Final Offer' }
        ];

        types.forEach((type) => {
            const radioLabel = document.createElement('label');
            radioLabel.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                font-size: 1.3125rem;
                color: #374151;
                padding: 15px 24px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                flex: 1;
                transition: all 0.2s ease;
                background: white;
            `;

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'edit-type';
            radio.value = type.value;
            radio.checked = existingOffer.type === type.value;
            radio.style.cssText = `
                margin-right: 8px;
                cursor: pointer;
            `;

            const labelText = document.createElement('span');
            labelText.textContent = type.label;

            radio.addEventListener('change', () => {
                document.querySelectorAll('input[name="edit-type"]').forEach(r => {
                    const label = r.parentElement;
                    if (r.checked) {
                        label.style.borderColor = '#3b82f6';
                        label.style.background = '#eff6ff';
                    } else {
                        label.style.borderColor = '#d1d5db';
                        label.style.background = 'white';
                    }
                });
            });

            if (existingOffer.type === type.value) {
                radioLabel.style.borderColor = '#3b82f6';
                radioLabel.style.background = '#eff6ff';
            }

            radioLabel.appendChild(radio);
            radioLabel.appendChild(labelText);
            typeOptions.appendChild(radioLabel);
        });

        formData.type = () => document.querySelector('input[name="edit-type"]:checked')?.value;

        typeGroup.appendChild(typeLabel);
        typeGroup.appendChild(typeOptions);
        form.appendChild(typeGroup);

        // Amount field
        const amountGroup = document.createElement('div');
        amountGroup.style.cssText = `margin-bottom: 20px;`;

        const amountLabel = document.createElement('label');
        amountLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        amountLabel.innerHTML = 'Amount <span style="color: #ef4444;">*</span>';

        const amountInput = document.createElement('input');
        amountInput.type = 'number';
        amountInput.placeholder = 'Enter amount';
        amountInput.value = existingOffer.amount || '';
        amountInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
        `;
        formData.amount = amountInput;

        amountGroup.appendChild(amountLabel);
        amountGroup.appendChild(amountInput);
        form.appendChild(amountGroup);

        // Offer Date field
        const dateGroup = document.createElement('div');
        dateGroup.style.cssText = `margin-bottom: 20px;`;

        const dateLabel = document.createElement('label');
        dateLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        dateLabel.innerHTML = 'Offer Date <span style="color: #ef4444;">*</span>';

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.value = existingOffer.date || '';
        dateInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
        `;
        formData.date = dateInput;

        dateGroup.appendChild(dateLabel);
        dateGroup.appendChild(dateInput);
        form.appendChild(dateGroup);

        // Note field
        const noteGroup = document.createElement('div');
        noteGroup.style.cssText = `margin-bottom: 20px;`;

        const noteLabel = document.createElement('label');
        noteLabel.style.cssText = `
            display: block;
            margin-bottom: 8px;
            font-size: 1.3125rem;
            font-weight: 600;
            color: #374151;
        `;
        noteLabel.textContent = 'Note';

        const noteInput = document.createElement('textarea');
        noteInput.rows = 3;
        noteInput.placeholder = 'Add any additional notes...';
        noteInput.value = existingOffer.note || '';
        noteInput.style.cssText = `
            width: 100%;
            padding: 15px 18px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1.3125rem;
            box-sizing: border-box;
            resize: vertical;
        `;
        formData.note = noteInput;

        noteGroup.appendChild(noteLabel);
        noteGroup.appendChild(noteInput);
        form.appendChild(noteGroup);

        modal.appendChild(form);

        // Buttons
        const buttonGroup = document.createElement('div');
        buttonGroup.style.cssText = `
            display: flex;
            gap: 12px;
            justify-content: flex-end;
            margin-top: 24px;
        `;

        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'Cancel';
        cancelBtn.style.cssText = `
            padding: 15px 30px;
            background: #e5e7eb;
            color: #374151;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 500;
            font-size: 1.3125rem;
            transition: background 0.2s ease;
        `;
        cancelBtn.onmouseover = () => cancelBtn.style.background = '#d1d5db';
        cancelBtn.onmouseout = () => cancelBtn.style.background = '#e5e7eb';

        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Update Offer';
        saveBtn.style.cssText = `
            padding: 15px 36px;
            background: #475569;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 500;
            font-size: 1.3125rem;
            transition: background 0.2s ease;
        `;
        saveBtn.onmouseover = () => saveBtn.style.background = '#334155';
        saveBtn.onmouseout = () => saveBtn.style.background = '#475569';

        buttonGroup.appendChild(cancelBtn);
        buttonGroup.appendChild(saveBtn);
        modal.appendChild(buttonGroup);

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        saveBtn.addEventListener('click', () => {
            const fromValue = formData.from();
            const typeValue = formData.type();
            const amountValue = formData.amount.value;
            const dateValue = formData.date.value;

            // Validate required fields
            if (!fromValue || !typeValue || !amountValue || !dateValue) {
                alert('Please fill in all required fields');
                return;
            }

            // Update offer object
            negotiation.offers[offerIndex] = {
                date: dateValue,
                type: typeValue,
                amount: amountValue,
                from: fromValue,
                status: existingOffer.status || 'pending',
                note: formData.note.value
            };

            // Close modal
            document.body.removeChild(overlay);

            // Refresh the entire stage 3 view
            if (stage3Element && stage3Element._schema && typeof stage3Element._negotiationIndex !== 'undefined') {
                const newStage3 = this.generateNegotiationStage3(
                    stage3Element._schema,
                    negotiation,
                    stage3Element._negotiationIndex
                );
                stage3Element.replaceWith(newStage3);

                // Update container reference
                const container = newStage3.closest('.negotiation-module');
                if (container) {
                    container.stage3Container = newStage3;
                }
            }

            // Trigger calculation and auto-save AFTER UI update
            this.triggerCalculation();
        });

        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });

        buttonGroup.appendChild(saveBtn);
        buttonGroup.appendChild(cancelBtn);
        modal.appendChild(buttonGroup);

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                document.body.removeChild(overlay);
            }
        });
    }

    /**
     * Generate modern expenses table with striped rows and blue header
     */
    /**
     * Generate Expenses Module with 2-column layout
     */
    generateExpensesModule(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'expenses-module';

        // Store data reference
        container._data = data;
        container._schema = schema;

        // Create 2-column layout container
        const layoutContainer = document.createElement('div');
        layoutContainer.style.cssText = `
            display: grid;
            grid-template-columns: 380px 1fr;
            gap: 24px;
            align-items: start;
        `;

        // Left column: Medical Records & Client Sharing
        const leftColumn = document.createElement('div');
        leftColumn.style.cssText = `
            position: sticky;
            top: 20px;
            max-height: calc(100vh - 40px);
            overflow-y: auto;
        `;

        // Right column: Tables (Costs, Litigation, Other Expenses)
        const rightColumn = document.createElement('div');

        // Find sections from schema.sections
        const sections = schema.sections || [];
        const medicalRecordsSection = sections.find(s => s.id === 'medical_records');
        const clientSharingSection = sections.find(s => s.id === 'client_sharing');
        const costsSection = sections.find(s => s.id === 'costs');
        const litigationSection = sections.find(s => s.id === 'litigation');
        const otherExpensesSection = sections.find(s => s.id === 'other_expenses');

        // Left column sections
        if (medicalRecordsSection) {
            const medicalRecordsData = data.medical_records || data;
            leftColumn.appendChild(this.generateExpensesSidebarSection(medicalRecordsSection, medicalRecordsData));
        }
        if (clientSharingSection) {
            const clientSharingData = data.client_sharing || data;
            leftColumn.appendChild(this.generateExpensesSidebarSection(clientSharingSection, clientSharingData));
        }

        // Right column sections (tables) - wrapped in accordion
        const accordionId = 'expensesAccordion';
        const accordion = document.createElement('div');
        accordion.className = 'accordion';
        accordion.id = accordionId;

        // Helper function to create accordion item
        const createAccordionItem = (section, sectionData, itemId, isFirst = false) => {
            if (!section) return null;

            const accordionItem = document.createElement('div');
            accordionItem.className = 'accordion-item';
            accordionItem.style.marginBottom = '1rem';

            // Accordion header
            const accordionHeader = document.createElement('h2');
            accordionHeader.className = 'accordion-header';

            const accordionButton = document.createElement('button');
            accordionButton.className = `accordion-button${!isFirst ? ' collapsed' : ''}`;
            accordionButton.type = 'button';
            accordionButton.setAttribute('data-bs-toggle', 'collapse');
            accordionButton.setAttribute('data-bs-target', `#${itemId}`);
            accordionButton.setAttribute('aria-expanded', isFirst ? 'true' : 'false');
            accordionButton.setAttribute('aria-controls', itemId);
            accordionButton.style.cssText = `
                font-size: 1.25rem;
                font-weight: 700;
                color: #0f172a;
                background: white;
                border-bottom: 3px solid #ffc107;
            `;
            accordionButton.textContent = section.title;

            accordionHeader.appendChild(accordionButton);
            accordionItem.appendChild(accordionHeader);

            // Accordion collapse body
            const accordionCollapse = document.createElement('div');
            accordionCollapse.id = itemId;
            accordionCollapse.className = `accordion-collapse collapse${isFirst ? ' show' : ''}`;
            // Removed data-bs-parent to allow independent accordion behavior

            const accordionBody = document.createElement('div');
            accordionBody.className = 'accordion-body';
            accordionBody.style.padding = '0';

            // Generate the table section content (without the outer container and header)
            const tableSection = this.generateExpensesTableSection(section, sectionData);

            // Extract just the table content (skip the header since it's in accordion button)
            const header = tableSection.querySelector('div[style*="padding: 1.25rem"]');
            if (header) {
                header.remove(); // Remove the original header
            }

            // Append the table content to accordion body
            accordionBody.appendChild(tableSection);

            accordionCollapse.appendChild(accordionBody);
            accordionItem.appendChild(accordionCollapse);

            return accordionItem;
        };

        // Create accordion items for each section
        // All sections start closed by default for independent accordion behavior
        if (costsSection) {
            const costsData = data.costs || {};
            const item = createAccordionItem(costsSection, costsData, 'costsAccordionItem', false);
            if (item) accordion.appendChild(item);
        }
        if (litigationSection) {
            const litigationData = data.litigation || {};
            const item = createAccordionItem(litigationSection, litigationData, 'litigationAccordionItem', false);
            if (item) accordion.appendChild(item);
        }
        if (otherExpensesSection) {
            const otherExpensesData = data.other_expenses || {};
            const item = createAccordionItem(otherExpensesSection, otherExpensesData, 'otherExpensesAccordionItem', false);
            if (item) accordion.appendChild(item);
        }

        rightColumn.appendChild(accordion);

        // Append columns to layout
        layoutContainer.appendChild(leftColumn);
        layoutContainer.appendChild(rightColumn);
        container.appendChild(layoutContainer);

        return container;
    }

    /**
     * Generate Medical Bills module with 2-column layout
     * Left: Special Entries | Right: Medical Providers table
     */
    generateMedicalBillsModule(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'medical-bills-module';

        // 2-column layout
        const layoutContainer = document.createElement('div');
        layoutContainer.style.cssText = `
            display: grid;
            grid-template-columns: 380px 1fr;
            gap: 2rem;
            align-items: start;
        `;

        // Left column - Special Entries (sticky)
        const leftColumn = document.createElement('div');
        leftColumn.style.cssText = `
            position: sticky;
            top: 2rem;
        `;

        // Right column - Medical Providers table
        const rightColumn = document.createElement('div');

        // Find sections from schema.sections
        const sections = schema.sections || [];
        const specialEntriesSection = sections.find(s => s.id === 'special_entries');
        const providersSection = sections.find(s => s.id === 'providers');

        // Left column: Special Entries
        if (specialEntriesSection) {
            const specialEntriesData = data.special_entries || {};
            leftColumn.appendChild(this.generateMedicalBillsSidebarSection(specialEntriesSection, specialEntriesData));
        }

        // Right column: Medical Providers table
        if (providersSection) {
            const providersData = data.providers || [];
            rightColumn.appendChild(this.generateMedicalBillsTable(providersSection, providersData));
        }

        // Append columns to layout
        layoutContainer.appendChild(leftColumn);
        layoutContainer.appendChild(rightColumn);
        container.appendChild(layoutContainer);

        return container;
    }

    /**
     * Generate sidebar section for Special Entries
     */
    generateMedicalBillsSidebarSection(section, data = {}) {
        const container = document.createElement('div');
        container.className = 'medical-bills-sidebar-section';
        container.style.cssText = `
            background: white;
            border-radius: 0;
            margin-bottom: 1.5rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        `;

        // Header
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.25rem 1.5rem;
            background: white;
            border-bottom: 3px solid #ffc107;
        `;

        const title = document.createElement('h3');
        title.textContent = section.title;
        title.style.cssText = `
            margin: 0;
            font-size: 1.25rem;
            font-weight: 700;
            color: #0f172a;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        const subtitle = document.createElement('p');
        subtitle.textContent = section.description || '';
        subtitle.style.cssText = `
            margin: 0.5rem 0 0 0;
            font-size: 0.875rem;
            color: #64748b;
        `;

        header.appendChild(title);
        if (section.description) {
            header.appendChild(subtitle);
        }
        container.appendChild(header);

        // Body with fields
        const body = document.createElement('div');
        body.style.cssText = `
            padding: 1.5rem;
        `;

        section.fields.forEach(field => {
            const formGroup = document.createElement('div');
            formGroup.style.cssText = 'margin-bottom: 1.5rem;';

            const label = document.createElement('label');
            label.textContent = field.label;
            label.style.cssText = `
                display: block;
                margin-bottom: 0.5rem;
                font-weight: 600;
                color: #374151;
                font-size: 0.875rem;
            `;

            const fieldElement = this.generateField(field, data[field.name], `${section.id}`);

            // Add change listener
            if (fieldElement) {
                const input = fieldElement.querySelector ? (fieldElement.querySelector('input') || fieldElement.querySelector('select') || fieldElement) : fieldElement;
                if (input && input.addEventListener) {
                    input.addEventListener('change', () => {
                        data[field.name] = input.value;
                        this.triggerCalculation();
                    });
                }
            }

            // Help text
            if (field.help_text) {
                const helpText = document.createElement('div');
                helpText.textContent = field.help_text;
                helpText.style.cssText = `
                    font-size: 0.75rem;
                    color: #64748b;
                    margin-top: 0.25rem;
                `;
                formGroup.appendChild(label);
                formGroup.appendChild(fieldElement);
                formGroup.appendChild(helpText);
            } else {
                formGroup.appendChild(label);
                formGroup.appendChild(fieldElement);
            }

            body.appendChild(formGroup);
        });

        container.appendChild(body);

        return container;
    }

    /**
     * Generate sidebar section for Medical Records / Client Sharing
     */
    generateExpensesSidebarSection(section, data = {}) {
        const container = document.createElement('div');
        container.className = 'expenses-sidebar-section';
        container.style.cssText = `
            background: white;
            border-radius: 0;
            margin-bottom: 1.5rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        `;

        // Header
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.25rem 1.5rem;
            background: white;
            border-bottom: 3px solid #ffc107;
        `;

        const title = document.createElement('h3');
        title.textContent = section.title;
        title.style.cssText = `
            margin: 0;
            font-size: 1.25rem;
            font-weight: 700;
            color: #0f172a;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        header.appendChild(title);
        container.appendChild(header);

        // Body with fields
        const body = document.createElement('div');
        body.style.cssText = `
            padding: 1.5rem;
        `;

        section.fields.forEach(field => {
            const formGroup = document.createElement('div');
            formGroup.style.cssText = 'margin-bottom: 1.5rem;';

            const label = document.createElement('label');
            label.textContent = field.label;
            label.style.cssText = `
                display: block;
                margin-bottom: 0.5rem;
                font-weight: 600;
                color: #374151;
                font-size: 0.875rem;
            `;

            const fieldElement = this.generateField(field, data[field.name], `${section.id}`);

            // Add change listener
            if (fieldElement) {
                const input = fieldElement.querySelector ? (fieldElement.querySelector('input') || fieldElement.querySelector('select') || fieldElement) : fieldElement;
                if (input && input.addEventListener) {
                    input.addEventListener('change', () => {
                        data[field.name] = input.value;
                        this.triggerCalculation();
                    });
                }
            }

            // Help text
            if (field.help_text) {
                const helpText = document.createElement('div');
                helpText.textContent = field.help_text;
                helpText.style.cssText = `
                    font-size: 0.75rem;
                    color: #64748b;
                    margin-top: 0.25rem;
                `;
                formGroup.appendChild(label);
                formGroup.appendChild(fieldElement);
                formGroup.appendChild(helpText);
            } else {
                formGroup.appendChild(label);
                formGroup.appendChild(fieldElement);
            }

            body.appendChild(formGroup);
        });

        container.appendChild(body);

        // Special handling for Medical Records Cost Calculator
        if (section.id === 'medical_records') {
            // Use more specific selectors with exact name match
            const pagesInput = body.querySelector(`input[name="${section.id}-number_of_pages"]`);
            const costInput = body.querySelector(`input[name="${section.id}-calculated_mr_cost"]`);

            if (pagesInput && costInput) {
                console.log('Medical Records Calculator: Inputs found', pagesInput.name, costInput.name);

                const self = this; // Preserve 'this' context
                const calculateMRCost = () => {
                    console.log('MR Calc: Function called, pages value =', pagesInput.value);

                    const pages = parseFloat(pagesInput.value) || 0;
                    let cost = 28; // Base fee

                    if (pages <= 30) {
                        cost += pages * 1.24;
                    } else {
                        cost += (30 * 1.24) + ((pages - 30) * 0.94);
                    }

                    console.log('MR Calc: Calculated cost =', cost);

                    // Temporarily remove readonly to allow value update
                    const wasReadonly = costInput.hasAttribute('readonly');
                    if (wasReadonly) {
                        costInput.removeAttribute('readonly');
                    }

                    // Update display value with proper formatting
                    const formatted = self.formatCurrencyFixed(cost);
                    console.log('MR Calc: Formatted =', formatted, 'Setting to input...');
                    costInput.value = formatted;
                    console.log('MR Calc: Input value after set =', costInput.value);

                    // Restore readonly attribute
                    if (wasReadonly) {
                        costInput.setAttribute('readonly', true);
                    }

                    // Update data
                    data.calculated_mr_cost = cost;

                    // Check value after a short delay to see if it's being reset
                    setTimeout(() => {
                        console.log('MR Calc: Value after 100ms =', costInput.value);
                        if (costInput.value !== formatted) {
                            console.warn('MR Calc: Value was changed! Resetting...');
                            costInput.removeAttribute('readonly');
                            costInput.value = formatted;
                            if (wasReadonly) {
                                costInput.setAttribute('readonly', true);
                            }
                        }
                    }, 100);

                    // Don't trigger calculation - it might be resetting the value
                    // self.triggerCalculation();
                };

                // Calculate on input change
                pagesInput.addEventListener('input', calculateMRCost);
                pagesInput.addEventListener('change', calculateMRCost);

                // Initial calculation if there's a value
                if (pagesInput.value) {
                    calculateMRCost();
                }
            } else {
                console.error('Medical Records Calculator: Could not find input fields', {
                    pagesInput: !!pagesInput,
                    costInput: !!costInput,
                    expectedPagesName: `${section.id}-number_of_pages`,
                    expectedCostName: `${section.id}-calculated_mr_cost`
                });
            }
        }

        return container;
    }

    /**
     * Generate table section for Costs, Litigation, Other Expenses
     */
    generateExpensesTableSection(section, data = {}) {
        const container = document.createElement('div');
        container.className = 'expenses-table-section';
        container.style.cssText = `
            background: white;
            border-radius: 0;
            margin-bottom: 2rem;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        `;

        // Header
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1.25rem 1.5rem;
            background: white;
            border-bottom: 3px solid #ffc107;
        `;

        const title = document.createElement('h3');
        title.textContent = section.title;
        title.style.cssText = `
            margin: 0;
            font-size: 1.5rem;
            font-weight: 700;
            color: #0f172a;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        `;

        const subtitle = document.createElement('p');
        subtitle.textContent = section.description || '';
        subtitle.style.cssText = `
            margin: 0.5rem 0 0 0;
            font-size: 0.875rem;
            color: #64748b;
        `;

        header.appendChild(title);
        if (section.description) {
            header.appendChild(subtitle);
        }
        container.appendChild(header);

        // Table
        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-wrapper';
        tableWrapper.style.cssText = `
            padding: 1.5rem;
        `;

        const table = document.createElement('table');
        table.className = 'expenses-table';
        table.style.cssText = `
            width: 100%;
            border-collapse: collapse;
        `;

        // Table header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        headerRow.style.cssText = `
            background: #21130d;
            border-bottom: 2px solid #21130d;
        `;

        section.fields.forEach(field => {
            const th = document.createElement('th');
            th.textContent = field.label.toUpperCase();
            th.style.cssText = `
                padding: 12px 16px;
                text-align: left;
                font-size: 0.75rem;
                font-weight: 700;
                color: #ffffff;
                letter-spacing: 0.05em;
            `;
            headerRow.appendChild(th);
        });

        // Actions column
        const actionsHeader = document.createElement('th');
        actionsHeader.textContent = 'ACTIONS';
        actionsHeader.style.cssText = `
            padding: 12px 16px;
            text-align: center;
            font-size: 0.75rem;
            font-weight: 700;
            color: #ffffff;
            letter-spacing: 0.05em;
        `;
        headerRow.appendChild(actionsHeader);

        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Table body
        const tbody = document.createElement('tbody');
        tbody.setAttribute('data-section-id', section.id);

        // Get existing rows (data structure: { expenses: [...] } or direct array)
        const rows = data.expenses || (Array.isArray(data) ? data : []);
        rows.forEach((rowData, index) => {
            tbody.appendChild(this.generateExpenseRow(section.fields, rowData, index, section.id));
        });

        // Add empty row if no data
        if (rows.length === 0) {
            tbody.appendChild(this.generateExpenseRow(section.fields, {}, 0, section.id));
        }

        table.appendChild(tbody);
        tableWrapper.appendChild(table);
        container.appendChild(tableWrapper);

        // Add row button
        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.className = 'btn-add-row';
        addButton.style.cssText = `
            margin: 1.5rem 1.5rem 1.5rem 1.5rem;
            padding: 0.75rem 1.5rem;
            background: #ffc107;
            border: none;
            color: #000;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            border-radius: 6px;
            transition: all 0.2s;
        `;
        addButton.innerHTML = '<span style="margin-right: 0.5rem;">+</span> Add Row';
        addButton.addEventListener('mouseenter', () => {
            addButton.style.background = '#ffb300';
        });
        addButton.addEventListener('mouseleave', () => {
            addButton.style.background = '#ffc107';
        });
        addButton.addEventListener('click', () => {
            const newRow = this.generateExpenseRow(section.fields, {}, tbody.children.length, section.id);
            tbody.appendChild(newRow);
            this.triggerCalculation();
        });
        container.appendChild(addButton);

        return container;
    }

    generateExpensesTable(schema, data = {}) {
        // Main container (OLD VERSION - kept for compatibility)
        const container = document.createElement('div');
        container.className = 'expenses-section';

        // Section header
        const sectionHeader = document.createElement('div');
        sectionHeader.className = 'section-header';

        const headerContent = document.createElement('div');

        const title = document.createElement('h2');
        title.className = 'section-title';
        title.textContent = schema.title || 'Case Expenses';

        const subtitle = document.createElement('p');
        subtitle.className = 'section-subtitle';
        subtitle.textContent = schema.description || 'Track all case-related expenses and reimbursements';

        headerContent.appendChild(title);
        headerContent.appendChild(subtitle);
        sectionHeader.appendChild(headerContent);
        container.appendChild(sectionHeader);

        // Table container
        const tableContainer = document.createElement('div');
        tableContainer.className = 'table-container';

        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-wrapper';

        const table = document.createElement('table');
        table.className = 'expenses-table case-expenses';

        // Table header
        const thead = document.createElement('thead');
        thead.style.backgroundColor = '#21130d';
        thead.style.color = '#ffffff';
        const headerRow = document.createElement('tr');

        schema.fields.forEach(field => {
            const th = document.createElement('th');
            th.textContent = field.label.toUpperCase();
            th.style.backgroundColor = '#21130d';
            th.style.color = '#ffffff';
            th.style.borderColor = '#21130d';
            if (field.required) {
                th.innerHTML += ' <span style="color: #ef4444;">*</span>';
            }
            headerRow.appendChild(th);
        });

        // Actions column
        const actionsHeader = document.createElement('th');
        actionsHeader.textContent = 'ACTIONS';
        actionsHeader.style.backgroundColor = '#21130d';
        actionsHeader.style.color = '#ffffff';
        actionsHeader.style.borderColor = '#21130d';
        headerRow.appendChild(actionsHeader);

        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Table body
        const tbody = document.createElement('tbody');
        tbody.setAttribute('data-table-body', '');

        // Add existing rows
        const rows = data.expenses || [];
        rows.forEach((rowData, index) => {
            tbody.appendChild(this.generateExpenseRow(schema.fields, rowData, index));
        });

        // Add empty row if no data
        if (rows.length === 0) {
            tbody.appendChild(this.generateExpenseRow(schema.fields, {}, 0));
        }

        table.appendChild(tbody);
        tableWrapper.appendChild(table);
        tableContainer.appendChild(tableWrapper);
        container.appendChild(tableContainer);

        // Add row button
        if (schema.display?.show_add_button !== false) {
            const addButton = document.createElement('button');
            addButton.type = 'button';
            addButton.className = 'btn-add-row';
            addButton.innerHTML = '<span class="btn-icon">+</span> Add Row';
            addButton.addEventListener('click', () => {
                const newRow = this.generateExpenseRow(schema.fields, {}, tbody.children.length);
                tbody.appendChild(newRow);
                this.triggerCalculation();
            });
            container.appendChild(addButton);
        }

        return container;
    }

    /**
     * Generate expense row for striped table
     */
    generateExpenseRow(fields, data = {}, index = 0, sectionId = '') {
        const row = document.createElement('tr');
        row.className = 'expense-row';
        row.setAttribute('data-row-id', index);
        row.style.cssText = `
            border-bottom: 1px solid #e2e8f0;
            transition: background 0.2s;
        `;
        row.addEventListener('mouseenter', () => {
            row.style.background = '#f8fafc';
        });
        row.addEventListener('mouseleave', () => {
            row.style.background = 'white';
        });

        fields.forEach(field => {
            const td = document.createElement('td');
            td.style.cssText = `
                padding: 12px 16px;
            `;

            // Currency field gets special wrapper
            if (field.type === 'currency') {
                const wrapper = document.createElement('div');
                wrapper.className = 'currency-wrapper';

                const symbol = document.createElement('span');
                symbol.className = 'currency-symbol';
                symbol.textContent = '$';

                const input = this.generateField(field, data[field.name], `row-${index}`);

                // Replace form-control with table-input for table styling
                if (input.classList.contains('form-control')) {
                    input.classList.remove('form-control');
                    input.classList.add('table-input');
                }
                input.classList.add('currency-input');

                wrapper.appendChild(symbol);
                wrapper.appendChild(input);
                td.appendChild(wrapper);
            }
            // Checkbox field gets special wrapper
            else if (field.type === 'checkbox') {
                const wrapper = document.createElement('div');
                wrapper.className = 'checkbox-wrapper';

                const input = this.generateField(field, data[field.name], `row-${index}`);
                wrapper.appendChild(input);
                td.appendChild(wrapper);
            }
            // All other fields
            else {
                const input = this.generateField(field, data[field.name], `row-${index}`);

                // Add special classes for table inputs
                if (input.classList.contains('form-control')) {
                    input.classList.remove('form-control');
                    input.classList.add('table-input');
                }
                if (input.classList.contains('form-select')) {
                    input.classList.remove('form-select');
                    input.classList.add('table-select');
                }
                if (input.classList.contains('form-check-input')) {
                    input.classList.remove('form-check-input');
                    input.classList.add('table-checkbox');
                }

                td.appendChild(input);
            }

            row.appendChild(td);
        });

        // Actions column with save and delete buttons
        const actionsTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'action-buttons';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-action btn-save';
        saveBtn.innerHTML = '✓';
        saveBtn.title = 'Save';
        saveBtn.addEventListener('click', () => {
            // Show confirmation modal
            const modal = new bootstrap.Modal(document.getElementById('saveConfirmModal'));
            modal.show();

            // Remove previous event listeners to prevent duplicates
            const confirmBtn = document.getElementById('confirmSaveBtn');
            const newConfirmBtn = confirmBtn.cloneNode(true);
            confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

            // Add event listener for confirm button
            newConfirmBtn.addEventListener('click', async () => {
                console.log('[Save] Save confirmed by user');

                // Hide modal
                modal.hide();

                // Trigger calculation first
                this.triggerCalculation();

                // Save data to database
                if (window.calculator) {
                    try {
                        console.log('[Save] Calling saveDraft...');
                        console.log('[Save] Current data before save:', JSON.parse(JSON.stringify(window.calculator.data)));

                        const result = await window.calculator.saveDraft('Expense Save', false);
                        console.log('[Save] Save result:', result);

                        // Visual feedback - success
                        saveBtn.style.background = '#dcfce7';
                        saveBtn.style.color = '#166534';
                        setTimeout(() => {
                            saveBtn.style.background = '';
                            saveBtn.style.color = '';
                        }, 1000);

                        alert('Data saved successfully!');
                    } catch (error) {
                        console.error('[Save] Save failed:', error);

                        // Visual feedback - error
                        saveBtn.style.background = '#fee2e2';
                        saveBtn.style.color = '#991b1b';
                        setTimeout(() => {
                            saveBtn.style.background = '';
                            saveBtn.style.color = '';
                        }, 1000);

                        alert('Failed to save data: ' + error.message);
                    }
                } else {
                    console.error('[Save] Calculator instance not found!');
                    alert('Error: Calculator not initialized');
                }
            });
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-action btn-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.title = 'Delete';
        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this expense?')) {
                row.style.opacity = '0';
                row.style.transform = 'translateX(-20px)';
                row.style.transition = 'all 0.3s ease';
                setTimeout(() => {
                    row.remove();
                    this.triggerCalculation();
                }, 300);
            }
        });

        actionsDiv.appendChild(saveBtn);
        actionsDiv.appendChild(deleteBtn);
        actionsTd.appendChild(actionsDiv);
        row.appendChild(actionsTd);

        return row;
    }

    /**
     * Generate Medical Bills Table (Excel Grid Style)
     */
    generateMedicalBillsTable(schema, data = {}) {
        const container = document.createElement('div');
        container.className = 'medical-bills-section';

        // Section header
        const sectionHeader = document.createElement('div');
        sectionHeader.className = 'section-header';
        sectionHeader.innerHTML = `
            <div>
                <div class="section-title">${schema.title || 'Medical Bills'}</div>
                <div class="section-subtitle">${schema.description || 'Track all medical expenses'}</div>
            </div>
        `;
        container.appendChild(sectionHeader);

        // Column toggles (checkboxes)
        const toggleableColumns = ['pip_1', 'pip_2', 'health_1', 'health_2'];
        const columnToggles = document.createElement('div');
        columnToggles.className = 'column-toggles';

        toggleableColumns.forEach(columnName => {
            const field = schema.fields.find(f => f.name === columnName);
            if (field) {
                const toggleItem = document.createElement('div');
                toggleItem.className = 'column-toggle-item';

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.id = `toggle-${columnName}`;
                checkbox.checked = true; // Default: all columns visible
                checkbox.addEventListener('change', () => {
                    this.toggleColumn(table, columnName, checkbox.checked);
                });

                const label = document.createElement('label');
                label.htmlFor = `toggle-${columnName}`;
                label.textContent = field.label;

                toggleItem.appendChild(checkbox);
                toggleItem.appendChild(label);
                columnToggles.appendChild(toggleItem);
            }
        });

        container.appendChild(columnToggles);

        // Table wrapper
        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-wrapper';

        // Create table
        const table = document.createElement('table');
        table.className = 'medical-bills-excel';

        // Table header
        const thead = document.createElement('thead');
        thead.style.backgroundColor = '#21130d';
        thead.style.color = '#ffffff';
        const headerRow = document.createElement('tr');

        schema.fields.forEach(field => {
            if (field.type !== 'textarea') { // Skip textarea in header
                const th = document.createElement('th');
                th.textContent = field.label;
                th.dataset.column = field.name; // Add data attribute for column identification
                th.style.backgroundColor = '#21130d';
                th.style.color = '#ffffff';
                th.style.borderColor = '#21130d';
                headerRow.appendChild(th);
            }
        });

        // Add Actions column
        const actionsTh = document.createElement('th');
        actionsTh.textContent = 'Actions';
        actionsTh.style.backgroundColor = '#21130d';
        actionsTh.style.color = '#ffffff';
        actionsTh.style.borderColor = '#21130d';
        headerRow.appendChild(actionsTh);

        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Table body
        const tbody = document.createElement('tbody');
        tbody.id = `${schema.title || 'medical-bills'}-tbody`;

        // Add existing rows or one empty row
        const existingData = Array.isArray(data)
            ? data
            : (Array.isArray(data.providers) ? data.providers : (data.items || []));
        if (existingData.length > 0) {
            existingData.forEach((rowData, index) => {
                tbody.appendChild(this.generateMedicalBillRow(schema.fields, rowData, index));
            });
        } else {
            tbody.appendChild(this.generateMedicalBillRow(schema.fields, {}, 0));
        }

        table.appendChild(tbody);

        // Table footer with totals
        const tfoot = document.createElement('tfoot');
        const footerRow = document.createElement('tr');
        footerRow.style.cssText = `
            background: #f8fafc;
            border-top: 2px solid #475569;
            font-weight: 700;
        `;

        schema.fields.forEach((field, index) => {
            if (field.type !== 'textarea') {
                const td = document.createElement('td');
                td.dataset.column = field.name;
                td.style.cssText = `
                    padding: 12px 16px;
                    font-size: 0.875rem;
                    color: #1e293b;
                `;

                if (index === 0) {
                    // First column shows "Total"
                    td.textContent = 'Total';
                    td.style.fontWeight = '700';
                } else if (field.type === 'currency') {
                    // Currency columns show sum
                    td.className = 'total-cell';
                    td.dataset.totalColumn = field.name;
                    td.textContent = '$0.00';
                } else {
                    // Other columns are empty
                    td.textContent = '';
                }

                footerRow.appendChild(td);
            }
        });

        // Empty Actions column in footer
        const actionsTd = document.createElement('td');
        actionsTd.textContent = '';
        footerRow.appendChild(actionsTd);

        tfoot.appendChild(footerRow);
        table.appendChild(tfoot);

        // Store reference to table for updating totals
        table._schema = schema;

        tableWrapper.appendChild(table);
        container.appendChild(tableWrapper);

        // Calculate initial totals
        setTimeout(() => this.updateMedicalBillsTotals(table), 100);

        // Add row button
        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.className = 'btn-add-row';
        addButton.innerHTML = '<span class="btn-icon">+</span> Add Medical Bill';
        addButton.addEventListener('click', () => {
            const newRow = this.generateMedicalBillRow(schema.fields, {}, tbody.children.length);

            // Apply current column visibility state to new row
            const toggleableColumns = ['pip_1', 'pip_2', 'health_1', 'health_2'];
            toggleableColumns.forEach(columnName => {
                const checkbox = document.getElementById(`toggle-${columnName}`);
                if (checkbox && !checkbox.checked) {
                    // Hide this column in the new row
                    const cells = newRow.querySelectorAll(`td[data-column="${columnName}"]`);
                    cells.forEach(cell => cell.classList.add('hidden-column'));
                }
            });

            tbody.appendChild(newRow);
            this.triggerCalculation();
            this.updateMedicalBillsTotals(table);
        });

        container.appendChild(addButton);

        return container;
    }

    /**
     * Generate Medical Bill Row
     */
    generateMedicalBillRow(fields, data = {}, index = 0) {
        const row = document.createElement('tr');
        row.dataset.index = index;

        fields.forEach(field => {
            // Skip textarea in main row (can be handled separately if needed)
            if (field.type === 'textarea') {
                return;
            }

            const td = document.createElement('td');
            td.dataset.column = field.name; // Add data attribute for column identification

            // Generate field (generateField already handles currency wrapper)
            const fieldElement = this.generateField(field, data[field.name], `row-${index}`);

            // Check if this is a wrapper element (like currency wrapper) or a simple input
            if (fieldElement && fieldElement.nodeType === Node.ELEMENT_NODE) {
                // For currency fields (wrapper with input inside)
                if (fieldElement.classList && fieldElement.classList.contains('input-group')) {
                    // Change input-group to currency-wrapper
                    fieldElement.classList.remove('input-group');
                    fieldElement.classList.add('currency-wrapper');

                    // Change input-group-text to currency-symbol
                    const dollarSpan = fieldElement.querySelector('.input-group-text');
                    if (dollarSpan) {
                        dollarSpan.classList.remove('input-group-text');
                        dollarSpan.classList.add('currency-symbol');
                    }

                    // Update input classes
                    const input = fieldElement.querySelector('input');
                    if (input) {
                        if (input.classList.contains('form-control')) {
                            input.classList.remove('form-control');
                            input.classList.add('table-input', 'currency-input');
                        }
                    }
                } else {
                    // For simple inputs/selects
                    if (fieldElement.classList) {
                        if (fieldElement.classList.contains('form-control')) {
                            fieldElement.classList.remove('form-control');
                            fieldElement.classList.add('table-input');
                        }
                        if (fieldElement.classList.contains('form-select')) {
                            fieldElement.classList.remove('form-select');
                            fieldElement.classList.add('table-select');
                        }
                    }
                }
            }

            td.appendChild(fieldElement);
            row.appendChild(td);
        });

        // Actions column with save and delete buttons
        const actionsTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'action-buttons';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-action btn-save';
        saveBtn.innerHTML = '✓';
        saveBtn.title = 'Save';
        saveBtn.addEventListener('click', () => {
            // Trigger calculation/save
            this.triggerCalculation();

            // Update totals
            const table = row.closest('table');
            if (table) {
                this.updateMedicalBillsTotals(table);
            }

            // Visual feedback
            saveBtn.style.background = '#dcfce7';
            saveBtn.style.color = '#166534';
            setTimeout(() => {
                saveBtn.style.background = '';
                saveBtn.style.color = '';
            }, 1000);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-action btn-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.title = 'Delete';
        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this medical bill?')) {
                const table = row.closest('table');
                row.style.opacity = '0';
                row.style.transform = 'translateX(-20px)';
                row.style.transition = 'all 0.3s ease';
                setTimeout(() => {
                    row.remove();
                    this.triggerCalculation();

                    // Update totals after deletion
                    if (table) {
                        this.updateMedicalBillsTotals(table);
                    }
                }, 300);
            }
        });

        actionsDiv.appendChild(saveBtn);
        actionsDiv.appendChild(deleteBtn);
        actionsTd.appendChild(actionsDiv);
        row.appendChild(actionsTd);

        return row;
    }

    /**
     * Generate insurance card
     */
    generateInsuranceCard(fields, data = {}, index = 0) {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4';

        const card = document.createElement('div');
        card.className = 'card h-100 insurance-card';
        card.style.borderLeft = '4px solid #3b82f6';

        const cardBody = document.createElement('div');
        cardBody.className = 'card-body';

        // Delete button in card header
        const cardHeader = document.createElement('div');
        cardHeader.className = 'd-flex justify-content-between align-items-start mb-3';

        const typeField = fields.find(f => f.name === 'insurance_type');
        const insuranceType = data.insurance_type || '';
        const typeLabel = typeField?.options?.find(o => o.value === insuranceType)?.label || 'New Insurance';

        const headerTitle = document.createElement('h6');
        headerTitle.className = 'mb-0 fw-bold';
        headerTitle.textContent = typeLabel;
        headerTitle.style.color = this.getInsuranceTypeColor(insuranceType);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-sm btn-outline-danger';
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('click', () => {
            col.remove();
            this.triggerCalculation();
        });

        cardHeader.appendChild(headerTitle);
        cardHeader.appendChild(deleteBtn);
        cardBody.appendChild(cardHeader);

        // Generate fields
        fields.forEach(field => {
            const formGroup = document.createElement('div');
            formGroup.className = 'mb-3';

            const label = document.createElement('label');
            label.className = 'form-label small text-muted';
            label.textContent = field.label;
            if (field.required) {
                label.innerHTML += ' <span class="text-danger">*</span>';
            }
            formGroup.appendChild(label);

            // For carrier_select in cards, use simple text input
            let input;
            if (field.type === 'carrier_select') {
                input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control';
                input.name = `card-${index}-${field.name}`;
                input.value = data[field.name] || '';
                input.placeholder = field.placeholder || 'Enter carrier name';
                if (field.required) input.required = true;
                input.setAttribute('data-field', field.name);
                input.setAttribute('data-field-type', 'text');
            } else {
                input = this.generateField(field, data[field.name], `card-${index}`);
            }

            // Update card header when insurance type changes
            if (field.name === 'insurance_type') {
                input.addEventListener('change', (e) => {
                    const selectedOption = typeField.options.find(o => o.value === e.target.value);
                    headerTitle.textContent = selectedOption?.label || 'New Insurance';
                    headerTitle.style.color = this.getInsuranceTypeColor(e.target.value);
                    card.style.borderLeft = `4px solid ${this.getInsuranceTypeColor(e.target.value)}`;
                });
            }

            formGroup.appendChild(input);

            if (field.help_text) {
                const help = document.createElement('small');
                help.className = 'form-text text-muted';
                help.textContent = field.help_text;
                formGroup.appendChild(help);
            }

            cardBody.appendChild(formGroup);
        });

        card.appendChild(cardBody);
        col.appendChild(card);

        return col;
    }

    /**
     * Get color for insurance type
     */
    getInsuranceTypeColor(type) {
        const colors = {
            '3rd_party': '#3b82f6',  // blue
            'pip': '#8b5cf6',         // purple
            'um_uim': '#10b981',      // green
            'health': '#f59e0b'       // orange
        };
        return colors[type] || '#6b7280';  // gray default
    }

    /**
     * Generate insurance summary card (compact view)
     */
    generateInsuranceSummaryCard(fields, data = {}, index = 0) {
        const card = document.createElement('div');
        card.className = 'insurance-summary-card';
        card.dataset.insuranceIndex = index;
        card.style.border = '1px solid #cbd5e1';
        card.style.borderRadius = '8px';
        card.style.padding = '1.25rem';
        card.style.backgroundColor = '#ffffff';
        card.style.cursor = 'pointer';
        card.style.transition = 'all 0.2s ease';
        card.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.06)';
        card.style.marginBottom = '12px';

        const insuranceType = data.insurance_type || '';
        const typeField = fields.find(f => f.name === 'insurance_type');
        const typeLabel = typeField?.options?.find(o => o.value === insuranceType)?.label || insuranceType;
        const typeColor = this.getInsuranceTypeColor(insuranceType);

        // Store all insurance data as hidden inputs for data collection
        fields.forEach(field => {
            const hiddenInput = document.createElement('input');
            hiddenInput.type = 'hidden';
            hiddenInput.name = `insurance-${index}-${field.name}`;
            hiddenInput.value = data[field.name] || '';
            hiddenInput.setAttribute('data-field', field.name);
            hiddenInput.setAttribute('data-field-type', field.type);
            card.appendChild(hiddenInput);
        });

        // Header
        const header = document.createElement('div');
        header.style.marginBottom = '1rem';
        header.style.paddingBottom = '0.75rem';
        header.style.borderBottom = `3px solid ${typeColor}`;
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';

        const title = document.createElement('h4');
        title.style.fontSize = '1.1rem';
        title.style.fontWeight = '700';
        title.style.color = '#1e293b';
        title.style.margin = '0';
        title.textContent = typeLabel;
        header.appendChild(title);

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-close';
        deleteBtn.style.fontSize = '0.75rem';
        deleteBtn.style.padding = '0.25rem';
        deleteBtn.setAttribute('aria-label', 'Delete');
        deleteBtn.title = 'Delete this insurance entry';

        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click event

            if (confirm('Delete this insurance entry?')) {
                // Remove the card
                card.remove();

                // Clear detail section if this was showing
                const detailSection = document.querySelector('[data-detail-section]');
                const detailCard = detailSection?.querySelector(`[data-insurance-index="${index}"]`);
                if (detailCard) {
                    detailSection.innerHTML = '';
                    detailSection.style.display = 'none';
                }

                // Trigger calculation and update
                this.triggerCalculation();
                document.dispatchEvent(new CustomEvent('insuranceUpdated'));
            }
        });

        header.appendChild(deleteBtn);
        card.appendChild(header);

        // Carrier name
        let carrierName = '';
        if (insuranceType === 'health') {
            carrierName = data.health_insurance_name || 'New Entry';
        } else {
            carrierName = data.carrier_name || 'New Entry';
        }

        const carrierDiv = document.createElement('div');
        carrierDiv.style.fontSize = '1rem';
        carrierDiv.style.color = '#3b82f6';
        carrierDiv.style.fontWeight = '700';
        carrierDiv.style.marginBottom = '1rem';
        carrierDiv.style.textAlign = 'left';
        carrierDiv.textContent = carrierName;
        card.appendChild(carrierDiv);

        // Key details - different fields for health vs other insurance types
        const detailsList = document.createElement('div');
        detailsList.style.fontSize = '0.85rem';
        detailsList.style.color = '#6b7280';

        if (insuranceType === 'health') {
            // Health insurance fields: Member ID, Phone Number, Email
            const memberId = data.member_id || '';
            const healthPhoneNumber = data.health_phone_number || '';
            const healthEmail = data.health_email || '';

            const memberIdItem = document.createElement('div');
            memberIdItem.style.marginBottom = '0.25rem';
            memberIdItem.innerHTML = `<strong>Member ID:</strong> ${memberId || '—'}`;
            detailsList.appendChild(memberIdItem);

            const phoneItem = document.createElement('div');
            phoneItem.style.marginBottom = '0.25rem';
            phoneItem.innerHTML = `<strong>Phone:</strong> ${healthPhoneNumber || '—'}`;
            detailsList.appendChild(phoneItem);

            const emailItem = document.createElement('div');
            emailItem.style.marginBottom = '0.25rem';
            emailItem.innerHTML = `<strong>Email:</strong> ${healthEmail || '—'}`;
            detailsList.appendChild(emailItem);
        } else {
            // Other insurance types: Phone, Claim, Limit
            const phoneNumber = data.carrier_phone || '';
            const claimNumber = data.claim_number || '';
            const policyLimit = data.policy_limit || '';

            const phoneItem = document.createElement('div');
            phoneItem.style.marginBottom = '0.25rem';
            phoneItem.innerHTML = `<strong>Phone:</strong> ${phoneNumber || '—'}`;
            detailsList.appendChild(phoneItem);

            const claimItem = document.createElement('div');
            claimItem.style.marginBottom = '0.25rem';
            claimItem.innerHTML = `<strong>Claim:</strong> ${claimNumber || '—'}`;
            detailsList.appendChild(claimItem);

            const limitItem = document.createElement('div');
            limitItem.style.marginBottom = '0.25rem';
            if (policyLimit) {
                const limitValue = parseFloat(policyLimit);
                limitItem.innerHTML = `<strong>Limit:</strong> $${limitValue.toLocaleString()}`;
            } else {
                limitItem.innerHTML = `<strong>Limit:</strong> —`;
            }
            detailsList.appendChild(limitItem);
        }

        card.appendChild(detailsList);

        // Hover effect
        card.addEventListener('mouseenter', () => {
            card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
            card.style.borderColor = typeColor;
            card.style.transform = 'translateY(-2px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.06)';
            card.style.borderColor = '#cbd5e1';
            card.style.transform = 'translateY(0)';
        });

        // Click to show detail
        card.addEventListener('click', () => {
            this.showInsuranceDetail(fields, data, index);
        });

        return card;
    }

    /**
     * Show modal to select insurance type
     */
    showInsuranceTypeModalOld(insuranceTypes, onSelect) {
        // Create modal overlay (OLD VERSION - for legacy code)
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'insurance-modal-overlay';
        modalOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            animation: fadeIn 0.2s ease;
        `;

        // Create modal dialog
        const modalDialog = document.createElement('div');
        modalDialog.style.cssText = `
            background: white;
            border-radius: 0;
            border-left: 6px solid #f59e0b;
            box-shadow: 0 30px 90px rgba(0, 0, 0, 0.2);
            max-width: 480px;
            width: 90%;
            max-height: 80vh;
            overflow: hidden;
            animation: slideUp 0.3s ease;
        `;

        // Modal header
        const modalHeader = document.createElement('div');
        modalHeader.style.cssText = `
            padding: 40px 35px 30px 35px;
            position: relative;
        `;

        const title = document.createElement('h3');
        title.textContent = 'Select Insurance Type';
        title.style.cssText = `
            margin: 0;
            font-size: 1.4rem;
            font-weight: 300;
            color: #0f172a;
            letter-spacing: 0.5px;
        `;

        const subtitle = document.createElement('p');
        subtitle.textContent = 'Choose the type of insurance coverage to add';
        subtitle.style.cssText = `
            margin: 8px 0 0 0;
            font-size: 0.85rem;
            color: #64748b;
            font-weight: 400;
        `;

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.innerHTML = '×';
        closeButton.style.cssText = `
            position: absolute;
            top: 35px;
            right: 35px;
            background: none;
            border: none;
            font-size: 1.5rem;
            color: #cbd5e1;
            cursor: pointer;
            transition: all 0.2s ease;
            padding: 0;
            line-height: 1;
        `;

        closeButton.addEventListener('mouseenter', () => {
            closeButton.style.color = '#0f172a';
            closeButton.style.transform = 'rotate(90deg)';
        });

        closeButton.addEventListener('mouseleave', () => {
            closeButton.style.color = '#cbd5e1';
            closeButton.style.transform = 'rotate(0deg)';
        });

        modalHeader.appendChild(title);
        modalHeader.appendChild(subtitle);
        modalHeader.appendChild(closeButton);

        // Modal body
        const modalBody = document.createElement('div');
        modalBody.className = 'minimalist-modal-body';
        modalBody.style.cssText = `
            padding: 0 35px 40px 35px;
            max-height: 400px;
            overflow-y: auto;
        `;

        // Create insurance type selection options
        insuranceTypes.forEach((type, index) => {
            const option = document.createElement('div');
            option.className = 'modal-option-item';
            option.textContent = type.label;
            option.style.cssText = `
                padding: 18px 0;
                border-bottom: ${index < insuranceTypes.length - 1 ? '1px solid #f1f5f9' : 'none'};
                cursor: pointer;
                transition: all 0.2s ease;
                font-weight: 400;
                color: #475569;
                font-size: 1rem;
                position: relative;
            `;

            // Left line indicator
            const lineIndicator = document.createElement('span');
            lineIndicator.style.cssText = `
                position: absolute;
                left: -35px;
                top: 50%;
                transform: translateY(-50%);
                width: 0;
                height: 2px;
                background: #10b981;
                transition: all 0.3s ease;
            `;
            option.appendChild(lineIndicator);

            option.addEventListener('mouseenter', () => {
                option.style.color = '#10b981';
                option.style.paddingLeft = '10px';
                lineIndicator.style.width = '20px';
            });

            option.addEventListener('mouseleave', () => {
                option.style.color = '#475569';
                option.style.paddingLeft = '0';
                lineIndicator.style.width = '0';
            });

            option.addEventListener('click', () => {
                onSelect(type.value);
                document.body.removeChild(modalOverlay);
            });

            modalBody.appendChild(option);
        });

        // Close button functionality
        closeButton.addEventListener('click', () => {
            document.body.removeChild(modalOverlay);
        });

        // Close on overlay click
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });

        // Prevent modal content click from closing
        modalDialog.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // ESC key to close
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(modalOverlay);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);

        // Assemble modal
        modalDialog.appendChild(modalHeader);
        modalDialog.appendChild(modalBody);
        modalOverlay.appendChild(modalDialog);

        // Add animations and scrollbar CSS if not already present
        if (!document.getElementById('minimalist-modal-styles')) {
            const style = document.createElement('style');
            style.id = 'minimalist-modal-styles';
            style.textContent = `
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .minimalist-modal-body::-webkit-scrollbar {
                    width: 6px;
                }
                .minimalist-modal-body::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }
                .minimalist-modal-body::-webkit-scrollbar-track {
                    background: transparent;
                }
            `;
            document.head.appendChild(style);
        }

        // Add to body
        document.body.appendChild(modalOverlay);
    }

    /**
     * Show insurance detail in bottom section
     */
    showInsuranceDetail(fields, data, index) {
        const detailSection = document.querySelector('[data-detail-section]');
        if (!detailSection) return;

        // Clear previous content
        detailSection.innerHTML = '';
        detailSection.style.display = 'block';

        // Generate full detail card
        const detailCard = this.generateAccordionInsuranceItem(fields, data, index, data.insurance_type);
        detailSection.appendChild(detailCard);

        // Scroll to detail section
        detailSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Update summary card when detail fields change
     */
    updateSummaryCard(itemIndex) {
        console.log('updateSummaryCard called for index:', itemIndex);
        const summaryCard = document.querySelector(`.insurance-summary-card[data-insurance-index="${itemIndex}"]`);
        if (!summaryCard) {
            console.log('Summary card not found');
            return;
        }

        const detailCard = document.querySelector(`[data-insurance-item="${itemIndex}"]`);
        if (!detailCard) {
            console.log('Detail card not found');
            return;
        }

        // Get current insurance type
        const insuranceTypeInput = detailCard.querySelector('[data-field="insurance_type"]');
        const insuranceType = insuranceTypeInput?.value || '';
        console.log('Insurance type:', insuranceType);
        const typeColor = this.getInsuranceTypeColor(insuranceType);

        // Get field values - handle both direct inputs and wrapper elements
        const carrierNameInput = detailCard.querySelector('[data-field="carrier_name"]');
        const healthInsuranceNameInput = detailCard.querySelector('input[data-field="health_insurance_name"]');
        console.log('healthInsuranceNameInput:', healthInsuranceNameInput?.value);

        // For text inputs - now have data-field on input itself
        let claimNumberInput = detailCard.querySelector('input[data-field="claim_number"]');
        if (!claimNumberInput) claimNumberInput = detailCard.querySelector('input[name*="claim_number"]');

        // For currency inputs (wrapped in input-group with dollar sign)
        let policyLimitInput = detailCard.querySelector('[data-field="policy_limit"] input');
        if (!policyLimitInput) policyLimitInput = detailCard.querySelector('input[name*="policy_limit"]');

        let carrierPhoneInput = detailCard.querySelector('input[data-field="carrier_phone"]');
        if (!carrierPhoneInput) carrierPhoneInput = detailCard.querySelector('input[name*="carrier_phone"]');

        // Determine carrier name based on insurance type
        let carrierName = '';
        if (insuranceType === 'health') {
            carrierName = healthInsuranceNameInput?.value || 'New Entry';
        } else {
            carrierName = carrierNameInput?.value || 'New Entry';
        }

        // Update carrier name display
        const carrierDiv = summaryCard.querySelector('div:nth-child(2)');
        if (carrierDiv) {
            carrierDiv.textContent = carrierName;
            carrierDiv.style.textAlign = 'left';
            carrierDiv.style.fontSize = '1rem';
            carrierDiv.style.color = '#3b82f6';
            carrierDiv.style.fontWeight = '700';
        }

        // Update key details list (now it's the 3rd child since we removed amount)
        const detailsList = summaryCard.querySelector('div:nth-child(3)');
        if (detailsList) {
            detailsList.innerHTML = '';
            detailsList.style.fontSize = '0.85rem';
            detailsList.style.color = '#6b7280';

            if (insuranceType === 'health') {
                // Health insurance fields
                let memberIdInput = detailCard.querySelector('input[data-field="member_id"]');
                if (!memberIdInput) memberIdInput = detailCard.querySelector('input[name*="member_id"]');
                console.log('memberIdInput found:', memberIdInput, 'value:', memberIdInput?.value);

                let healthPhoneNumberInput = detailCard.querySelector('input[data-field="health_phone_number"]');
                if (!healthPhoneNumberInput) healthPhoneNumberInput = detailCard.querySelector('input[name*="health_phone_number"]');
                console.log('healthPhoneNumberInput found:', healthPhoneNumberInput, 'value:', healthPhoneNumberInput?.value);

                let healthEmailInput = detailCard.querySelector('input[data-field="health_email"]');
                if (!healthEmailInput) healthEmailInput = detailCard.querySelector('input[name*="health_email"]');
                console.log('healthEmailInput found:', healthEmailInput, 'value:', healthEmailInput?.value);

                const memberId = memberIdInput?.value || '';
                const healthPhoneNumber = healthPhoneNumberInput?.value || '';
                const healthEmail = healthEmailInput?.value || '';

                console.log('Health insurance values - Member ID:', memberId, 'Phone:', healthPhoneNumber, 'Email:', healthEmail);

                const memberIdItem = document.createElement('div');
                memberIdItem.style.marginBottom = '0.25rem';
                memberIdItem.innerHTML = `<strong>Member ID:</strong> ${memberId || '—'}`;
                detailsList.appendChild(memberIdItem);

                const phoneItem = document.createElement('div');
                phoneItem.style.marginBottom = '0.25rem';
                phoneItem.innerHTML = `<strong>Phone:</strong> ${healthPhoneNumber || '—'}`;
                detailsList.appendChild(phoneItem);

                const emailItem = document.createElement('div');
                emailItem.style.marginBottom = '0.25rem';
                emailItem.innerHTML = `<strong>Email:</strong> ${healthEmail || '—'}`;
                detailsList.appendChild(emailItem);
            } else {
                // Other insurance types
                const phoneNumber = carrierPhoneInput?.value || '';
                const claimNumber = claimNumberInput?.value || '';
                const policyLimit = policyLimitInput?.value || '';

                const phoneItem = document.createElement('div');
                phoneItem.style.marginBottom = '0.25rem';
                phoneItem.innerHTML = `<strong>Phone:</strong> ${phoneNumber || '—'}`;
                detailsList.appendChild(phoneItem);

                const claimItem = document.createElement('div');
                claimItem.style.marginBottom = '0.25rem';
                claimItem.innerHTML = `<strong>Claim:</strong> ${claimNumber || '—'}`;
                detailsList.appendChild(claimItem);

                const limitItem = document.createElement('div');
                limitItem.style.marginBottom = '0.25rem';
                if (policyLimit) {
                    const limitValue = parseFloat(policyLimit.toString().replace(/,/g, ''));
                    limitItem.innerHTML = `<strong>Limit:</strong> $${limitValue.toLocaleString()}`;
                } else {
                    limitItem.innerHTML = `<strong>Limit:</strong> —`;
                }
                detailsList.appendChild(limitItem);
            }
        }

        // Update hidden inputs in summary card with current values from detail card
        let insuranceTypeChanged = false;
        detailCard.querySelectorAll('[data-field]').forEach(field => {
            const fieldName = field.getAttribute('data-field');
            const hiddenInput = summaryCard.querySelector(`input[data-field="${fieldName}"]`);
            if (hiddenInput) {
                // Get value from detail card field
                let value = '';
                if (field.tagName === 'SELECT') {
                    value = field.value;
                } else if (field.type === 'checkbox') {
                    value = field.checked;
                } else if (field.classList && field.classList.contains('input-group')) {
                    // Currency field - find input inside
                    const input = field.querySelector('input');
                    value = input ? input.value : '';
                } else {
                    value = field.value;
                }

                // Check if insurance_type changed
                if (fieldName === 'insurance_type' && hiddenInput.value !== value) {
                    insuranceTypeChanged = true;
                    console.log('[updateSummaryCard] Insurance type changed from', hiddenInput.value, 'to', value);
                }

                hiddenInput.value = value;
            }
        });

        // Dispatch custom event if insurance type changed
        if (insuranceTypeChanged) {
            console.log('[updateSummaryCard] Dispatching insuranceUpdated event');
            document.dispatchEvent(new CustomEvent('insuranceUpdated'));
        }
    }

    /**
     * Generate accordion insurance item
     */
    generateAccordionInsuranceItem(fields, data = {}, index = 0, preselectedType = null) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'insurance-card-item mb-3';
        itemDiv.dataset.insuranceItem = index;

        const typeColor = this.getInsuranceTypeColor(data.insurance_type || preselectedType);
        itemDiv.style.border = '1px solid #e5e7eb';
        itemDiv.style.borderRadius = '8px';
        itemDiv.style.backgroundColor = '#ffffff';
        itemDiv.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.08)';
        itemDiv.style.overflow = 'hidden';

        // Card header with 6 key info items
        const headerDiv = document.createElement('div');
        headerDiv.className = 'insurance-card-header';
        headerDiv.style.backgroundColor = '#f9fafb';
        headerDiv.style.padding = '1rem 1.25rem';
        headerDiv.style.borderBottom = '2px solid ' + typeColor;
        headerDiv.style.display = 'flex';
        headerDiv.style.justifyContent = 'space-between';
        headerDiv.style.alignItems = 'center';

        // Get insurance type label
        const currentInsuranceType = data.insurance_type || preselectedType;
        const typeField = fields.find(f => f.name === 'insurance_type');
        const typeLabel = typeField?.options?.find(o => o.value === currentInsuranceType)?.label || currentInsuranceType;

        // Left section with main info
        const leftSection = document.createElement('div');
        leftSection.style.display = 'flex';
        leftSection.style.alignItems = 'center';
        leftSection.style.gap = '1.5rem';
        leftSection.style.flexWrap = 'wrap';
        leftSection.style.flex = '1';

        // Insurance Type badge
        const typeBadge = document.createElement('span');
        typeBadge.style.backgroundColor = typeColor;
        typeBadge.style.color = '#ffffff';
        typeBadge.style.padding = '0.35rem 0.75rem';
        typeBadge.style.borderRadius = '4px';
        typeBadge.style.fontSize = '0.85rem';
        typeBadge.style.fontWeight = '600';
        typeBadge.textContent = typeLabel;
        leftSection.appendChild(typeBadge);

        // Carrier Name & Claim Number section
        const carrierSection = document.createElement('div');
        carrierSection.style.display = 'flex';
        carrierSection.style.gap = '0.75rem';
        carrierSection.style.alignItems = 'center';
        carrierSection.style.fontSize = '0.95rem';
        carrierSection.style.color = '#374151';
        carrierSection.style.fontWeight = '500';

        let carrierName = 'New Entry';
        if (currentInsuranceType === 'health') {
            carrierName = data.health_insurance_name || 'New Entry';
        } else {
            carrierName = data.carrier_name || 'New Entry';
        }
        const claimNumber = data.claim_number || '';

        if (carrierName !== 'New Entry') {
            const carrierSpan = document.createElement('span');
            carrierSpan.textContent = carrierName;
            carrierSection.appendChild(carrierSpan);
        }

        if (claimNumber) {
            if (carrierName !== 'New Entry') {
                const dot = document.createElement('span');
                dot.textContent = '•';
                dot.style.color = '#9ca3af';
                carrierSection.appendChild(dot);
            }
            const claimSpan = document.createElement('span');
            claimSpan.textContent = `Claim: ${claimNumber}`;
            carrierSection.appendChild(claimSpan);
        }

        leftSection.appendChild(carrierSection);

        // Divider
        const divider = document.createElement('div');
        divider.style.width = '1px';
        divider.style.height = '24px';
        divider.style.backgroundColor = '#d1d5db';
        leftSection.appendChild(divider);

        // Adjuster info section (Name, Phone, Email)
        const adjusterSection = document.createElement('div');
        adjusterSection.style.display = 'flex';
        adjusterSection.style.gap = '0.75rem';
        adjusterSection.style.flexWrap = 'wrap';

        const adjusterName = data.adjuster_name || '';
        const adjusterPhone = data.adjuster_phone || '';
        const adjusterEmail = data.adjuster_email || '';

        const adjusterParts = [];
        if (adjusterName) adjusterParts.push(adjusterName);
        if (adjusterPhone) adjusterParts.push(`Ph: ${adjusterPhone}`);
        if (adjusterEmail) adjusterParts.push(adjusterEmail);

        if (adjusterParts.length > 0) {
            const adjusterBox = document.createElement('div');
            adjusterBox.style.padding = '0.4rem 0.8rem';
            adjusterBox.style.backgroundColor = '#ffffff';
            adjusterBox.style.border = '2px solid #1e40af';
            adjusterBox.style.borderRadius = '6px';
            adjusterBox.style.fontSize = '0.85rem';
            adjusterBox.style.fontWeight = '600';
            adjusterBox.style.color = '#1e293b';
            adjusterBox.textContent = adjusterParts.join(' • ');
            adjusterSection.appendChild(adjusterBox);
        }

        leftSection.appendChild(adjusterSection);

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-sm btn-outline-danger';
        deleteBtn.innerHTML = '<svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/></svg>';
        deleteBtn.title = 'Delete Entry';
        deleteBtn.style.minWidth = '36px';
        deleteBtn.style.minHeight = '36px';
        deleteBtn.addEventListener('click', () => {
            const insuranceType = itemDiv.querySelector('[name*="insurance_type"]')?.value;
            itemDiv.remove();

            // Update count badge
            const container = itemDiv.closest('.insurance-accordion-container');
            if (container && insuranceType) {
                this.updateInsuranceTypeCount(container, insuranceType);

                // Check if type section is now empty
                const typeItems = container.querySelector(`[data-type-items="${insuranceType}"]`);
                if (typeItems && typeItems.children.length === 0) {
                    const typeField = fields.find(f => f.name === 'insurance_type');
                    const typeLabel = typeField?.options?.find(o => o.value === insuranceType)?.label || insuranceType;
                    const emptyMsg = document.createElement('p');
                    emptyMsg.className = 'text-muted text-center py-3';
                    emptyMsg.textContent = `No ${typeLabel} entries yet`;
                    emptyMsg.dataset.emptyMessage = insuranceType;
                    typeItems.appendChild(emptyMsg);
                }
            }

            this.triggerCalculation();

            // Dispatch custom event for insurance update
            console.log('[Delete Entry] Dispatching insuranceUpdated event');
            document.dispatchEvent(new CustomEvent('insuranceUpdated'));
        });

        headerDiv.appendChild(leftSection);
        headerDiv.appendChild(deleteBtn);
        itemDiv.appendChild(headerDiv);

        // Card body (form fields)
        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'insurance-card-body';
        bodyDiv.style.padding = '1.25rem';

        // Hidden input for insurance_type
        const hiddenTypeField = fields.find(f => f.name === 'insurance_type');
        if (hiddenTypeField) {
            const hiddenInput = document.createElement('input');
            hiddenInput.type = 'hidden';
            hiddenInput.name = `insurance-${index}-${hiddenTypeField.name}`;
            hiddenInput.value = data.insurance_type || preselectedType || '';
            hiddenInput.setAttribute('data-field', hiddenTypeField.name);
            hiddenInput.setAttribute('data-field-type', hiddenTypeField.type);
            bodyDiv.appendChild(hiddenInput);
        }

        // Determine insurance type
        const insuranceType = data.insurance_type || preselectedType;

        // Create 2-column container
        const twoColumnContainer = document.createElement('div');
        twoColumnContainer.style.display = 'grid';
        twoColumnContainer.style.gridTemplateColumns = '1fr 1fr';
        twoColumnContainer.style.gap = '2rem';
        twoColumnContainer.style.marginBottom = '1rem';

        // Left column
        const leftColumn = document.createElement('div');

        // Right column
        const rightColumn = document.createElement('div');

        // Different fields based on insurance type
        if (insuranceType === 'health') {
            // Health Insurance specific fields
            const healthGroup1 = this.createFieldGroup('Health Insurance Information', [
                { field: fields.find(f => f.name === 'health_insurance_name'), data, index },
                { field: fields.find(f => f.name === 'member_id'), data, index },
                { field: fields.find(f => f.name === 'name_of_insured'), data, index }
            ], 'insurance');

            leftColumn.appendChild(healthGroup1);

            // Medicare Recipient section with conditional fields
            const medicareSection = this.createMedicareRecipientSection(fields, data, index, 'insurance');
            leftColumn.appendChild(medicareSection);

            // Contact information in right column
            const group2 = this.createFieldGroup('Contact', [
                { field: fields.find(f => f.name === 'health_claims_representative'), data, index },
                { field: fields.find(f => f.name === 'health_phone_number'), data, index },
                { field: fields.find(f => f.name === 'health_fax_number'), data, index },
                { field: fields.find(f => f.name === 'health_email'), data, index }
            ], 'insurance');

            rightColumn.appendChild(group2);
        } else {
            // Standard insurance fields (3rd Party, PIP, UM/UIM)
            const group1 = this.createFieldGroup('Insurance Information', [
                { field: fields.find(f => f.name === 'carrier_name'), data, index },
                { field: fields.find(f => f.name === 'carrier_phone'), data, index },
                { field: fields.find(f => f.name === 'claim_number'), data, index },
                { field: fields.find(f => f.name === 'policy_limit'), data, index }
            ], 'insurance');

            leftColumn.appendChild(group1);

            const group2 = this.createFieldGroup('Adjuster Info', [
                { field: fields.find(f => f.name === 'adjuster_name'), data, index },
                { field: fields.find(f => f.name === 'adjuster_phone'), data, index },
                { field: fields.find(f => f.name === 'adjuster_fax'), data, index },
                { field: fields.find(f => f.name === 'adjuster_email'), data, index }
            ], 'insurance');

            rightColumn.appendChild(group2);
        }

        // Add columns to container
        twoColumnContainer.appendChild(leftColumn);
        twoColumnContainer.appendChild(rightColumn);
        bodyDiv.appendChild(twoColumnContainer);

        // Additional Notes (full width)
        const noteField = fields.find(f => f.name === 'note');
        if (noteField) {
            const group4 = this.createFieldGroup('Additional Notes', [
                { field: noteField, data, index }
            ], 'insurance');
            bodyDiv.appendChild(group4);
        }

        itemDiv.appendChild(bodyDiv);

        return itemDiv;
    }

    /**
     * Create accordion section for insurance type
     */
    createAccordionSection(accordion, typeValue, typeLabel, fields, container) {
        const accordionId = accordion.dataset.accordionId;
        const accordionItem = document.createElement('div');
        accordionItem.className = 'accordion-item';
        accordionItem.dataset.insuranceType = typeValue;

        // Accordion header
        const headerId = `${accordionId}-heading-${typeValue}`;
        const collapseId = `${accordionId}-collapse-${typeValue}`;

        const header = document.createElement('h2');
        header.className = 'accordion-header';
        header.id = headerId;

        const button = document.createElement('button');
        button.className = 'accordion-button';
        button.type = 'button';
        button.setAttribute('data-bs-toggle', 'collapse');
        button.setAttribute('data-bs-target', `#${collapseId}`);
        button.setAttribute('aria-expanded', 'true');
        button.setAttribute('aria-controls', collapseId);

        const headerContent = document.createElement('div');
        headerContent.className = 'd-flex justify-content-between align-items-center w-100 pe-3';

        const leftSection = document.createElement('div');
        leftSection.style.display = 'flex';
        leftSection.style.alignItems = 'center';
        leftSection.style.gap = '1.5rem';

        const titleSpan = document.createElement('span');
        titleSpan.style.fontWeight = '600';
        titleSpan.style.fontSize = '1rem';
        titleSpan.textContent = typeLabel;
        leftSection.appendChild(titleSpan);

        // Carrier name section (left side)
        const carrierSection = document.createElement('div');
        carrierSection.className = 'insurance-carrier-section';
        carrierSection.dataset.carrierSection = typeValue;
        carrierSection.style.fontSize = '0.95rem';
        carrierSection.style.color = '#374151';
        carrierSection.style.fontWeight = '500';
        leftSection.appendChild(carrierSection);

        // Divider
        const divider = document.createElement('div');
        divider.style.width = '1px';
        divider.style.height = '20px';
        divider.style.backgroundColor = '#d1d5db';
        divider.style.margin = '0';
        leftSection.appendChild(divider);

        // Info list container (right side)
        const infoList = document.createElement('div');
        infoList.className = 'insurance-header-info';
        infoList.dataset.headerInfo = typeValue;
        infoList.style.display = 'flex';
        infoList.style.flexWrap = 'wrap';
        infoList.style.gap = '0.75rem';
        infoList.style.fontSize = '0.9rem';
        infoList.style.color = '#6b7280';
        leftSection.appendChild(infoList);

        const badge = document.createElement('span');
        badge.className = 'badge bg-secondary';
        badge.dataset.countBadge = typeValue;
        badge.textContent = '0';

        headerContent.appendChild(leftSection);
        headerContent.appendChild(badge);

        button.appendChild(headerContent);
        header.appendChild(button);
        accordionItem.appendChild(header);

        // Accordion body
        const collapseDiv = document.createElement('div');
        collapseDiv.id = collapseId;
        collapseDiv.className = 'accordion-collapse collapse show';
        collapseDiv.setAttribute('aria-labelledby', headerId);
        collapseDiv.setAttribute('data-bs-parent', `#${accordionId}`);

        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'accordion-body';

        // Items list container
        const itemsList = document.createElement('div');
        itemsList.className = 'insurance-items-list';
        itemsList.dataset.typeItems = typeValue;

        bodyDiv.appendChild(itemsList);
        collapseDiv.appendChild(bodyDiv);
        accordionItem.appendChild(collapseDiv);
        accordion.appendChild(accordionItem);

        return accordionItem;
    }

    /**
     * Update insurance type count badge and header info
     */
    updateInsuranceTypeCount(container, typeValue) {
        const typeItems = container.querySelector(`[data-type-items="${typeValue}"]`);
        if (typeItems) {
            const count = typeItems.querySelectorAll('[data-insurance-item]').length;
            const badge = container.querySelector(`[data-count-badge="${typeValue}"]`);
            if (badge) {
                badge.textContent = count;
            }

            // Update carrier section (left side)
            const carrierSection = container.querySelector(`[data-carrier-section="${typeValue}"]`);
            const headerInfo = container.querySelector(`[data-header-info="${typeValue}"]`);

            if (carrierSection && headerInfo) {
                carrierSection.innerHTML = '';
                headerInfo.innerHTML = '';

                const items = typeItems.querySelectorAll('[data-insurance-item]');
                const carriers = [];
                const infoItems = [];

                items.forEach(item => {
                    const carrierInput = item.querySelector('[name*="carrier_name"]');
                    const claimInput = item.querySelector('[name*="claim_number"]');
                    const adjusterNameInput = item.querySelector('[name*="adjuster_name"]');
                    const adjusterPhoneInput = item.querySelector('[name*="adjuster_phone"]');
                    const adjusterEmailInput = item.querySelector('[name*="adjuster_email"]');
                    const policyLimitInput = item.querySelector('[name*="policy_limit"]');

                    const carrier = carrierInput?.value || '';
                    const claim = claimInput?.value || '';
                    const adjusterName = adjusterNameInput?.value || '';
                    const adjusterPhone = adjusterPhoneInput?.value || '';
                    const adjusterEmail = adjusterEmailInput?.value || '';
                    const policyLimit = policyLimitInput?.value || '';

                    // Carrier name and claim number for left side
                    const leftParts = [];
                    if (carrier) leftParts.push(carrier);
                    if (claim) leftParts.push(`Claim: ${claim}`);
                    if (leftParts.length > 0) {
                        carriers.push(leftParts.join(' • '));
                    }

                    // Adjuster info, email and policy limit for right side
                    if (adjusterName || adjusterPhone || adjusterEmail || policyLimit) {
                        const parts = [];
                        if (adjusterName) parts.push(adjusterName);
                        if (adjusterPhone) parts.push(`Ph: ${adjusterPhone}`);
                        if (adjusterEmail) parts.push(adjusterEmail);
                        if (policyLimit) {
                            const limitValue = parseFloat(policyLimit.replace(/,/g, '')) || 0;
                            parts.push(`Limit: $${limitValue.toLocaleString()}`);
                        }

                        infoItems.push(parts.join(' • '));
                    }
                });

                // Display carriers and claim on left
                if (carriers.length > 0) {
                    carrierSection.textContent = carriers.join(' | ');
                }

                // Display adjuster info on right
                infoItems.forEach(info => {
                    const span = document.createElement('span');
                    span.textContent = info;
                    span.style.padding = '0.4rem 0.8rem';
                    span.style.backgroundColor = '#ffffff';
                    span.style.border = '2px solid #1e40af';
                    span.style.borderRadius = '6px';
                    span.style.fontSize = '0.9rem';
                    span.style.fontWeight = '600';
                    span.style.color = '#1e293b';
                    span.style.letterSpacing = '0.01em';
                    headerInfo.appendChild(span);
                });
            }
        }
    }

    /**
     * Generate table row
     */
    generateTableRow(fields, data = {}, index = 0) {
        const row = document.createElement('tr');

        fields.forEach(field => {
            const td = document.createElement('td');
            const input = this.generateField(field, data[field.name], `row-${index}`);
            td.appendChild(input);
            row.appendChild(td);
        });

        // Actions column
        const actionsTd = document.createElement('td');
        actionsTd.className = 'text-center';

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-sm btn-outline-danger';
        deleteBtn.textContent = '×';
        deleteBtn.addEventListener('click', () => {
            row.remove();
            this.triggerCalculation();
        });

        actionsTd.appendChild(deleteBtn);
        row.appendChild(actionsTd);

        return row;
    }

    /**
     * Generate section
     */
    generateSection(section, data = {}) {
        const container = document.createElement('div');
        container.className = 'form-section mb-4 card';
        container.setAttribute('data-section', section.id);

        const cardBody = document.createElement('div');
        cardBody.className = 'card-body';

        // Section title
        if (section.title) {
            const title = document.createElement('h5');
            title.className = 'card-title mb-3';
            title.textContent = section.title;
            cardBody.appendChild(title);
        }

        // Generate fields based on section type
        if (section.type === 'table') {
            // Filter conditional fields for table
            const filteredFields = this.filterConditionalFields(section.fields || []);
            const tableSchema = { ...section, fields: filteredFields, type: 'table', sectionId: section.id };
            cardBody.appendChild(this.generateTable(tableSchema, data));
        } else if (section.fields && Array.isArray(section.fields)) {
            const fieldsContainer = document.createElement('div');
            fieldsContainer.className = 'row';

            section.fields.forEach(field => {
                const col = document.createElement('div');
                col.className = field.type === 'textarea' ? 'col-12 mb-3' : 'col-md-6 mb-3';

                const formGroup = document.createElement('div');
                formGroup.className = 'form-group';

                const label = document.createElement('label');
                label.className = 'form-label';
                label.textContent = field.label;
                if (field.required) {
                    label.innerHTML += ' <span class="text-danger">*</span>';
                }
                formGroup.appendChild(label);

                const input = this.generateField(field, data[field.name], section.id);
                formGroup.appendChild(input);

                if (field.help_text) {
                    const help = document.createElement('small');
                    help.className = 'form-text text-muted';
                    help.textContent = field.help_text;
                    formGroup.appendChild(help);
                }

                col.appendChild(formGroup);
                fieldsContainer.appendChild(col);
            });

            cardBody.appendChild(fieldsContainer);
        }

        container.appendChild(cardBody);
        return container;
    }

    /**
     * Generate individual field
     */
    generateField(field, value = '', prefix = '') {
        const fieldName = prefix ? `${prefix}-${field.name}` : field.name;

        let input;

        switch (field.type) {
            case 'text':
            case 'email':
                input = document.createElement('input');
                input.type = field.type;
                input.className = 'form-control';
                input.name = fieldName;
                input.value = value || '';
                input.setAttribute('data-field', field.name);
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.required) input.required = true;

                // Enter key support - blur and save
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        input.blur();
                        this.triggerCalculation();
                    }
                });
                break;

            case 'date':
                input = document.createElement('input');
                input.type = 'date';
                input.className = 'form-control';
                input.name = fieldName;
                input.value = value || '';
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.required) input.required = true;
                if (field.readonly) input.setAttribute('readonly', true);

                // Enter key support - blur and save
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        input.blur();
                        this.triggerCalculation();
                    }
                });
                break;

            case 'currency':
                // Create container for currency input with prefix
                const currencyWrapper = document.createElement('div');
                currencyWrapper.className = 'input-group';

                // Add dollar sign prefix
                const dollarPrefix = document.createElement('span');
                dollarPrefix.className = 'input-group-text';
                dollarPrefix.textContent = '$';
                currencyWrapper.appendChild(dollarPrefix);

                // Create input field
                input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control';
                input.name = fieldName;
                input.min = field.min || '0';
                if (field.required) input.required = true;
                if (field.readonly) input.setAttribute('readonly', true);

                // Format initial value with .00 decimal places (exclude 0 or empty)
                if (value) {
                    const numValue = parseFloat(value);
                    if (numValue !== 0 && !isNaN(numValue)) {
                        input.value = this.formatCurrencyFixed(numValue);
                    }
                }

                // Format on input (add commas)
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    const oldLength = e.target.value.length;
                    const oldValue = e.target.value;

                    // Remove non-numeric characters except decimal point
                    let numericValue = e.target.value.replace(/[^\d.]/g, '');

                    // Ensure only one decimal point
                    const parts = numericValue.split('.');
                    if (parts.length > 2) {
                        numericValue = parts[0] + '.' + parts.slice(1).join('');
                    }

                    // Format with commas
                    e.target.value = this.formatCurrencyInput(numericValue);

                    // Restore cursor position
                    const newLength = e.target.value.length;
                    const lengthDiff = newLength - oldLength;
                    e.target.setSelectionRange(cursorPosition + lengthDiff, cursorPosition + lengthDiff);

                    // Auto-fill date field when value is entered
                    if (field.trigger_date_field && numericValue) {
                        const dateFieldName = prefix ? `${prefix}-${field.trigger_date_field}` : field.trigger_date_field;
                        const dateField = document.querySelector(`input[name="${dateFieldName}"]`);
                        if (dateField && !dateField.value) {
                            const today = new Date().toISOString().split('T')[0];
                            dateField.value = today;
                            dateField.setAttribute('readonly', true);
                        }
                    }
                });

                // Enter key support - blur and save
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        input.blur();
                        this.triggerCalculation();
                    }
                });

                // On blur, force two decimal places and comma group for >= 1000
                input.addEventListener('blur', (e) => {
                    const raw = (e.target.value || '').toString().replace(/[^\d.]/g, '');
                    if (raw === '') {
                        e.target.value = '';
                        return;
                    }
                    const num = parseFloat(raw);
                    if (isNaN(num)) return;
                    e.target.value = this.formatCurrencyFixed(num);
                });

                input.addEventListener('change', () => {
                    this.triggerCalculation();

                    // Update Medical Bills totals if this is in a medical bills table
                    const table = input.closest('.medical-bills-excel');
                    if (table) {
                        this.updateMedicalBillsTotals(table);
                    }
                });

                currencyWrapper.appendChild(input);

                // Return wrapper instead of input for currency fields
                currencyWrapper.setAttribute('data-field', field.name);
                currencyWrapper.setAttribute('data-field-type', field.type);
                return currencyWrapper;

            case 'carrier_select':
                input = document.createElement('select');
                input.className = 'form-select';
                input.name = fieldName;
                input.dataset.carrierType = field.carrier_type || 'auto';
                input.dataset.autoFillFields = JSON.stringify(field.auto_fill_fields || []);
                input.dataset.prefix = prefix;
                if (field.required) input.required = true;

                // Add empty option
                const emptyCarrierOption = document.createElement('option');
                emptyCarrierOption.value = '';
                emptyCarrierOption.textContent = field.placeholder || 'Select carrier...';
                input.appendChild(emptyCarrierOption);

                // Load carriers from API
                this.loadCarriers(input, field.carrier_type, value);

                // Add change event for auto-fill
                input.addEventListener('change', async (e) => {
                    const carrierValue = e.target.value;
                    // Only auto-fill if value is a numeric ID (not a manually entered name)
                    if (carrierValue && !isNaN(carrierValue)) {
                        await this.autoFillCarrierInfo(carrierValue, field.auto_fill_fields || [], prefix);
                    }
                    this.triggerCalculation();
                });
                break;

            case 'select':
                input = document.createElement('select');
                input.className = 'form-select';
                input.name = fieldName;
                if (field.required) input.required = true;

                // Add empty option
                const emptyOption = document.createElement('option');
                emptyOption.value = '';
                emptyOption.textContent = 'Select...';
                input.appendChild(emptyOption);

                // Add options
                const options = Array.isArray(field.options) ? field.options : [];
                options.forEach(opt => {
                    const option = document.createElement('option');
                    if (typeof opt === 'object') {
                        option.value = opt.value;
                        option.textContent = opt.label;
                    } else {
                        option.value = opt;
                        option.textContent = opt;
                    }
                    if (value && option.value == value) {
                        option.selected = true;
                    }
                    input.appendChild(option);
                });

                input.addEventListener('change', () => this.triggerCalculation());
                break;

            case 'textarea':
                input = document.createElement('textarea');
                input.className = 'form-control';
                input.name = fieldName;
                input.value = value || '';
                input.rows = field.rows || 3;
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.required) input.required = true;

                // Auto-resize textarea based on content
                input.style.overflow = 'hidden';
                input.style.resize = 'none';

                const autoResize = () => {
                    input.style.height = 'auto';
                    input.style.height = input.scrollHeight + 'px';
                };

                input.addEventListener('input', autoResize);

                // Set initial height
                setTimeout(autoResize, 0);

                break;

            case 'radio':
                const radioWrapper = document.createElement('div');
                radioWrapper.className = 'd-flex gap-3';
                radioWrapper.setAttribute('data-field', field.name);
                radioWrapper.setAttribute('data-field-type', field.type);

                if (field.options && field.options.length > 0) {
                    field.options.forEach((option) => {
                        const radioDiv = document.createElement('div');
                        radioDiv.className = 'form-check';

                        const radioInput = document.createElement('input');
                        radioInput.type = 'radio';
                        radioInput.className = 'form-check-input';
                        radioInput.name = fieldName;
                        radioInput.value = option.value;
                        radioInput.id = `${fieldName}-${option.value}`;

                        if (value === option.value || (!value && option.value === 'tbd')) {
                            radioInput.checked = true;
                        }

                        const radioLabel = document.createElement('label');
                        radioLabel.className = 'form-check-label';
                        radioLabel.htmlFor = `${fieldName}-${option.value}`;
                        radioLabel.textContent = option.label;

                        radioDiv.appendChild(radioInput);
                        radioDiv.appendChild(radioLabel);
                        radioWrapper.appendChild(radioDiv);

                        radioInput.addEventListener('change', () => this.triggerCalculation());
                    });
                }

                return radioWrapper;

            case 'checkbox':
                const wrapper = document.createElement('div');
                wrapper.className = 'form-check';

                input = document.createElement('input');
                input.type = 'checkbox';
                input.className = 'form-check-input';
                input.name = fieldName;
                input.checked = value || field.default || false;

                const label = document.createElement('label');
                label.className = 'form-check-label';
                label.textContent = field.label || '';

                wrapper.appendChild(input);
                wrapper.appendChild(label);

                input.addEventListener('change', () => this.triggerCalculation());

                return wrapper;

            case 'number':
                input = document.createElement('input');
                input.type = 'number';
                input.className = 'form-control';
                input.name = fieldName;
                input.value = value || field.default || '';
                if (field.min !== undefined) input.min = field.min;
                if (field.max !== undefined) input.max = field.max;
                if (field.step) input.step = field.step;
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.required) input.required = true;
                if (field.readonly) input.setAttribute('readonly', true);

                // Enter key support - blur and save
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        input.blur();
                        this.triggerCalculation();
                    }
                });

                input.addEventListener('change', () => this.triggerCalculation());
                input.addEventListener('input', () => this.triggerCalculation());
                break;

            default:
                input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control';
                input.name = fieldName;
                input.value = value || '';
        }

        input.setAttribute('data-field', field.name);
        input.setAttribute('data-field-type', field.type);

        return input;
    }

    /**
     * Trigger calculation event
     */
    triggerCalculation() {
        document.dispatchEvent(new CustomEvent('calculationNeeded'));
    }

    /**
     * Get form data
     */
    getFormData(container) {
        const data = {};

        // Check if this is an insurance module
        const insuranceModule = container.querySelector('.insurance-module');
        if (insuranceModule && insuranceModule.insurancesData) {
            data.insurance = insuranceModule.insurancesData;
            return data;
        }

        // Check if this is a negotiation module
        const negotiationModule = container.querySelector('.negotiation-module');
        if (negotiationModule && negotiationModule._negotiations) {
            data.negotiations = negotiationModule._negotiations;
            return data;
        }

        // Get section data
        container.querySelectorAll('[data-section]').forEach(section => {
            const sectionId = section.getAttribute('data-section');
            const sectionData = this.getSectionData(section);

            // Check if section has a table
            const hasTable = section.querySelector('[data-table-body]');

            if (hasTable) {
                // For section-based tables, use section ID as key
                data[sectionId] = sectionData;
            } else {
                // For non-table sections, flatten the data to top level
                Object.assign(data, sectionData);
            }
        });

        // Get card-based data (insurance, negotiation)
        container.querySelectorAll('[data-cards-body]').forEach(cardsContainer => {
            const cardsData = [];
            // Only select direct children that are actual cards (not nested col-md-6)
            cardsContainer.querySelectorAll(':scope > .insurance-summary-card, :scope > .negotiation-card, :scope > .col-md-6 > .card').forEach(card => {
                const cardData = {};
                card.querySelectorAll('[data-field]').forEach(field => {
                    const fieldName = field.getAttribute('data-field');
                    const fieldType = field.getAttribute('data-field-type');

                    if (fieldType === 'checkbox') {
                        cardData[fieldName] = field.checked;
                    } else if (fieldType === 'currency') {
                        let inputElement = field;
                        if (field.classList.contains('input-group')) {
                            inputElement = field.querySelector('input');
                        }
                        const cleanValue = inputElement.value.replace(/,/g, '');
                        cardData[fieldName] = parseFloat(cleanValue) || 0;
                    } else if (fieldType === 'carrier_select') {
                        // For carrier_select, hidden input already has the value (ID or name)
                        console.log('[form-generator] Collecting carrier_select field:', fieldName, 'value:', field.value);
                        cardData[fieldName] = field.value;
                    } else {
                        cardData[fieldName] = field.value;
                    }
                });
                console.log('[form-generator] Card data collected:', cardData);
                if (Object.keys(cardData).length > 0) {
                    cardsData.push(cardData);
                }
            });

            // Determine card type
            if (cardsData.length > 0) {
                if (cardsData[0].insurance_type !== undefined) {
                    data.insurance = cardsData;
                } else if (cardsData[0].offer_type !== undefined) {
                    data.offers = cardsData;
                }
            }
        });

        // Get table data
        container.querySelectorAll('[data-table-body]').forEach(tbody => {
            const tableData = [];
            tbody.querySelectorAll('tr').forEach(row => {
                const rowData = {};
                row.querySelectorAll('[data-field]').forEach(field => {
                    const fieldName = field.getAttribute('data-field');
                    const fieldType = field.getAttribute('data-field-type');

                    if (fieldType === 'checkbox') {
                        rowData[fieldName] = field.checked;
                    } else if (fieldType === 'currency') {
                        // For currency wrapper, find the input inside
                        let inputElement = field;
                        if (field.classList.contains('input-group')) {
                            inputElement = field.querySelector('input');
                        }
                        // Remove commas and parse as float
                        const cleanValue = inputElement.value.replace(/,/g, '');
                        rowData[fieldName] = parseFloat(cleanValue) || 0;
                    } else {
                        rowData[fieldName] = field.value;
                    }
                });
                if (Object.keys(rowData).length > 0) {
                    // Skip rows that are effectively empty (all fields blank or zero)
                    const hasMeaningfulValue = Object.values(rowData).some(val => {
                        if (typeof val === 'number') return val > 0;
                        if (typeof val === 'string') return val.trim() !== '';
                        return !!val;
                    });
                    if (hasMeaningfulValue) {
                        tableData.push(rowData);
                    }
                }
            });

            // Determine what type of table this is
            if (tableData.length > 0) {
                // Check if this is a section-based table
                const sectionId = tbody.getAttribute('data-section-id');
                if (sectionId) {
                    // For section-based tables, use the section ID as the key
                    data[sectionId] = tableData;
                } else if (tableData[0].insurance_type !== undefined) {
                    data.insurance = tableData;
                } else if (tableData[0].provider_name) {
                    data.providers = tableData;
                } else if (tableData[0].expense_type) {
                    data.expenses = tableData;
                } else if (tableData[0].offer_type) {
                    data.offers = tableData;
                }
            }
        });

        return data;
    }

    /**
     * Get section data
     */
    getSectionData(section) {
        const data = {};

        section.querySelectorAll('[data-field]').forEach(field => {
            const fieldName = field.getAttribute('data-field');
            const fieldType = field.getAttribute('data-field-type');

            if (fieldType === 'checkbox') {
                data[fieldName] = field.checked;
            } else if (fieldType === 'currency') {
                // For currency wrapper, find the input inside
                let inputElement = field;
                if (field.classList.contains('input-group') || field.classList.contains('currency-wrapper')) {
                    inputElement = field.querySelector('input');
                }
                // Remove commas and parse as float
                if (inputElement && inputElement.value !== undefined) {
                    const cleanValue = inputElement.value.replace(/,/g, '');
                    data[fieldName] = parseFloat(cleanValue) || 0;
                } else {
                    data[fieldName] = 0;
                }
            } else if (fieldType === 'number') {
                // Parse number fields as integers
                data[fieldName] = parseInt(field.value) || 0;
            } else {
                data[fieldName] = field.value;
            }
        });

        return data;
    }

    /**
     * Format currency input with commas
     */
    formatCurrencyInput(value) {
        if (!value) return '';

        // Convert to string and remove any non-numeric characters except decimal
        let strValue = value.toString().replace(/[^\d.]/g, '');

        // Split into integer and decimal parts
        const parts = strValue.split('.');
        let integerPart = parts[0];
        const decimalPart = parts[1];

        // Add commas to integer part
        integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        // Combine with decimal part if exists
        return decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;
    }

    /**
     * Format number to currency string with commas and two decimals
     */
    formatCurrencyFixed(value) {
        const num = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^\d.]/g, '')) || 0;
        const fixed = num.toFixed(2);
        const parts = fixed.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `${parts[0]}.${parts[1]}`;
    }

    /**
     * Create a field group with title and fields
     */
    createFieldGroup(groupTitle, fieldConfigs, prefix = '') {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'field-group-section mb-4';

        // Group title
        const titleDiv = document.createElement('div');
        titleDiv.className = 'field-group-title';
        titleDiv.style.fontWeight = '600';
        titleDiv.style.fontSize = '0.9rem';
        titleDiv.style.color = '#3b82f6';
        titleDiv.style.marginBottom = '1rem';
        titleDiv.style.paddingBottom = '0.5rem';
        titleDiv.style.borderBottom = '2px solid #e5e7eb';
        titleDiv.textContent = groupTitle;
        groupDiv.appendChild(titleDiv);

        // Fields container
        const fieldsContainer = document.createElement('div');
        fieldsContainer.style.display = 'flex';
        fieldsContainer.style.flexDirection = 'column';
        fieldsContainer.style.gap = '1rem';

        fieldConfigs.forEach(config => {
            if (!config.field) return;

            const field = config.field;
            const data = config.data;
            const index = config.index;
            const titleDiv = config.titleDiv;
            const amountDiv = config.amountDiv;

            const formGroup = document.createElement('div');
            formGroup.className = 'mb-0';

            const label = document.createElement('label');
            label.className = 'form-label';
            label.style.fontWeight = '500';
            label.style.fontSize = '0.85rem';
            label.style.color = '#6b7280';
            label.textContent = field.label;
            if (field.required) {
                const requiredSpan = document.createElement('span');
                requiredSpan.className = 'text-danger ms-1';
                requiredSpan.textContent = '*';
                label.appendChild(requiredSpan);
            }

            formGroup.appendChild(label);

            // Generate input based on field type
            let input;
            if (field.type === 'carrier_select') {
                // Use simple text input for carrier
                input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control';
                input.name = `${prefix}-${index}-${field.name}`;
                input.value = data[field.name] || '';
                input.placeholder = field.placeholder || '';
                if (field.required) input.required = true;
                input.setAttribute('data-field', field.name);
                input.setAttribute('data-field-type', 'text');

                // Update header when carrier name changes
                if (titleDiv) {
                    input.addEventListener('input', (e) => {
                        titleDiv.textContent = e.target.value || 'New Entry';
                    });
                }

                // Update summary card when important fields change
                const summaryFields = ['carrier_name', 'claim_number', 'policy_limit', 'carrier_phone',
                                      'health_insurance_name', 'member_id', 'health_phone_number', 'health_email'];
                if (summaryFields.includes(field.name)) {
                    input.addEventListener('input', () => {
                        const itemDiv = input.closest('[data-insurance-item]');
                        const itemIndex = itemDiv?.dataset.insuranceItem;
                        if (itemIndex !== undefined) {
                            this.updateSummaryCard(itemIndex);
                        }
                    });
                }
            } else {
                input = this.generateField(field, data[field.name], `${prefix}-${index}`);

                // Update header when health_insurance_name changes
                if (field.name === 'health_insurance_name' && titleDiv) {
                    input.addEventListener('input', (e) => {
                        titleDiv.textContent = e.target.value || 'New Entry';
                    });
                }

                // Update amount in header when amount changes
                if (field.name === 'amount' && amountDiv) {
                    input.addEventListener('input', (e) => {
                        const value = parseFloat(e.target.value.replace(/,/g, '')) || 0;
                        amountDiv.textContent = value ? `$${value.toLocaleString()}` : '';
                    });
                }

                // Update summary card when important fields change
                const summaryFields = ['carrier_name', 'claim_number', 'policy_limit', 'carrier_phone',
                                      'health_insurance_name', 'member_id', 'health_phone_number', 'health_email'];
                if (summaryFields.includes(field.name)) {
                    // For currency fields and text fields, find the actual input element
                    let actualInput = input;
                    if (input.tagName !== 'INPUT' && input.tagName !== 'SELECT' && input.tagName !== 'TEXTAREA') {
                        actualInput = input.querySelector('input') || input.querySelector('select') || input.querySelector('textarea');
                    }

                    if (actualInput && actualInput.addEventListener) {
                        actualInput.addEventListener('input', () => {
                            const itemDiv = actualInput.closest('[data-insurance-item]');
                            const itemIndex = itemDiv?.dataset.insuranceItem;
                            if (itemIndex !== undefined) {
                                console.log('Updating summary card for index:', itemIndex, 'field:', field.name, 'value:', actualInput.value);
                                this.updateSummaryCard(itemIndex);
                            }
                        });
                    }
                }
            }

            formGroup.appendChild(input);
            fieldsContainer.appendChild(formGroup);
        });

        groupDiv.appendChild(fieldsContainer);
        return groupDiv;
    }

    /**
     * Create Medicare Recipient section with conditional fields
     */
    createMedicareRecipientSection(fields, data, index, prefix) {
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'field-group-section mb-4';

        // Medicare Recipient label and radio buttons
        const medicareField = fields.find(f => f.name === 'medicare_recipient');
        if (!medicareField) return sectionDiv;

        const label = document.createElement('label');
        label.className = 'form-label';
        label.style.fontWeight = '500';
        label.style.fontSize = '0.85rem';
        label.style.color = '#6b7280';
        label.style.marginBottom = '0.5rem';
        label.style.display = 'block';
        label.textContent = medicareField.label;
        sectionDiv.appendChild(label);

        // Container for radio buttons and conditional fields
        const contentContainer = document.createElement('div');
        contentContainer.style.display = 'flex';
        contentContainer.style.alignItems = 'flex-start';
        contentContainer.style.gap = '1rem';
        contentContainer.style.flexWrap = 'wrap';

        // Radio buttons container
        const radioContainer = document.createElement('div');
        radioContainer.className = 'd-flex gap-3';
        radioContainer.setAttribute('data-field', medicareField.name);
        radioContainer.setAttribute('data-field-type', 'radio');

        const fieldName = `${prefix}-${index}-${medicareField.name}`;

        if (medicareField.options && medicareField.options.length > 0) {
            medicareField.options.forEach((option) => {
                const radioDiv = document.createElement('div');
                radioDiv.className = 'form-check';

                const radioInput = document.createElement('input');
                radioInput.type = 'radio';
                radioInput.className = 'form-check-input';
                radioInput.name = fieldName;
                radioInput.value = option.value;
                radioInput.id = `${fieldName}-${option.value}`;

                if (data.medicare_recipient === option.value || (!data.medicare_recipient && option.value === 'no')) {
                    radioInput.checked = true;
                }

                const radioLabel = document.createElement('label');
                radioLabel.className = 'form-check-label';
                radioLabel.htmlFor = `${fieldName}-${option.value}`;
                radioLabel.textContent = option.label;

                radioDiv.appendChild(radioInput);
                radioDiv.appendChild(radioLabel);
                radioContainer.appendChild(radioDiv);

                // Add change event listener to toggle conditional fields
                radioInput.addEventListener('change', () => {
                    const conditionalFields = sectionDiv.querySelector('.conditional-fields');
                    if (radioInput.value === 'yes') {
                        conditionalFields.style.display = 'flex';
                    } else {
                        conditionalFields.style.display = 'none';
                    }
                    this.triggerCalculation();
                });
            });
        }

        contentContainer.appendChild(radioContainer);

        // Conditional fields container (ID Number and Claim #)
        const conditionalContainer = document.createElement('div');
        conditionalContainer.className = 'conditional-fields';
        conditionalContainer.style.display = (data.medicare_recipient === 'yes') ? 'flex' : 'none';
        conditionalContainer.style.gap = '1rem';
        conditionalContainer.style.alignItems = 'center';

        // ID Number field
        const idNumberField = fields.find(f => f.name === 'medicare_id_number');
        if (idNumberField) {
            const idInput = document.createElement('input');
            idInput.type = 'text';
            idInput.className = 'form-control';
            idInput.name = `${prefix}-${index}-${idNumberField.name}`;
            idInput.value = data[idNumberField.name] || '';
            idInput.placeholder = idNumberField.placeholder || '';
            idInput.style.width = '200px';
            idInput.setAttribute('data-field', idNumberField.name);
            idInput.setAttribute('data-field-type', 'text');
            conditionalContainer.appendChild(idInput);
        }

        // Claim # field
        const claimField = fields.find(f => f.name === 'medicare_claim_number');
        if (claimField) {
            const claimInput = document.createElement('input');
            claimInput.type = 'text';
            claimInput.className = 'form-control';
            claimInput.name = `${prefix}-${index}-${claimField.name}`;
            claimInput.value = data[claimField.name] || '';
            claimInput.placeholder = claimField.placeholder || '';
            claimInput.style.width = '200px';
            claimInput.setAttribute('data-field', claimField.name);
            claimInput.setAttribute('data-field-type', 'text');
            conditionalContainer.appendChild(claimInput);
        }

        contentContainer.appendChild(conditionalContainer);
        sectionDiv.appendChild(contentContainer);

        return sectionDiv;
    }

    /**
     * Load carriers from API into select element
     */
    async loadCarriers(selectElement, carrierType = 'auto', selectedValue = '') {
        try {
            const data = await this.dataManager.apiCall('carriers', `list&type=${carrierType}`, 'GET');

            if (data && data.success && Array.isArray(data.data)) {
                data.data.forEach(carrier => {
                    const option = document.createElement('option');
                    option.value = carrier.id;
                    option.textContent = carrier.carrier_name;
                    option.dataset.carrier = JSON.stringify(carrier);

                    // Match by ID or by name (for backward compatibility)
                    if (selectedValue) {
                        if (carrier.id == selectedValue || carrier.carrier_name === selectedValue) {
                            option.selected = true;
                        }
                    }

                    selectElement.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading carriers:', error);
        }
    }

    /**
     * Auto-fill carrier information into form fields
     */
    async autoFillCarrierInfo(carrierId, autoFillFields, prefix = '') {
        try {
            console.log('[autoFillCarrierInfo] Starting with carrierId:', carrierId, 'autoFillFields:', autoFillFields, 'prefix:', prefix);
            const data = await this.dataManager.apiCall('carriers', `get&id=${carrierId}`, 'GET');
            console.log('[autoFillCarrierInfo] API response:', data);

            if (data && data.success && data.data) {
                const carrier = data.data;

                // Map carrier data to form fields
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

                console.log('[autoFillCarrierInfo] Field map:', fieldMap);

                // Fill in the fields specified in autoFillFields
                autoFillFields.forEach(fieldName => {
                    if (fieldMap[fieldName] !== undefined) {
                        const inputName = prefix ? `${prefix}-${fieldName}` : fieldName;
                        const input = document.querySelector(`[name="${inputName}"]`);

                        console.log(`[autoFillCarrierInfo] Looking for field "${fieldName}" as "${inputName}":`, input ? 'FOUND' : 'NOT FOUND');

                        if (input) {
                            input.value = fieldMap[fieldName] || '';
                            console.log(`[autoFillCarrierInfo] Set ${inputName} to:`, input.value);

                            // Trigger change event
                            const event = new Event('change', { bubbles: true });
                            input.dispatchEvent(event);
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error auto-filling carrier info:', error);
        }
    }

    /**
     * Toggle column visibility in Medical Bills table
     */
    toggleColumn(table, columnName, show) {
        // Toggle header cell
        const headerCells = table.querySelectorAll('thead th');
        headerCells.forEach(th => {
            if (th.dataset.column === columnName) {
                if (show) {
                    th.classList.remove('hidden-column');
                } else {
                    th.classList.add('hidden-column');
                }
            }
        });

        // Toggle body cells
        const bodyCells = table.querySelectorAll('tbody td');
        bodyCells.forEach(td => {
            if (td.dataset.column === columnName) {
                if (show) {
                    td.classList.remove('hidden-column');
                } else {
                    td.classList.add('hidden-column');
                }
            }
        });

        // Toggle footer cells
        const footerCells = table.querySelectorAll('tfoot td');
        footerCells.forEach(td => {
            if (td.dataset.column === columnName) {
                if (show) {
                    td.classList.remove('hidden-column');
                } else {
                    td.classList.add('hidden-column');
                }
            }
        });
    }

    /**
     * Update Medical Bills table totals
     */
    updateMedicalBillsTotals(table) {
        const tbody = table.querySelector('tbody');
        const tfoot = table.querySelector('tfoot');

        if (!tbody || !tfoot) return;

        // Get all total cells
        const totalCells = tfoot.querySelectorAll('[data-total-column]');

        totalCells.forEach(totalCell => {
            const columnName = totalCell.dataset.totalColumn;
            let sum = 0;

            // Sum all values in this column
            const bodyCells = tbody.querySelectorAll(`td[data-column="${columnName}"]`);
            bodyCells.forEach(cell => {
                const input = cell.querySelector('input');
                if (input && input.value) {
                    // Remove commas and dollar signs, then parse
                    const value = parseFloat(input.value.replace(/[,$]/g, '')) || 0;
                    sum += value;
                }
            });

            // Format and display total
            totalCell.textContent = '$' + sum.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        });
    }

    /**
     * Save carrier information to database
     */
    async saveCarrierInfo(insurance) {
        // Extract carrier information
        const carrierData = {
            name: insurance.carrier_name,
            phone: insurance.carrier_phone,
            extension: insurance.carrier_extension,
            fax: insurance.carrier_fax,
            email: insurance.carrier_email,
            address: insurance.carrier_address,
            type: 'auto'  // carrier type
        };

        // Validate required fields
        if (!carrierData.name) {
            alert('Please enter a carrier name');
            return;
        }

        try {
            // Check if carrier exists
            const checkResponse = await fetch(`api/carriers.php?action=check&name=${encodeURIComponent(carrierData.name)}&type=auto`);
            const checkResult = await checkResponse.json();

            if (checkResult.exists) {
                // Carrier already exists, update it
                await this.performCarrierSave(carrierData, true);
            } else {
                // Show confirmation modal for new carrier
                this.showSaveCarrierModal(carrierData);
            }
        } catch (error) {
            console.error('Error checking carrier:', error);
            alert('Error checking carrier information');
        }
    }

    /**
     * Show confirmation modal for saving new carrier
     */
    showSaveCarrierModal(carrierData) {
        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        // Create modal dialog
        const modal = document.createElement('div');
        modal.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 8px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        `;

        // Modal title
        const title = document.createElement('h3');
        title.textContent = 'Save Carrier Information';
        title.style.cssText = `
            margin: 0 0 1rem 0;
            font-size: 1.25rem;
            font-weight: 600;
            color: #1e293b;
        `;

        // Modal message
        const message = document.createElement('p');
        message.textContent = 'This carrier information is not saved yet. Would you like to save it?';
        message.style.cssText = `
            margin: 0 0 1.5rem 0;
            color: #64748b;
            line-height: 1.5;
        `;

        // Button container
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            gap: 1rem;
            justify-content: flex-end;
        `;

        // Cancel button
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'CANCEL';
        cancelBtn.style.cssText = `
            padding: 0.75rem 1.5rem;
            background: #e5e7eb;
            color: #374151;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.875rem;
        `;
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });

        // Save button
        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'SAVE';
        saveBtn.style.cssText = `
            padding: 0.75rem 1.5rem;
            background: #3b82f6;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.875rem;
        `;
        saveBtn.addEventListener('click', async () => {
            document.body.removeChild(overlay);
            await this.performCarrierSave(carrierData, false);
        });

        // Assemble modal
        buttonContainer.appendChild(cancelBtn);
        buttonContainer.appendChild(saveBtn);
        modal.appendChild(title);
        modal.appendChild(message);
        modal.appendChild(buttonContainer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                document.body.removeChild(overlay);
            }
        });
    }

    /**
     * Perform carrier save operation
     */
    async performCarrierSave(carrierData, isUpdate) {
        try {
            const response = await fetch('api/carriers.php?action=save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(carrierData)
            });

            const result = await response.json();

            if (result.success) {
                alert(isUpdate ? 'Carrier information updated successfully' : 'Carrier information saved successfully');
            } else {
                alert('Error saving carrier information: ' + (result.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error saving carrier:', error);
            alert('Error saving carrier information');
        }
    }
}

// Export for use in other scripts
window.FormGenerator = FormGenerator;
