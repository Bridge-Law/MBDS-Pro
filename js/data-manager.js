/**
 * Data Manager
 * Handles API calls and data persistence
 */

class DataManager {
    constructor() {
        this.baseUrl = '../api';
    }

    /**
     * Generic API call
     */
    async apiCall(endpoint, action, method = 'GET', data = null) {
        const url = `${this.baseUrl}/${endpoint}.php?action=${action}`;

        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        };

        if (data && method !== 'GET') {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);

            // Handle unauthorized centrally
            if (response.status === 401) {
                // Session expired or unauthorized - redirect to login
                window.location.href = 'index.php';
                return null;
            }

            const contentType = response.headers.get('content-type') || '';
            let result = null;
            if (contentType.includes('application/json')) {
                result = await response.json();
            } else {
                // Non-JSON response
                const text = await response.text();
                throw new Error('Unexpected response: ' + text);
            }

            if (!response.ok) {
                // Normalize error throwing so callers can handle uniformly
                const err = new Error(result.error || 'API error');
                err.status = response.status;
                err.payload = result;
                throw err;
            }

            return result;
        } catch (error) {
            console.error('API call error:', error);
            throw error;
        }
    }

    /**
     * Authentication methods
     */
    async login(username, password) {
        return await this.apiCall('auth', 'login', 'POST', { username, password });
    }

    async logout() {
        return await this.apiCall('auth', 'logout', 'POST');
    }

    async checkSession() {
        return await this.apiCall('auth', 'check', 'GET');
    }

    async getCurrentUser() {
        return await this.apiCall('auth', 'user', 'GET');
    }

    /**
     * Case methods
     */
    async getCases() {
        return await this.apiCall('cases', 'list', 'GET');
    }

    async getCase(caseId) {
        return await this.apiCall('cases', `get&id=${caseId}`, 'GET');
    }

    async createCase(caseData) {
        return await this.apiCall('cases', 'create', 'POST', caseData);
    }

    async updateCase(caseData) {
        return await this.apiCall('cases', 'update', 'POST', caseData);
    }

    async deleteCase(caseId) {
        return await this.apiCall('cases', 'delete', 'POST', { id: caseId });
    }

    async searchCases(query, status = '') {
        let url = `search&q=${encodeURIComponent(query)}`;
        if (status) {
            url += `&status=${status}`;
        }
        return await this.apiCall('cases', url, 'GET');
    }

    async getCaseStats() {
        return await this.apiCall('cases', 'stats', 'GET');
    }

    /**
     * Draft methods
     */
    async getDrafts(caseId) {
        return await this.apiCall('drafts', `list&case_id=${caseId}`, 'GET');
    }

    async getLatestDraft(caseId) {
        return await this.apiCall('drafts', `latest&case_id=${caseId}`, 'GET');
    }

    async getDraft(draftId) {
        return await this.apiCall('drafts', `get&id=${draftId}`, 'GET');
    }

    async saveDraft(caseId, draftName, data) {
        return await this.apiCall('drafts', 'save', 'POST', {
            case_id: caseId,
            draft_name: draftName,
            data: data
        });
    }

    async finalizeDraft(draftId) {
        return await this.apiCall('drafts', 'finalize', 'POST', { id: draftId });
    }

    async deleteDraft(draftId) {
        return await this.apiCall('drafts', 'delete', 'POST', { id: draftId });
    }

    async exportDraft(draftId) {
        window.location.href = `${this.baseUrl}/drafts.php?action=export&id=${draftId}`;
    }

    /**
     * Calculation methods
     */
    async calculate(data) {
        return await this.apiCall('calculations', 'calculate', 'POST', data);
    }

    async getSummary(data) {
        return await this.apiCall('calculations', 'summary', 'POST', data);
    }

    async validateCalculation(data) {
        return await this.apiCall('calculations', 'validate', 'POST', data);
    }

    /**
     * Local storage methods
     */
    setLocalData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    getLocalData(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    }

    removeLocalData(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage:', error);
        }
    }

    /**
     * Session storage methods
     */
    setSessionData(key, data) {
        try {
            sessionStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to sessionStorage:', error);
        }
    }

    getSessionData(key) {
        try {
            const data = sessionStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from sessionStorage:', error);
            return null;
        }
    }

    removeSessionData(key) {
        try {
            sessionStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from sessionStorage:', error);
        }
    }
}

// Export for use in other scripts
window.DataManager = DataManager;
