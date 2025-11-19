/**
 * Admin Panel JavaScript
 * User Management System
 */

let users = [];
let currentEditUserId = null;
let currentResetUserId = null;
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
    // Create user
    document.getElementById('createUserBtn').addEventListener('click', createUser);

    // Update user
    document.getElementById('updateUserBtn').addEventListener('click', updateUser);

    // Reset password
    document.getElementById('resetPasswordBtn').addEventListener('click', resetUserPassword);

    // Change own password
    document.getElementById('changePasswordBtn')?.addEventListener('click', () => {
        const modal = new bootstrap.Modal(document.getElementById('changePasswordModal'));
        modal.show();
    });

    document.getElementById('changePasswordSubmitBtn')?.addEventListener('click', changeOwnPassword);

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logout);
}

/**
 * Load all users
 */
async function loadUsers() {
    try {
        const data = await dataManager.apiCall('auth', 'users', 'GET');
        if (data && data.success) {
            users = data.data.users;
            renderUsersTable();
        } else {
            showAlert('error', (data && data.message) || 'Failed to load users');
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showAlert('error', 'An error occurred while loading users');
    }
}

/**
 * Render users table
 */
function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => {
        let roleBadgeClass = 'bg-secondary';
        if (user.role === 'admin') roleBadgeClass = 'bg-danger';
        else if (user.role === 'manager') roleBadgeClass = 'bg-warning';
        else if (user.role === 'staff') roleBadgeClass = 'bg-primary';

        return `
        <tr>
            <td><strong>${escapeHtml(user.username)}</strong></td>
            <td>${escapeHtml(user.full_name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td><span class="badge ${roleBadgeClass}">${ucfirst(user.role)}</span></td>
            <td><span class="badge ${user.status === 'active' ? 'bg-success' : 'bg-secondary'}">${ucfirst(user.status)}</span></td>
            <td>${user.last_login ? formatDateTime(user.last_login) : '<span class="text-muted">Never</span>'}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editUser(${user.id})" title="Edit">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                        </svg>
                    </button>
                    <button class="btn btn-outline-warning" onclick="showResetPasswordModal(${user.id})" title="Reset Password">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
                        </svg>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteUser(${user.id})" title="Delete">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                            <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
        `;
    }).join('');
}

/**
 * Create new user
 */
async function createUser() {
    const form = document.getElementById('createUserForm');
    const formData = new FormData(form);

    const data = {
        username: formData.get('username'),
        full_name: formData.get('full_name'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role')
    };

    try {
        const result = await dataManager.apiCall('auth', 'create-user', 'POST', data);
        if (result && result.success) {
            showAlert('success', 'User created successfully');
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('createUserModal')).hide();
            loadUsers();
        } else {
            showAlert('error', (result && result.message) || 'Failed to create user');
        }
    } catch (error) {
        console.error('Error creating user:', error);
        showAlert('error', 'An error occurred while creating user');
    }
}

/**
 * Edit user
 */
function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    currentEditUserId = userId;

    const form = document.getElementById('editUserForm');
    form.querySelector('input[name="user_id"]').value = user.id;
    form.querySelector('input[name="username"]').value = user.username;
    form.querySelector('input[name="full_name"]').value = user.full_name;
    form.querySelector('input[name="email"]').value = user.email;
    form.querySelector('select[name="role"]').value = user.role;
    form.querySelector('select[name="status"]').value = user.status;

    const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
    modal.show();
}

/**
 * Update user
 */
async function updateUser() {
    const form = document.getElementById('editUserForm');
    const formData = new FormData(form);

    const data = {
        user_id: parseInt(formData.get('user_id')),
        username: formData.get('username'),
        full_name: formData.get('full_name'),
        email: formData.get('email'),
        role: formData.get('role'),
        status: formData.get('status')
    };

    try {
        const result = await dataManager.apiCall('auth', 'update-user', 'POST', data);
        if (result && result.success) {
            showAlert('success', 'User updated successfully');
            bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
            loadUsers();
        } else {
            showAlert('error', (result && result.message) || 'Failed to update user');
        }
    } catch (error) {
        console.error('Error updating user:', error);
        showAlert('error', 'An error occurred while updating user');
    }
}

/**
 * Show reset password modal
 */
function showResetPasswordModal(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    currentResetUserId = userId;

    const form = document.getElementById('resetPasswordForm');
    form.querySelector('input[name="user_id"]').value = user.id;
    form.querySelector('input[name="username"]').value = user.username;
    form.querySelector('input[name="new_password"]').value = '';
    form.querySelector('input[name="confirm_password"]').value = '';

    const modal = new bootstrap.Modal(document.getElementById('resetPasswordModal'));
    modal.show();
}

/**
 * Reset user password
 */
async function resetUserPassword() {
    const form = document.getElementById('resetPasswordForm');
    const formData = new FormData(form);

    const newPassword = formData.get('new_password');
    const confirmPassword = formData.get('confirm_password');

    if (newPassword !== confirmPassword) {
        showAlert('error', 'Passwords do not match');
        return;
    }

    const data = {
        user_id: parseInt(formData.get('user_id')),
        new_password: newPassword
    };

    try {
        const result = await dataManager.apiCall('auth', 'reset-password', 'POST', data);
        if (result && result.success) {
            showAlert('success', 'Password reset successfully');
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('resetPasswordModal')).hide();
        } else {
            showAlert('error', (result && result.message) || 'Failed to reset password');
        }
    } catch (error) {
        console.error('Error resetting password:', error);
        showAlert('error', 'An error occurred while resetting password');
    }
}

/**
 * Change own password
 */
async function changeOwnPassword() {
    const form = document.getElementById('changePasswordForm');
    const formData = new FormData(form);

    const newPassword = formData.get('new_password');
    const confirmPassword = formData.get('confirm_password');

    if (newPassword !== confirmPassword) {
        showAlert('error', 'New passwords do not match');
        return;
    }

    const data = {
        current_password: formData.get('current_password'),
        new_password: newPassword,
        confirm_password: confirmPassword
    };

    try {
        const result = await dataManager.apiCall('auth', 'change-password', 'POST', data);
        if (result && result.success) {
            showAlert('success', 'Password changed successfully');
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('changePasswordModal')).hide();
        } else {
            showAlert('error', (result && result.message) || 'Failed to change password');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showAlert('error', 'An error occurred while changing password');
    }
}

/**
 * Delete user
 */
async function deleteUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (!confirm(`Are you sure you want to delete user "${user.username}"?\n\nThis action cannot be undone.`)) {
        return;
    }

    try {
        const result = await dataManager.apiCall('auth', 'delete-user', 'POST', { user_id: userId });
        if (result && result.success) {
            showAlert('success', 'User deleted successfully');
            loadUsers();
        } else {
            showAlert('error', (result && result.message) || 'Failed to delete user');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        showAlert('error', 'An error occurred while deleting user');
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
 * Format date time
 */
function formatDateTime(datetime) {
    const date = new Date(datetime);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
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
