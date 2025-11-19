/**
 * Admin Control JavaScript
 * Tab Permission Management System
 */

let users = [];
let selectedUserId = null;
let currentFilter = 'all';
const dataManager = new DataManager();

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    setupEventListeners();
});

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Filter buttons
    document.getElementById('filterAll').addEventListener('click', () => filterUsers('all'));
    document.getElementById('filterManager').addEventListener('click', () => filterUsers('manager'));
    document.getElementById('filterStaff').addEventListener('click', () => filterUsers('staff'));

    // Save permissions button
    document.getElementById('savePermissionsBtn').addEventListener('click', savePermissions);

    // Tab checkboxes - update preview
    document.querySelectorAll('.tab-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', updatePermissionPreview);
    });

    // Logout
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logout);
}

/**
 * Load all users
 */
async function loadUsers() {
    try {
        const data = await dataManager.apiCall('auth', 'users', 'GET');
        if (data && data.success) {
            users = data.data.users.filter(u => u.role !== 'admin'); // Exclude admins
            renderUserList();
        } else {
            showAlert('error', (data && data.message) || 'Failed to load users');
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showAlert('error', 'An error occurred while loading users');
    }
}

/**
 * Filter users by role
 */
function filterUsers(role) {
    currentFilter = role;

    // Update button states
    document.querySelectorAll('.btn-group button').forEach(btn => {
        btn.classList.remove('active', 'btn-warning');
        btn.classList.add('btn-outline-warning');
    });

    if (role === 'all') {
        document.getElementById('filterAll').classList.add('active', 'btn-warning');
        document.getElementById('filterAll').classList.remove('btn-outline-warning');
    } else if (role === 'manager') {
        document.getElementById('filterManager').classList.add('active', 'btn-warning');
        document.getElementById('filterManager').classList.remove('btn-outline-warning');
    } else if (role === 'staff') {
        document.getElementById('filterStaff').classList.add('active', 'btn-warning');
        document.getElementById('filterStaff').classList.remove('btn-outline-warning');
    }

    renderUserList();
}

/**
 * Render users list
 */
function renderUserList() {
    const container = document.getElementById('userListContainer');
    const filteredUsers = currentFilter === 'all'
        ? users
        : users.filter(u => u.role === currentFilter);

    document.getElementById('userCount').textContent = `(${filteredUsers.length})`;

    if (filteredUsers.length === 0) {
        container.innerHTML = '<div class="text-center p-4 text-muted">No users found</div>';
        return;
    }

    container.innerHTML = filteredUsers.map(user => {
        const roleBadgeClass = user.role === 'manager' ? 'bg-warning text-dark' : 'bg-info';
        const isActive = selectedUserId === user.id ? 'active' : '';

        return `
            <div class="user-card p-3 border-bottom ${isActive}" onclick="selectUser(${user.id})" style="cursor: pointer;">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1" style="font-weight: 600;">${escapeHtml(user.full_name)}</h6>
                        <p class="mb-0 text-muted small">${escapeHtml(user.email)}</p>
                    </div>
                    <span class="badge role-badge ${roleBadgeClass}">${ucfirst(user.role)}</span>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Select user
 */
async function selectUser(userId) {
    selectedUserId = userId;
    const user = users.find(u => u.id === userId);

    if (!user) return;

    // Update UI
    renderUserList();

    // Show permission panel
    document.getElementById('noUserSelected').style.display = 'none';
    document.getElementById('permissionPanel').style.display = 'block';

    // Update user info
    document.getElementById('selectedUserName').textContent = user.full_name;
    document.getElementById('selectedUserEmail').textContent = user.email;

    const roleBadge = document.getElementById('selectedUserRole');
    roleBadge.textContent = ucfirst(user.role);
    roleBadge.className = 'badge role-badge ' + (user.role === 'manager' ? 'bg-warning text-dark' : 'bg-info');

    // Load user's current permissions
    await loadUserPermissions(userId);
}

/**
 * Load user permissions
 */
async function loadUserPermissions(userId) {
    try {
        const data = await dataManager.apiCall('permissions', `get&user_id=${userId}`, 'GET');
        if (data && data.success) {
            const permissions = data.data.permissions;

            // Update checkboxes
            document.querySelectorAll('.tab-checkbox').forEach(checkbox => {
                const tabName = checkbox.getAttribute('data-tab');
                const hasAccess = permissions[tabName] || false;
                checkbox.checked = hasAccess;
            });

            updatePermissionPreview();
        } else {
            showAlert('error', (data && data.message) || 'Failed to load permissions');
        }
    } catch (error) {
        console.error('Error loading permissions:', error);
        showAlert('error', 'An error occurred while loading permissions');
    }
}

/**
 * Save permissions
 */
async function savePermissions() {
    if (!selectedUserId) return;

    const permissions = {};
    document.querySelectorAll('.tab-checkbox').forEach(checkbox => {
        const tabName = checkbox.getAttribute('data-tab');
        permissions[tabName] = checkbox.checked;
    });

    try {
        const data = await dataManager.apiCall('permissions', 'save', 'POST', { user_id: selectedUserId, permissions });
        if (data && data.success) {
            showAlert('success', 'Permissions saved successfully');
        } else {
            showAlert('error', (data && data.message) || 'Failed to save permissions');
        }
    } catch (error) {
        console.error('Error saving permissions:', error);
        showAlert('error', 'An error occurred while saving permissions');
    }
}

/**
 * Update permission preview
 */
function updatePermissionPreview() {
    const selectedTabs = [];
    document.querySelectorAll('.tab-checkbox:checked').forEach(checkbox => {
        const label = document.querySelector(`label[for="${checkbox.id}"]`);
        selectedTabs.push(label.textContent);
    });

    const preview = document.getElementById('permissionPreview');
    if (selectedTabs.length === 0) {
        preview.textContent = 'No tabs selected';
    } else {
        preview.textContent = selectedTabs.join(', ');
    }
}

/**
 * Logout
 */
async function logout() {
    if (!confirm('Are you sure you want to logout?')) {
        return;
    }

    try {
        const data = await dataManager.apiCall('auth', 'logout', 'POST');
        if (data && data.success) {
            window.location.href = 'index.php';
        }
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = 'index.php';
    }
}

/**
 * Show alert message
 */
function showAlert(type, message) {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';

    const alert = document.createElement('div');
    alert.className = `alert ${alertClass} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.remove();
    }, 5000);
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Uppercase first letter
 */
function ucfirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
