/**
 * Medical Records Request Tracker
 * Kanban board for tracking medical record requests
 */

class MedicalRecordsManager {
    constructor(caseId) {
        this.caseId = caseId;
        this.requests = [];
        this.stats = {
            total: 0,
            requested: 0,
            pending: 0,
            followup: 0,
            received: 0
        };
        this.draggedCard = null;
    }

    async init() {
        console.log('[MedicalRecords] Initializing...');
        await this.loadRequests();
        await this.loadStats();
        this.render();
        this.renderSidebar();
        this.setupDragAndDrop();
        console.log('[MedicalRecords] Initialized with', this.requests.length, 'requests');
    }

    async loadRequests() {
        try {
            const response = await fetch(`../api/medical-records.php?action=list&case_id=${this.caseId}`);
            const result = await response.json();
            if (result && result.success) {
                this.requests = Array.isArray(result.data) ? result.data : [];
            } else {
                this.requests = [];
            }
        } catch (error) {
            console.error('[MedicalRecords] Error loading requests:', error);
            this.requests = [];
        }
    }

    async loadStats() {
        try {
            const response = await fetch(`../api/medical-records.php?action=stats&case_id=${this.caseId}`);
            const result = await response.json();
            if (result && result.success && result.data) {
                this.stats = result.data;
            }
        } catch (error) {
            console.error('[MedicalRecords] Error loading stats:', error);
        }
    }

    render() {
        const container = document.getElementById('medical-records-container');
        if (!container) {
            console.error('[MedicalRecords] Container not found!');
            return;
        }

        let html = `
            <div class="medical-records-page">
                <!-- Page Header -->
                <div class="page-header">
                    <h1 class="page-title">Medical Records Request Tracker</h1>
                    <p class="page-subtitle">Track and manage all medical record requests with drag-and-drop workflow</p>
                </div>

                <!-- Statistics -->
                ${this.renderStats()}

                <!-- Toolbar -->
                <div class="toolbar">
                    <div class="search-box" style="flex: 1; max-width: 400px;">
                        <input type="text" class="form-control" id="searchInput" placeholder="Search providers...">
                    </div>
                    <button class="btn btn-primary" id="addNewRequestBtn">
                        + Add New Request
                    </button>
                </div>

                <!-- Kanban Board -->
                ${this.renderKanbanBoard()}
            </div>
        `;

        container.innerHTML = html;
        this.attachEventListeners();
        this.renderSidebar();
    }

    renderStats() {
        return `
            <div class="stats-bar">
                <div class="stat-card total">
                    <div class="stat-number">${this.stats.total || 0}</div>
                    <div class="stat-label">Total Requests</div>
                </div>
                <div class="stat-card requested">
                    <div class="stat-number">${this.stats.requested || 0}</div>
                    <div class="stat-label">Requested</div>
                </div>
                <div class="stat-card pending">
                    <div class="stat-number">${this.stats.pending || 0}</div>
                    <div class="stat-label">Paid/Pending</div>
                </div>
                <div class="stat-card followup">
                    <div class="stat-number">${this.stats.followup || 0}</div>
                    <div class="stat-label">Need Follow-up</div>
                </div>
                <div class="stat-card received">
                    <div class="stat-number">${this.stats.received || 0}</div>
                    <div class="stat-label">Received</div>
                </div>
            </div>
        `;
    }

    renderKanbanBoard() {
        return `
            <div class="kanban-board">
                ${this.renderColumn('requested', 'Requested')}
                ${this.renderColumn('pending', 'Paid/Pending')}
                ${this.renderColumn('followup', 'Need Follow-up')}
                ${this.renderColumn('received', 'Received')}
            </div>
        `;
    }

    renderColumn(status, title) {
        const requests = this.requests.filter(r => r.status === status);
        const count = requests.length;

        let cardsHtml = '';
        if (requests.length === 0) {
            cardsHtml = '<div class="empty-column">No requests in this stage</div>';
        } else {
            cardsHtml = requests.map(req => this.renderCard(req)).join('');
        }

        return `
            <div class="kanban-column ${status}" data-status="${status}">
                <div class="column-header">
                    <h3 class="column-title">${title}</h3>
                    <span class="column-count">${count}</span>
                </div>
                <div class="kanban-cards-container">
                    ${cardsHtml}
                </div>
                <button class="add-request-btn" data-status="${status}">
                    + Add Request
                </button>
            </div>
        `;
    }

    renderCard(request) {
        const daysWaiting = this.calculateDaysWaiting(request);
        const hasPhone = request.phone && request.phone.trim() !== '';
        const hasEmail = request.email && request.email.trim() !== '';
        const hasFax = request.fax && request.fax.trim() !== '';

        let actionsHtml = '';
        if (request.status === 'requested') {
            actionsHtml = `
                <div class="card-actions">
                    <button class="card-action-btn btn-followup" data-id="${request.id}" data-action="followup">Follow-up</button>
                    <button class="card-action-btn btn-edit" data-id="${request.id}" data-action="edit">Edit</button>
                </div>
            `;
        } else if (request.status === 'pending' || request.status === 'followup') {
            actionsHtml = `
                <div class="card-actions">
                    <button class="card-action-btn btn-followup" data-id="${request.id}" data-action="followup">Follow-up</button>
                    <button class="card-action-btn btn-received" data-id="${request.id}" data-action="received">Mark Received</button>
                </div>
            `;
        } else if (request.status === 'received') {
            actionsHtml = `
                <div class="card-actions">
                    <button class="card-action-btn btn-view-records" data-id="${request.id}" data-action="view">View Records</button>
                </div>
            `;
        }

        const hasReminder = request.reminder_date && request.reminder_date.trim() !== '';
        const isReminderDue = hasReminder && new Date(request.reminder_date) <= new Date();

        return `
            <div class="kanban-card" draggable="true" data-request-id="${request.id}">
                <div class="card-header-row">
                    <div class="card-provider-name">
                        ${this.escapeHtml(request.provider_name)}
                        ${hasReminder ? `<span class="reminder-icon ${isReminderDue ? 'due' : ''}" title="Reminder: ${this.formatDate(request.reminder_date)}">🔔</span>` : ''}
                    </div>
                    <div class="card-menu-btn" data-id="${request.id}">⋮</div>
                </div>
                <div class="card-date">
                    📅 ${this.formatDate(request.date_requested)}
                    ${hasReminder ? `<br><small style="color: ${isReminderDue ? '#dc2626' : '#64748b'};">🔔 Remind: ${this.formatDate(request.reminder_date)}</small>` : ''}
                </div>
                <div class="card-info">
                    <div class="info-row">
                        <span class="info-label">Paid:</span>
                        <span class="info-value">${request.date_paid ? this.formatDate(request.date_paid) : 'Not yet'}</span>
                    </div>
                    ${request.status === 'received' ? `
                        <div class="info-row">
                            <span class="info-label">Received:</span>
                            <span class="info-value">${this.formatDate(request.date_received)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Total days:</span>
                            <span class="info-value">${daysWaiting} days</span>
                        </div>
                    ` : `
                        <div class="info-row">
                            <span class="info-label">Days waiting:</span>
                            <span class="info-value">${daysWaiting} days</span>
                        </div>
                    `}
                </div>
                ${(hasPhone || hasEmail || hasFax) ? `
                    <div class="card-contacts">
                        ${hasPhone ? `<button class="contact-btn" data-type="phone" data-value="${this.escapeHtml(request.phone)}">📞 Call</button>` : ''}
                        ${hasEmail ? `<button class="contact-btn" data-type="email" data-value="${this.escapeHtml(request.email)}">✉️ Email</button>` : ''}
                        ${hasFax ? `<button class="contact-btn" data-type="fax" data-value="${this.escapeHtml(request.fax)}">📠 Fax</button>` : ''}
                    </div>
                ` : ''}
                ${actionsHtml}
            </div>
        `;
    }

    calculateDaysWaiting(request) {
        const endDate = request.date_received ? new Date(request.date_received) : new Date();
        const startDate = new Date(request.date_requested);
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    attachEventListeners() {
        // Add new request button (top button)
        document.getElementById('addNewRequestBtn')?.addEventListener('click', () => {
            this.showAddModal();
        });

        // Add request buttons in columns
        document.querySelectorAll('.add-request-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const status = btn.dataset.status;
                this.showAddModal(status);
            });
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.filterCards(e.target.value);
        });

        // Card menu buttons (3-dot)
        document.querySelectorAll('.card-menu-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                this.showCardMenu(e, id);
            });
        });

        // Card action buttons
        document.querySelectorAll('.card-action-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(btn.dataset.id);
                const action = btn.dataset.action;

                if (action === 'edit') {
                    await this.showEditModal(id);
                } else if (action === 'followup') {
                    await this.showFollowupModal(id);
                } else if (action === 'received') {
                    await this.markAsReceived(id);
                } else if (action === 'view') {
                    await this.showEditModal(id);
                }
            });
        });

        // Contact buttons
        document.querySelectorAll('.contact-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = btn.dataset.type;
                const value = btn.dataset.value;
                this.handleContact(type, value);
            });
        });
    }

    setupDragAndDrop() {
        const cards = document.querySelectorAll('.kanban-card');
        const columns = document.querySelectorAll('.kanban-column');

        cards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                this.draggedCard = card;
                card.classList.add('dragging');
            });

            card.addEventListener('dragend', (e) => {
                card.classList.remove('dragging');
                this.draggedCard = null;
            });
        });

        columns.forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
            });

            column.addEventListener('drop', async (e) => {
                e.preventDefault();
                if (this.draggedCard) {
                    const newStatus = column.dataset.status;
                    const requestId = parseInt(this.draggedCard.dataset.requestId);
                    await this.updateStatus(requestId, newStatus);
                }
            });
        });
    }

    async updateStatus(requestId, newStatus) {
        try {
            const response = await fetch('../api/medical-records.php?action=updateStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: requestId, status: newStatus })
            });

            const result = await response.json();
            if (result.success) {
                await this.loadRequests();
                await this.loadStats();
                this.render();
                this.setupDragAndDrop();
            } else {
                alert('Failed to update status: ' + (result.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    }

    async markAsFollowup(id) {
        await this.updateStatus(id, 'followup');
    }

    async markAsReceived(id) {
        // Automatically set date_received to today
        const today = new Date().toISOString().split('T')[0];
        await this.updateRequest(id, {
            status: 'received',
            date_received: today
        });
    }

    async updateRequest(id, updates) {
        try {
            const request = this.requests.find(r => r.id === id);
            if (!request) return;

            const updatedData = { ...request, ...updates, id };

            const response = await fetch('../api/medical-records.php?action=update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });

            const result = await response.json();
            if (result.success) {
                await this.loadRequests();
                await this.loadStats();
                this.render();
                this.setupDragAndDrop();
            } else {
                alert('Failed to update: ' + (result.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error updating request:', error);
            alert('Failed to update request');
        }
    }

    async deleteRequest(id) {
        if (!confirm('Are you sure you want to delete this request?')) {
            return;
        }

        try {
            const response = await fetch('../api/medical-records.php?action=delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });

            const result = await response.json();
            if (result.success) {
                await this.loadRequests();
                await this.loadStats();
                this.render();
                this.setupDragAndDrop();
            } else {
                alert('Failed to delete: ' + (result.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error deleting request:', error);
            alert('Failed to delete request');
        }
    }

    handleContact(type, value) {
        if (type === 'phone') {
            window.location.href = 'tel:' + value;
        } else if (type === 'email') {
            window.location.href = 'mailto:' + value + '?subject=Medical Records Request';
        } else if (type === 'fax') {
            alert('Fax: ' + value);
        }
    }

    filterCards(searchTerm) {
        const term = searchTerm.toLowerCase();
        document.querySelectorAll('.kanban-card').forEach(card => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(term) ? 'block' : 'none';
        });
    }

    showCardMenu(event, requestId) {
        // Remove any existing menus
        document.querySelectorAll('.card-dropdown-menu').forEach(m => m.remove());

        const menu = document.createElement('div');
        menu.className = 'card-dropdown-menu';
        menu.innerHTML = `
            <button class="menu-item" data-action="reminder" data-id="${requestId}">🔔 Set Reminder</button>
            <button class="menu-item" data-action="edit" data-id="${requestId}">✏️ Edit</button>
            <button class="menu-item" data-action="delete" data-id="${requestId}">🗑️ Delete</button>
        `;

        // Position menu near the button
        const button = event.target;
        const rect = button.getBoundingClientRect();
        menu.style.position = 'absolute';
        menu.style.top = `${rect.bottom + window.scrollY}px`;
        menu.style.left = `${rect.left + window.scrollX - 100}px`;
        menu.style.zIndex = '1000';

        document.body.appendChild(menu);

        // Handle menu item clicks
        menu.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                const action = item.dataset.action;
                const id = parseInt(item.dataset.id);

                if (action === 'reminder') {
                    await this.showReminderModal(id);
                } else if (action === 'edit') {
                    await this.showEditModal(id);
                } else if (action === 'delete') {
                    await this.deleteRequest(id);
                }

                menu.remove();
            });
        });

        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            });
        }, 100);
    }

    showReminderModal(id) {
        const request = this.requests.find(r => r.id === id);
        if (!request) return;

        const hasReminder = request.reminder_date && request.reminder_date.trim() !== '';

        const modalHtml = `
            <div class="modal fade" id="reminderModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">🔔 Set Reminder</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p><strong>Provider:</strong> ${this.escapeHtml(request.provider_name)}</p>
                            <p><small class="text-muted">Set a reminder date to follow up on this medical records request.</small></p>
                            <div class="mb-3">
                                <label class="form-label">Reminder Date</label>
                                <input type="date" class="form-control" id="reminder_date" value="${request.reminder_date || ''}">
                            </div>
                            ${hasReminder ? `
                                <div class="alert alert-info">
                                    <small>Current reminder: ${this.formatDate(request.reminder_date)}</small>
                                </div>
                            ` : ''}
                        </div>
                        <div class="modal-footer">
                            ${hasReminder ? `
                                <button type="button" class="btn btn-danger" id="clearReminderBtn">Clear Reminder</button>
                            ` : ''}
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="saveReminderBtn">Save Reminder</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal
        document.getElementById('reminderModal')?.remove();

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('reminderModal'));
        modal.show();

        // Set default date to 7 days from now if no reminder exists
        if (!hasReminder) {
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            document.getElementById('reminder_date').valueAsDate = nextWeek;
        }

        // Handle save button
        document.getElementById('saveReminderBtn').addEventListener('click', async () => {
            const reminderDate = document.getElementById('reminder_date').value;

            if (!reminderDate) {
                alert('Please select a reminder date');
                return;
            }

            await this.updateRequest(id, {
                reminder_date: reminderDate
            });

            modal.hide();
        });

        // Handle clear button
        if (hasReminder) {
            document.getElementById('clearReminderBtn').addEventListener('click', async () => {
                await this.updateRequest(id, {
                    reminder_date: null
                });

                modal.hide();
            });
        }

        // Clean up
        document.getElementById('reminderModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    showFollowupModal(id) {
        const request = this.requests.find(r => r.id === id);
        if (!request) return;

        const modalHtml = `
            <div class="modal fade" id="followupModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Schedule Follow-up</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p><strong>Provider:</strong> ${this.escapeHtml(request.provider_name)}</p>
                            <div class="mb-3">
                                <label class="form-label">Follow-up Date</label>
                                <input type="date" class="form-control" id="followup_date" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Notes</label>
                                <textarea class="form-control" id="followup_notes" rows="3"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="scheduleFollowupBtn">Schedule</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal
        document.getElementById('followupModal')?.remove();

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('followupModal'));
        modal.show();

        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('followup_date').valueAsDate = tomorrow;

        // Handle schedule button
        document.getElementById('scheduleFollowupBtn').addEventListener('click', async () => {
            const followupDate = document.getElementById('followup_date').value;
            const notes = document.getElementById('followup_notes').value;

            if (!followupDate) {
                alert('Please select a follow-up date');
                return;
            }

            // Update status to followup and add notes
            const currentNotes = request.notes || '';
            const newNotes = currentNotes + (currentNotes ? '\n\n' : '') +
                `Follow-up scheduled for ${followupDate}${notes ? ': ' + notes : ''}`;

            await this.updateRequest(id, {
                status: 'followup',
                notes: newNotes
            });

            modal.hide();
            alert(`Follow-up scheduled for ${followupDate}`);
        });

        // Clean up
        document.getElementById('followupModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    showAddModal(status = 'requested') {
        this.showModal(null, status);
    }

    async showEditModal(id) {
        const request = this.requests.find(r => r.id === id);
        if (request) {
            this.showModal(request);
        }
    }

    showModal(request = null, defaultStatus = 'requested') {
        const isEdit = request !== null;
        const title = isEdit ? 'Edit Medical Records Request' : 'Add New Medical Records Request';

        const modalHtml = `
            <div class="modal fade" id="requestModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="requestForm">
                                <input type="hidden" id="request_id" value="${request?.id || ''}">

                                <div class="mb-3">
                                    <label class="form-label">Provider Name *</label>
                                    <input type="text" class="form-control" id="provider_name"
                                           value="${this.escapeHtml(request?.provider_name || '')}" required>
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Phone</label>
                                        <input type="tel" class="form-control" id="phone"
                                               value="${this.escapeHtml(request?.phone || '')}" placeholder="(206) 555-1234">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Fax</label>
                                        <input type="tel" class="form-control" id="fax"
                                               value="${this.escapeHtml(request?.fax || '')}" placeholder="(206) 555-5678">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" id="email"
                                               value="${this.escapeHtml(request?.email || '')}" placeholder="records@provider.com">
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Address</label>
                                    <input type="text" class="form-control" id="address"
                                           value="${this.escapeHtml(request?.address || '')}">
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Date Requested *</label>
                                        <input type="date" class="form-control" id="date_requested"
                                               value="${request?.date_requested || ''}" required>
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Date Paid</label>
                                        <input type="date" class="form-control" id="date_paid"
                                               value="${request?.date_paid || ''}">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">Date Received</label>
                                        <input type="date" class="form-control" id="date_received"
                                               value="${request?.date_received || ''}">
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label">🔔 Reminder Date</label>
                                        <input type="date" class="form-control" id="reminder_date"
                                               value="${request?.reminder_date || ''}">
                                        <small class="text-muted">Set a reminder for follow-up</small>
                                    </div>
                                    <div class="col-md-8"></div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Amount Paid</label>
                                        <input type="number" class="form-control" id="amount_paid"
                                               value="${request?.amount_paid || '0.00'}" step="0.01" min="0">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Status</label>
                                        <select class="form-select" id="status">
                                            <option value="requested" ${(request?.status || defaultStatus) === 'requested' ? 'selected' : ''}>Requested</option>
                                            <option value="pending" ${(request?.status || defaultStatus) === 'pending' ? 'selected' : ''}>Paid/Pending</option>
                                            <option value="followup" ${(request?.status || defaultStatus) === 'followup' ? 'selected' : ''}>Need Follow-up</option>
                                            <option value="received" ${(request?.status || defaultStatus) === 'received' ? 'selected' : ''}>Received</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Notes</label>
                                    <textarea class="form-control" id="notes" rows="3">${this.escapeHtml(request?.notes || '')}</textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            ${isEdit ? `
                                <button type="button" class="btn btn-danger" id="deleteBtn">Delete</button>
                            ` : ''}
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="saveBtn">${isEdit ? 'Update' : 'Create'}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal
        document.getElementById('requestModal')?.remove();

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('requestModal'));
        modal.show();

        // Set today's date as default for new requests
        if (!isEdit) {
            document.getElementById('date_requested').valueAsDate = new Date();
        }

        // Save handler
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveRequest(isEdit);
        });

        // Delete handler
        if (isEdit) {
            document.getElementById('deleteBtn').addEventListener('click', async () => {
                if (confirm('Are you sure you want to delete this request?')) {
                    await this.deleteRequest(request.id);
                    modal.hide();
                }
            });
        }

        // Clean up
        document.getElementById('requestModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    async saveRequest(isEdit) {
        const formData = {
            case_id: this.caseId,
            provider_name: document.getElementById('provider_name').value,
            phone: document.getElementById('phone').value,
            fax: document.getElementById('fax').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            date_requested: document.getElementById('date_requested').value,
            date_paid: document.getElementById('date_paid').value,
            date_received: document.getElementById('date_received').value,
            reminder_date: document.getElementById('reminder_date').value,
            amount_paid: document.getElementById('amount_paid').value || 0,
            status: document.getElementById('status').value,
            notes: document.getElementById('notes').value
        };

        if (!formData.provider_name || !formData.date_requested) {
            alert('Please fill in required fields (Provider Name and Date Requested)');
            return;
        }

        if (isEdit) {
            formData.id = parseInt(document.getElementById('request_id').value);
        }

        try {
            const action = isEdit ? 'update' : 'create';
            const response = await fetch(`../api/medical-records.php?action=${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                const modal = bootstrap.Modal.getInstance(document.getElementById('requestModal'));
                modal.hide();

                await this.loadRequests();
                await this.loadStats();
                this.render();
                this.setupDragAndDrop();
            } else {
                alert('Error: ' + (result.message || 'Failed to save request'));
            }
        } catch (error) {
            console.error('Error saving request:', error);
            alert('Failed to save request');
        }
    }

    async deleteRequest(id) {
        try {
            const response = await fetch('../api/medical-records.php?action=delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });

            const result = await response.json();

            if (result.success) {
                await this.loadRequests();
                await this.loadStats();
                this.render();
                this.setupDragAndDrop();
            } else {
                alert('Error: ' + (result.message || 'Failed to delete request'));
            }
        } catch (error) {
            console.error('Error deleting request:', error);
            alert('Failed to delete request');
        }
    }

    renderSidebar() {
        this.renderSummaryContent();
        this.renderAlerts();
        this.renderPriorityTasks();
        this.renderFilters();
        this.attachQuickActions();
        this.renderTemplates();
    }

    calculateSidebarStats() {
        const activeRequests = this.requests.filter(r => r.status !== 'received');
        const completedRequests = this.requests.filter(r => r.status === 'received');

        // Average days waiting for active requests
        let totalDaysWaiting = 0;
        activeRequests.forEach(r => {
            totalDaysWaiting += this.calculateDaysWaiting(r);
        });
        const avgDaysWaiting = activeRequests.length > 0 ? Math.round(totalDaysWaiting / activeRequests.length) : 0;

        // Completion rate
        const completionRate = this.requests.length > 0
            ? Math.round((completedRequests.length / this.requests.length) * 100)
            : 0;

        // Overdue follow-ups (requests in followup status for more than 7 days)
        const overdueFollowups = this.requests.filter(r => {
            return r.status === 'followup' && this.calculateDaysWaiting(r) > 7;
        }).length;

        // Longest waiting
        let longestWaiting = 0;
        let longestWaitingProvider = '';
        activeRequests.forEach(r => {
            const days = this.calculateDaysWaiting(r);
            if (days > longestWaiting) {
                longestWaiting = days;
                longestWaitingProvider = r.provider_name;
            }
        });

        return {
            avgDaysWaiting,
            completionRate,
            overdueFollowups,
            longestWaiting,
            longestWaitingProvider,
            activeRequests: activeRequests.length,
            completedRequests: completedRequests.length
        };
    }

    renderSummaryContent() {
        const stats = this.calculateSidebarStats();
        const summaryContainer = document.getElementById('sidebarSummaryContent');

        if (!summaryContainer) return;

        let html = '';

        if (this.requests.length === 0) {
            html = '<div class="sidebar-empty">No requests yet</div>';
        } else {
            html = `
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="summary-label">Avg Days</div>
                        <div class="summary-value">${stats.avgDaysWaiting}</div>
                    </div>

                    <div class="summary-item">
                        <div class="summary-label">Completion</div>
                        <div class="summary-value amber">${stats.completionRate}%</div>
                    </div>

                    <div class="summary-item summary-full">
                        <div class="summary-label">Active Requests</div>
                        <div class="summary-value">${stats.activeRequests} of ${this.requests.length}</div>
                        <div class="completion-bar">
                            <div class="completion-fill" style="width: ${stats.completionRate}%"></div>
                        </div>
                    </div>
                </div>

                <div class="status-breakdown" style="margin-top: 12px;">
                    <div class="sidebar-stat-item">
                        <span><span class="status-dot purple"></span>Requested</span>
                        <span>${this.stats.requested || 0}</span>
                    </div>
                    <div class="sidebar-stat-item">
                        <span><span class="status-dot amber"></span>Pending</span>
                        <span>${this.stats.pending || 0}</span>
                    </div>
                    <div class="sidebar-stat-item">
                        <span><span class="status-dot red"></span>Follow-up</span>
                        <span>${this.stats.followup || 0}</span>
                    </div>
                    <div class="sidebar-stat-item">
                        <span><span class="status-dot green"></span>Received</span>
                        <span>${this.stats.received || 0}</span>
                    </div>
                </div>
            `;
        }

        summaryContainer.innerHTML = html;
    }

    renderPriorityTasks() {
        const priorityContainer = document.getElementById('sidebarPriorityContent');

        if (!priorityContainer) return;

        // Get requests that need follow-up or are overdue
        const priorityRequests = this.requests
            .filter(r => r.status === 'followup' || (r.status !== 'received' && this.calculateDaysWaiting(r) >= 14))
            .sort((a, b) => this.calculateDaysWaiting(b) - this.calculateDaysWaiting(a))
            .slice(0, 3); // Show top 3 priority items

        let html = '';

        if (priorityRequests.length === 0) {
            html = '<div class="sidebar-empty">No priority tasks</div>';
        } else {
            html = priorityRequests.map(request => {
                const daysWaiting = this.calculateDaysWaiting(request);
                const isUrgent = daysWaiting >= 14;
                const className = isUrgent ? 'priority-task' : 'priority-task warning';

                return `
                    <div class="${className}" onclick="medicalRecords.scrollToRequest(${request.id})">
                        <div class="task-header">
                            <span class="task-title">${isUrgent ? '⚠️' : '⏰'} ${request.provider_name}</span>
                            <span class="task-days">${daysWaiting} days</span>
                        </div>
                        <div class="task-action">→ ${request.status === 'followup' ? 'Follow-up needed' : 'Send reminder'}</div>
                    </div>
                `;
            }).join('');

            html += '<button class="view-all-btn" onclick="medicalRecords.showAllPriorityTasks()">View All Tasks →</button>';
        }

        priorityContainer.innerHTML = html;
    }

    scrollToRequest(requestId) {
        const card = document.querySelector(`[data-request-id="${requestId}"]`);
        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.style.animation = 'pulse 0.5s';
            setTimeout(() => {
                card.style.animation = '';
            }, 500);
        }
    }

    showAllPriorityTasks() {
        // Filter to show only priority tasks in the kanban board
        const priorityRequests = this.requests.filter(r =>
            r.status === 'followup' || (r.status !== 'received' && this.calculateDaysWaiting(r) >= 14)
        );

        alert(`Priority Tasks:\n\n${priorityRequests.map(r =>
            `${r.provider_name} - ${this.calculateDaysWaiting(r)} days waiting`
        ).join('\n')}`);
    }

    renderAlerts() {
        const alertsContainer = document.getElementById('sidebarAlertsContent');

        if (!alertsContainer) return;

        // Calculate alert counts
        const overdueCount = this.requests.filter(r =>
            r.status !== 'received' && this.calculateDaysWaiting(r) > 14
        ).length;

        const followupTodayCount = this.requests.filter(r => {
            if (!r.reminder_date) return false;
            const today = new Date().toISOString().split('T')[0];
            return r.reminder_date === today;
        }).length;

        const pending7DaysCount = this.requests.filter(r =>
            r.status !== 'received' && this.calculateDaysWaiting(r) > 7
        ).length;

        let html = '';

        if (overdueCount === 0 && followupTodayCount === 0 && pending7DaysCount === 0) {
            html = '<div class="sidebar-empty">No alerts</div>';
        } else {
            html = '<div>';

            if (overdueCount > 0) {
                html += `
                    <div class="alert-item" onclick="medicalRecords.showOverdueRequests()">
                        ⚠️ ${overdueCount} request${overdueCount > 1 ? 's' : ''} overdue
                    </div>
                `;
            }

            if (followupTodayCount > 0) {
                html += `
                    <div class="alert-item warning" onclick="medicalRecords.showFollowupToday()">
                        ⏰ ${followupTodayCount} follow-up${followupTodayCount > 1 ? 's' : ''} needed today
                    </div>
                `;
            }

            if (pending7DaysCount > 0) {
                html += `
                    <div class="alert-item info" onclick="medicalRecords.showPending7Days()">
                        📅 ${pending7DaysCount} request${pending7DaysCount > 1 ? 's' : ''} pending >7 days
                    </div>
                `;
            }

            html += '<button class="view-all-btn" onclick="medicalRecords.showAllAlerts()">View All Alerts →</button>';
            html += '</div>';
        }

        alertsContainer.innerHTML = html;
    }

    showOverdueRequests() {
        const overdueRequests = this.requests.filter(r =>
            r.status !== 'received' && this.calculateDaysWaiting(r) > 14
        );
        alert(`Overdue Requests (>14 days):\n\n${overdueRequests.map(r =>
            `${r.provider_name} - ${this.calculateDaysWaiting(r)} days`
        ).join('\n')}`);
    }

    showFollowupToday() {
        const today = new Date().toISOString().split('T')[0];
        const followupRequests = this.requests.filter(r => r.reminder_date === today);
        alert(`Follow-up Today:\n\n${followupRequests.map(r =>
            `${r.provider_name} - Reminder set for today`
        ).join('\n')}`);
    }

    showPending7Days() {
        const pending7Days = this.requests.filter(r =>
            r.status !== 'received' && this.calculateDaysWaiting(r) > 7
        );
        alert(`Pending >7 Days:\n\n${pending7Days.map(r =>
            `${r.provider_name} - ${this.calculateDaysWaiting(r)} days waiting`
        ).join('\n')}`);
    }

    showAllAlerts() {
        alert('All Alerts - Feature coming soon!');
    }

    renderFilters() {
        const filtersContainer = document.getElementById('sidebarFiltersContent');

        if (!filtersContainer) return;

        let html = `
            <div class="filter-group">
                <div class="filter-group-title">By Status</div>

                <div class="filter-item active" onclick="medicalRecords.toggleFilter(this)" data-filter="all">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">All Requests</span>
                    <span class="filter-count">${this.requests.length}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="requested">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">Requested</span>
                    <span class="filter-count">${this.stats.requested || 0}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="pending">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">Pending</span>
                    <span class="filter-count">${this.stats.pending || 0}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="followup">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">Need Follow-up</span>
                    <span class="filter-count">${this.stats.followup || 0}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="received">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">Received</span>
                    <span class="filter-count">${this.stats.received || 0}</span>
                </div>
            </div>

            <div class="filter-group">
                <div class="filter-group-title">By Priority</div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="overdue">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">⚠️ Overdue</span>
                    <span class="filter-count">${this.getOverdueCount()}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="due-week">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">📅 Due This Week</span>
                    <span class="filter-count">${this.getDueThisWeekCount()}</span>
                </div>

                <div class="filter-item" onclick="medicalRecords.toggleFilter(this)" data-filter="completed">
                    <div class="filter-checkbox"></div>
                    <span class="filter-label">✅ Completed</span>
                    <span class="filter-count">${this.stats.received || 0}</span>
                </div>
            </div>

            <button class="view-all-btn" onclick="medicalRecords.clearFilters()">Clear All Filters</button>
        `;

        filtersContainer.innerHTML = html;
    }

    toggleFilter(filterItem) {
        // Toggle the active class
        filterItem.classList.toggle('active');

        // If this is the "All" filter, clear all others
        if (filterItem.getAttribute('data-filter') === 'all') {
            document.querySelectorAll('.filter-item').forEach(item => {
                if (item !== filterItem) {
                    item.classList.remove('active');
                }
            });
        } else {
            // If any other filter is selected, deactivate "All"
            const allFilter = document.querySelector('.filter-item[data-filter="all"]');
            if (allFilter) {
                allFilter.classList.remove('active');
            }
        }

        // Apply filters
        this.applyFilters();
    }

    applyFilters() {
        // Get all active filters
        const activeFilters = [];
        document.querySelectorAll('.filter-item.active').forEach(item => {
            activeFilters.push(item.getAttribute('data-filter'));
        });

        // If no filters or "all" is selected, show everything
        if (activeFilters.length === 0 || activeFilters.includes('all')) {
            document.querySelectorAll('.kanban-card').forEach(card => {
                card.style.display = 'block';
            });
            return;
        }

        // Filter cards based on active filters
        document.querySelectorAll('.kanban-card').forEach(card => {
            const requestId = parseInt(card.getAttribute('data-request-id'));
            const request = this.requests.find(r => r.id === requestId);

            if (!request) {
                card.style.display = 'none';
                return;
            }

            let shouldShow = false;

            // Check status filters
            if (activeFilters.includes(request.status)) {
                shouldShow = true;
            }

            // Check priority filters
            const daysWaiting = this.calculateDaysWaiting(request);
            if (activeFilters.includes('overdue') && daysWaiting > 14) {
                shouldShow = true;
            }
            if (activeFilters.includes('due-week') && daysWaiting > 7 && daysWaiting <= 14) {
                shouldShow = true;
            }
            if (activeFilters.includes('completed') && request.status === 'received') {
                shouldShow = true;
            }

            card.style.display = shouldShow ? 'block' : 'none';
        });
    }

    clearFilters() {
        // Deactivate all filters except "All"
        document.querySelectorAll('.filter-item').forEach(item => {
            item.classList.remove('active');
        });

        // Activate "All" filter
        const allFilter = document.querySelector('.filter-item[data-filter="all"]');
        if (allFilter) {
            allFilter.classList.add('active');
        }

        // Show all cards
        this.applyFilters();
    }

    getDueThisWeekCount() {
        return this.requests.filter(r => {
            const days = this.calculateDaysWaiting(r);
            return r.status !== 'received' && days > 7 && days <= 14;
        }).length;
    }

    renderTemplates() {
        const templatesContainer = document.getElementById('sidebarTemplatesContent');

        if (!templatesContainer) return;

        const html = `
            <div class="template-group">
                <div class="template-group-title">📧 Email Templates</div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('email-initial')">
                    Initial Request
                </div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('email-followup')">
                    Follow-up Reminder
                </div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('email-urgent')">
                    Urgent Request
                </div>
            </div>

            <div class="template-group">
                <div class="template-group-title">📞 Call Scripts</div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('call-initial')">
                    Initial Contact
                </div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('call-status')">
                    Status Check
                </div>
            </div>

            <div class="template-group">
                <div class="template-group-title">📋 Checklists</div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('checklist-request')">
                    Request Checklist
                </div>
                <div class="template-item" onclick="medicalRecords.copyTemplate('checklist-followup')">
                    Follow-up Checklist
                </div>
            </div>
        `;

        templatesContainer.innerHTML = html;
    }

    copyTemplate(templateId) {
        const templates = {
            'email-initial': `Subject: Medical Records Request

Dear [Provider Name],

We are writing to request medical records for our client, [Client Name], who was treated at your facility on [Date].

Please provide:
- Complete medical records
- Billing statements
- Treatment notes

Please send the records to [Your Address/Email].

Thank you for your assistance.

Best regards,
[Your Name]`,
            'email-followup': `Subject: Follow-up: Medical Records Request

Dear [Provider Name],

This is a follow-up regarding our medical records request sent on [Date] for patient [Client Name].

We would appreciate an update on the status of this request.

Thank you for your prompt attention.

Best regards,
[Your Name]`,
            'email-urgent': `Subject: URGENT: Medical Records Request

Dear [Provider Name],

This is an urgent request for medical records for [Client Name]. We have a pending deadline and need these records as soon as possible.

Please expedite this request.

Thank you,
[Your Name]`,
            'call-initial': `Script for Initial Call:

1. Introduction
   "Hello, this is [Your Name] from [Law Firm]. I'm calling to request medical records for [Client Name]."

2. Request Details
   - Patient: [Client Name]
   - DOB: [Date]
   - Date of Treatment: [Date]
   - Records needed: [List]

3. Next Steps
   "Can you confirm the best way to submit this request and the expected turnaround time?"

4. Closing
   "Thank you for your help. I'll follow up with the written request."`,
            'call-status': `Script for Status Check:

1. Introduction
   "Hello, this is [Your Name] from [Law Firm]. I'm calling to check on the status of a medical records request."

2. Reference
   - Request sent: [Date]
   - Patient: [Client Name]
   - Reference #: [If applicable]

3. Question
   "Can you provide an update on when we can expect to receive these records?"

4. Closing
   "Thank you for the update. Please let me know if you need anything else."`,
            'checklist-request': `Medical Records Request Checklist:

☐ Patient authorization signed
☐ Request letter prepared
☐ Fee payment ready (if applicable)
☐ Contact information verified
☐ Method of delivery confirmed
☐ Request sent
☐ Confirmation received
☐ Follow-up date set`,
            'checklist-followup': `Follow-up Checklist:

☐ Check days since initial request
☐ Verify contact information
☐ Prepare follow-up message
☐ Make contact (call/email)
☐ Document response
☐ Update status in system
☐ Set next follow-up if needed
☐ Escalate if necessary`
        };

        const template = templates[templateId];
        if (template) {
            // Copy to clipboard
            navigator.clipboard.writeText(template).then(() => {
                alert('Template copied to clipboard!');
            }).catch(() => {
                // Fallback: show in alert
                alert(template);
            });
        }
    }

    renderFiltersContent() {
        const filtersContainer = document.getElementById('sidebarFiltersContent');

        if (!filtersContainer) return;

        const html = `
            <button class="sidebar-filter-btn" data-filter="all">
                <span>All Requests</span>
                <span>${this.stats.total || 0}</span>
            </button>
            <button class="sidebar-filter-btn" data-filter="requested">
                <span>Requested</span>
                <span>${this.stats.requested || 0}</span>
            </button>
            <button class="sidebar-filter-btn" data-filter="pending">
                <span>Paid/Pending</span>
                <span>${this.stats.pending || 0}</span>
            </button>
            <button class="sidebar-filter-btn" data-filter="followup">
                <span>Need Follow-up</span>
                <span>${this.stats.followup || 0}</span>
            </button>
            <button class="sidebar-filter-btn" data-filter="received">
                <span>Received</span>
                <span>${this.stats.received || 0}</span>
            </button>
            <button class="sidebar-filter-btn" data-filter="overdue">
                <span>Overdue (7+ days)</span>
                <span>${this.getOverdueCount()}</span>
            </button>
        `;

        filtersContainer.innerHTML = html;

        // Attach filter event listeners
        filtersContainer.querySelectorAll('.sidebar-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                filtersContainer.querySelectorAll('.sidebar-filter-btn').forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');
                // Apply filter
                this.applySidebarFilter(btn.dataset.filter);
            });
        });
    }

    renderActivityContent() {
        const activityContainer = document.getElementById('sidebarActivityContent');

        if (!activityContainer) return;

        let html = '';

        if (this.requests.length === 0) {
            html = '<div class="sidebar-empty">No activity yet</div>';
        } else {
            // Sort by updated_at or created_at descending
            const sortedRequests = [...this.requests].sort((a, b) => {
                const dateA = new Date(a.updated_at || a.created_at);
                const dateB = new Date(b.updated_at || b.created_at);
                return dateB - dateA;
            });

            // Show top 5 most recent
            const recentRequests = sortedRequests.slice(0, 5);

            html = recentRequests.map(r => {
                const timeAgo = this.getTimeAgo(r.updated_at || r.created_at);
                return `
                    <div class="sidebar-activity-item">
                        <div class="activity-provider">${this.escapeHtml(r.provider_name)}</div>
                        <div class="activity-status">
                            <span class="status-badge ${r.status}">${this.getStatusLabel(r.status)}</span>
                        </div>
                        <div class="activity-time">${timeAgo}</div>
                    </div>
                `;
            }).join('');
        }

        activityContainer.innerHTML = html;
    }

    getOverdueCount() {
        return this.requests.filter(r => {
            return r.status !== 'received' && this.calculateDaysWaiting(r) > 7;
        }).length;
    }

    getStatusLabel(status) {
        const labels = {
            'requested': 'Requested',
            'pending': 'Pending',
            'followup': 'Follow-up',
            'received': 'Received'
        };
        return labels[status] || status;
    }

    getTimeAgo(dateString) {
        if (!dateString) return 'Recently';

        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
        return this.formatDate(dateString);
    }

    applySidebarFilter(filter) {
        console.log('[MedicalRecords] Applying filter:', filter);

        const allCards = document.querySelectorAll('.kanban-card');

        if (filter === 'all') {
            // Show all cards
            allCards.forEach(card => card.style.display = 'block');
        } else if (filter === 'overdue') {
            // Show only overdue cards (status !== received and > 7 days)
            allCards.forEach(card => {
                const requestId = parseInt(card.dataset.requestId);
                const request = this.requests.find(r => r.id === requestId);
                if (request && request.status !== 'received' && this.calculateDaysWaiting(request) > 7) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        } else {
            // Show cards matching the status
            allCards.forEach(card => {
                const requestId = parseInt(card.dataset.requestId);
                const request = this.requests.find(r => r.id === requestId);
                if (request && request.status === filter) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Update empty column messages
        document.querySelectorAll('.kanban-column').forEach(column => {
            const visibleCards = column.querySelectorAll('.kanban-card[style*="display: block"], .kanban-card:not([style*="display: none"])');
            const emptyMsg = column.querySelector('.empty-column');
            if (visibleCards.length === 0 && !emptyMsg) {
                const container = column.querySelector('.kanban-cards-container');
                if (container && !container.querySelector('.empty-column')) {
                    container.innerHTML = '<div class="empty-column">No matching requests</div>';
                }
            }
        });
    }

    renderProviderBreakdown() {
        const providerContainer = document.getElementById('sidebarProviderContent');
        if (!providerContainer) return;

        if (this.requests.length === 0) {
            providerContainer.innerHTML = '<div class="sidebar-empty">No providers yet</div>';
            return;
        }

        // Group requests by status
        const statuses = ['requested', 'pending', 'followup', 'received'];
        const statusLabels = {
            'requested': 'Requested',
            'pending': 'Paid/Pending',
            'followup': 'Need Follow-up',
            'received': 'Received'
        };

        let html = '';

        statuses.forEach(status => {
            const requestsInStatus = this.requests.filter(r => r.status === status);
            if (requestsInStatus.length > 0) {
                html += `
                    <div class="provider-group">
                        <div class="provider-group-header">
                            <span class="provider-group-badge ${status}">${requestsInStatus.length}</span>
                            <span>${statusLabels[status]}</span>
                        </div>
                `;

                // Show max 5 providers per status
                const displayRequests = requestsInStatus.slice(0, 5);
                displayRequests.forEach(r => {
                    const days = this.calculateDaysWaiting(r);
                    html += `
                        <div class="provider-group-item" data-request-id="${r.id}">
                            <span class="provider-name">${this.escapeHtml(r.provider_name)}</span>
                            <span class="provider-days">${days}d</span>
                        </div>
                    `;
                });

                if (requestsInStatus.length > 5) {
                    html += `<div class="sidebar-empty" style="padding: 8px 0;">+${requestsInStatus.length - 5} more</div>`;
                }

                html += '</div>';
            }
        });

        providerContainer.innerHTML = html;

        // Add click handlers to provider items
        providerContainer.querySelectorAll('.provider-group-item').forEach(item => {
            item.addEventListener('click', () => {
                const requestId = parseInt(item.dataset.requestId);
                this.showEditModal(requestId);
            });
        });
    }

    renderProviderList() {
        const listContainer = document.getElementById('sidebarProviderListContent');
        if (!listContainer) return;

        if (this.requests.length === 0) {
            listContainer.innerHTML = '<div class="sidebar-empty">No requests yet</div>';
            return;
        }

        // Sort by most recent first
        const sortedRequests = [...this.requests].sort((a, b) => {
            const dateA = new Date(a.updated_at || a.created_at || a.date_requested);
            const dateB = new Date(b.updated_at || b.created_at || b.date_requested);
            return dateB - dateA;
        });

        let html = '<div class="provider-list-items">';

        sortedRequests.forEach(r => {
            const days = this.calculateDaysWaiting(r);
            const statusClass = r.status;

            html += `
                <div class="provider-list-item" data-request-id="${r.id}">
                    <div class="provider-list-header">
                        <div class="provider-list-name">${this.escapeHtml(r.provider_name)}</div>
                        <span class="status-badge ${statusClass}">${this.getStatusLabel(r.status)}</span>
                    </div>
                    <div class="provider-list-meta">
                        <span class="provider-list-date">📅 ${this.formatDate(r.date_requested)}</span>
                        <span class="provider-list-days">${days}d waiting</span>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        listContainer.innerHTML = html;

        // Add click handlers
        listContainer.querySelectorAll('.provider-list-item').forEach(item => {
            item.addEventListener('click', () => {
                const requestId = parseInt(item.dataset.requestId);
                this.showEditModal(requestId);
            });
        });
    }

    attachQuickActions() {
        // Add New Request
        const addNewBtn = document.getElementById('addNewRequest');
        if (addNewBtn) {
            addNewBtn.addEventListener('click', () => {
                this.showAddModal();
            });
        }

        // Send All Reminders
        const sendRemindersBtn = document.getElementById('sendReminders');
        if (sendRemindersBtn) {
            sendRemindersBtn.addEventListener('click', () => this.sendAllReminders());
        }

        // Call Overdue Providers
        const callOverdueBtn = document.getElementById('callOverdue');
        if (callOverdueBtn) {
            callOverdueBtn.addEventListener('click', () => this.showOverdueProviders());
        }

        // Generate Report
        const generateReportBtn = document.getElementById('generateReport');
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', () => this.generateFullReport());
        }
    }

    sendAllReminders() {
        const pendingRequests = this.requests.filter(r => r.status !== 'received');

        if (pendingRequests.length === 0) {
            alert('No pending requests to send reminders for.');
            return;
        }

        const confirmed = confirm(`Send reminders for ${pendingRequests.length} pending request(s)?`);

        if (confirmed) {
            alert(`Reminder emails would be sent to:\n\n${pendingRequests.map(r =>
                `${r.provider_name} - ${r.email || 'No email on file'}`
            ).join('\n')}\n\n(Email functionality to be implemented)`);
        }
    }

    showOverdueProviders() {
        const overdueRequests = this.requests.filter(r =>
            r.status !== 'received' && this.calculateDaysWaiting(r) > 14
        );

        if (overdueRequests.length === 0) {
            alert('No overdue providers to call.');
            return;
        }

        alert(`Overdue Providers to Call:\n\n${overdueRequests.map(r =>
            `${r.provider_name}\n  Phone: ${r.phone || 'No phone on file'}\n  Days waiting: ${this.calculateDaysWaiting(r)}`
        ).join('\n\n')}`);
    }

    generateFullReport() {
        alert('Full report generation - Feature coming soon!\n\nThis will generate a comprehensive PDF report of all medical record requests.');
    }

    exportToCSV() {
        if (this.requests.length === 0) {
            alert('No data to export');
            return;
        }

        // CSV headers
        let csv = 'Provider Name,Status,Date Requested,Date Paid,Date Received,Days Waiting,Phone,Email,Notes\n';

        // CSV rows
        this.requests.forEach(r => {
            const days = this.calculateDaysWaiting(r);
            const row = [
                `"${(r.provider_name || '').replace(/"/g, '""')}"`,
                r.status,
                r.date_requested || '',
                r.date_paid || '',
                r.date_received || '',
                days,
                r.phone || '',
                r.email || '',
                `"${(r.notes || '').replace(/"/g, '""')}"`
            ].join(',');
            csv += row + '\n';
        });

        // Download CSV
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `medical_records_${caseName}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    printSummary() {
        const stats = this.calculateSidebarStats();
        const printWindow = window.open('', '', 'width=800,height=600');

        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Medical Records Summary - ${caseName}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { color: #0f172a; }
                    h2 { color: #475569; margin-top: 30px; }
                    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
                    .stat-box { border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
                    .stat-label { font-size: 0.9em; color: #64748b; }
                    .stat-value { font-size: 1.5em; font-weight: bold; color: #0f172a; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
                    th { background: #f8fafc; font-weight: bold; }
                    .status-badge { padding: 4px 8px; border-radius: 12px; font-size: 0.8em; font-weight: bold; }
                    .status-requested { background: #ede9fe; color: #7c3aed; }
                    .status-pending { background: #fef3c7; color: #d97706; }
                    .status-followup { background: #fee2e2; color: #dc2626; }
                    .status-received { background: #d1fae5; color: #059669; }
                    @media print {
                        button { display: none; }
                    }
                </style>
            </head>
            <body>
                <h1>Medical Records Summary</h1>
                <p><strong>Case:</strong> ${caseName}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>

                <h2>Summary Statistics</h2>
                <div class="stats">
                    <div class="stat-box">
                        <div class="stat-label">Total Requests</div>
                        <div class="stat-value">${this.stats.total || 0}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Avg. Days Waiting</div>
                        <div class="stat-value">${stats.avgDaysWaiting}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Completion Rate</div>
                        <div class="stat-value">${stats.completionRate}%</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Active Requests</div>
                        <div class="stat-value">${stats.activeRequests}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Completed</div>
                        <div class="stat-value">${stats.completedRequests}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Overdue Follow-ups</div>
                        <div class="stat-value">${stats.overdueFollowups}</div>
                    </div>
                </div>

                <h2>All Requests</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Provider</th>
                            <th>Status</th>
                            <th>Date Requested</th>
                            <th>Date Received</th>
                            <th>Days Waiting</th>
                            <th>Phone</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        this.requests.forEach(r => {
            const days = this.calculateDaysWaiting(r);
            html += `
                <tr>
                    <td>${this.escapeHtml(r.provider_name)}</td>
                    <td><span class="status-badge status-${r.status}">${this.getStatusLabel(r.status)}</span></td>
                    <td>${this.formatDate(r.date_requested)}</td>
                    <td>${r.date_received ? this.formatDate(r.date_received) : 'N/A'}</td>
                    <td>${days} days</td>
                    <td>${this.escapeHtml(r.phone || 'N/A')}</td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
    }

    async flagOverdueRequests() {
        const overdueRequests = this.requests.filter(r => {
            return r.status !== 'received' && this.calculateDaysWaiting(r) > 7;
        });

        if (overdueRequests.length === 0) {
            alert('No overdue requests found (7+ days)');
            return;
        }

        const confirm = window.confirm(`Found ${overdueRequests.length} overdue request(s). Mark all as "Need Follow-up"?`);
        if (!confirm) return;

        let successCount = 0;
        for (const request of overdueRequests) {
            try {
                const response = await fetch('../api/medical-records.php?action=updateStatus', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: request.id, status: 'followup' })
                });
                const result = await response.json();
                if (result.success) {
                    successCount++;
                }
            } catch (error) {
                console.error('Error updating request:', request.id, error);
            }
        }

        alert(`Successfully flagged ${successCount} of ${overdueRequests.length} overdue requests`);

        // Reload data
        await this.loadRequests();
        await this.loadStats();
        this.render();
        this.setupDragAndDrop();
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize
console.log('[MedicalRecords] Script loaded, caseId:', typeof caseId !== 'undefined' ? caseId : 'undefined');
if (typeof caseId !== 'undefined') {
    window.medicalRecordsManager = new MedicalRecordsManager(caseId);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            window.medicalRecordsManager.init();
        });
    } else {
        window.medicalRecordsManager.init();
    }
} else {
    console.error('[MedicalRecords] caseId not defined!');
}
