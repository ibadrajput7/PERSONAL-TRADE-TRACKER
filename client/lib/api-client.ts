/**
 * API Client for backend integration
 * Handles all HTTP requests with proper error handling and token management
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  error_code?: string;
  details?: Record<string, any>;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errorCode?: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Get stored access token from localStorage
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

/**
 * Store access token in localStorage
 */
export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('access_token', token);
}

/**
 * Clear all auth data from localStorage
 */
export function clearAuthData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
}

/**
 * Main API fetch function with error handling
 */
async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Prepare headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Add authorization token if available
  const token = getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    console.log(`[API] ${options.method || 'GET'} ${url}`);
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    // Handle different status codes
    if (response.status === 204) {
      // No content
      console.log(`[API] ${response.status} No Content`);
      return { success: true };
    }

    let data: ApiResponse<T>;
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.warn(`[API] Non-JSON response (${contentType}):`, text);
      data = { 
        success: !response.ok, 
        error: text || 'Non-JSON response from server' 
      };
    }

    if (!response.ok) {
      const errorMessage = data.error || `HTTP ${response.status}`;
      console.error(`[API] Error ${response.status}:`, {
        url,
        method: options.method || 'GET',
        status: response.status,
        message: errorMessage,
        details: data.details,
        fullResponse: data,
      });
      
      throw new ApiError(
        response.status,
        errorMessage,
        data.error_code,
        data.details
      );
    }

    console.log(`[API] ${response.status} Success`);
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof TypeError) {
      console.error('[API] Network error:', error);
      throw new ApiError(
        0,
        'Network error. Please check your connection.',
        'NETWORK_ERROR'
      );
    }

    console.error('[API] Unexpected error:', error);
    throw new ApiError(
      500,
      error instanceof Error ? error.message : 'An unexpected error occurred',
      'UNKNOWN_ERROR'
    );
  }
}

/**
 * Authentication API methods
 */
export const authApi = {
  /**
   * Register a new user
   */
  signup: async (data: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse> => {
    return apiFetch('/v1/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Login user and get access token
   */
  login: async (email: string, password: string): Promise<ApiResponse> => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
      },
      body: formData,
    });

    const data: ApiResponse = await response.json();

    if (!response.ok) {
      throw new ApiError(
        response.status,
        data.error || 'Login failed',
        data.error_code,
        data.details
      );
    }

    return data;
  },

  /**
   * Get current user details
   */
  getCurrentUser: async (): Promise<ApiResponse> => {
    return apiFetch('/v1/auth/me');
  },

  /**
   * Logout user
   */
  logout: async (): Promise<ApiResponse> => {
    const response = await apiFetch('/v1/auth/logout', {
      method: 'POST',
    });
    clearAuthData();
    return response;
  },
};

/**
 * Sessions/Accounts API methods
 */
export const sessionsApi = {
  /**
   * Create a new trading account
   */
  create: async (data: {
    name: string;
    description?: string;
    account_type?: string;
    initial_balance?: number;
    account_balance?: number;
  }): Promise<ApiResponse> => {
    return apiFetch('/v1/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get all accounts for the user
   */
  list: async (page: number = 1, pageSize: number = 10): Promise<ApiResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    return apiFetch(`/v1/sessions?${params}`);
  },

  /**
   * Get a specific account by ID
   */
  getById: async (sessionId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}`);
  },

  /**
   * Update an account
   */
  update: async (
    sessionId: number,
    data: {
      name?: string;
      description?: string;
      status?: string;
      account_type?: string;
      current_balance?: number;
      account_balance?: number;
    }
  ): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an account
   */
  delete: async (sessionId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Checklist API methods
 */
export const checklistApi = {
  /**
   * Create a new checklist item
   */
  createItem: async (
    sessionId: number,
    data: { text: string; importance?: string; is_active?: boolean }
  ): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/checklist/items`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get all checklist items for a session
   */
  listItems: async (sessionId: number): Promise<ApiResponse> => {
    const response = await apiFetch(`/v1/sessions/${sessionId}/checklist/items`);
    // Backend returns raw array, wrap it in ApiResponse format
    if (Array.isArray(response)) {
      return { success: true, data: response };
    }
    return response;
  },

  /**
   * Get a specific checklist item
   */
  getItem: async (sessionId: number, itemId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/checklist/items/${itemId}`);
  },

  /**
   * Update a checklist item
   */
  updateItem: async (
    sessionId: number,
    itemId: number,
    data: Partial<{ text: string; importance: string; is_active: boolean }>
  ): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/checklist/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a checklist item
   */
  deleteItem: async (sessionId: number, itemId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/checklist/items/${itemId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Playbook API methods
 */
export const playbookApi = {
  /**
   * Create a new playbook setup
   */
  createSetup: async (
    sessionId: number,
    data: {
      name: string;
      market_condition: string;
      timeframe: string;
      session: string;
      target_rr: number;
      historical_win_rate?: number;
      entry_rules: string;
      invalidation: string;
    }
  ): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/playbook/setups`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get all playbook setups for a session
   */
listSetups: async (sessionId: number): Promise<ApiResponse> => {
    const response = await apiFetch(`/v1/sessions/${sessionId}/playbook/setups`);
    if (Array.isArray(response)) {
      return { success: true, data: response };
    }
    return response;
  },

  /**
   * Get a specific playbook setup
   */
  getSetup: async (sessionId: number, setupId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/playbook/setups/${setupId}`);
  },

  /**
   * Update a playbook setup
   */
  updateSetup: async (
    sessionId: number,
    setupId: number,
    data: Partial<{
      name: string;
      market_condition: string;
      timeframe: string;
      session: string;
      target_rr: number;
      historical_win_rate: number;
      entry_rules: string;
      invalidation: string;
    }>
  ): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/playbook/setups/${setupId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a playbook setup
   */
  deleteSetup: async (sessionId: number, setupId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/sessions/${sessionId}/playbook/setups/${setupId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Missed Trades API methods
 */
export const missedTradesApi = {
  /**
   * Create a new missed trade entry for a trading session
   */
  create: async (sessionId: number, data: {
    pair: string
    date: string
    direction: 'Long' | 'Short'
    strategy: string
    session?: string
    entry?: number
    sl?: number
    tp?: number
    emotional_state?: string
    reason: string
    notes?: string
    screenshot?: string
  }): Promise<ApiResponse> => {
    const response = await apiFetch(`/v1/missed-trades/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    if (response && !response.success && (response as any).id) {
      return { success: true, data: response }
    }
    return response
  },


  /**
   * Get all missed trades for a trading session
   */
  list: async (sessionId: number, limit = 100, offset = 0): Promise<ApiResponse> => {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    })
    const response = await apiFetch(`/v1/missed-trades/${sessionId}?${params}`)
    if (Array.isArray(response)) {
      return { success: true, data: response }
    }
    return response
  },

  /**
   * Get a specific missed trade
   */
  getById: async (missedTradeId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/missed-trades/${missedTradeId}`);
  },

  /**
   * Confirm the outcome of a missed trade
   */
  confirmOutcome: async (
    missedTradeId: number,
    data: {
      outcome: 'Hit TP' | 'Hit SL' | "Didn't trigger" | 'Still pending'
      actual_r?: number
    }
  ): Promise<ApiResponse> => {
    const response = await apiFetch(`/v1/missed-trades/${missedTradeId}/confirm-outcome`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    if (response && !response.success && (response as any).id) {
      return { success: true, data: response }
    }
    return response
  },
  /**
   * Delete a missed trade
   */
  delete: async (missedTradeId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/missed-trades/${missedTradeId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get statistics on why trades were missed in a session
   */
  getReasonStats: async (sessionId: number): Promise<ApiResponse> => {
    return apiFetch(`/v1/missed-trades/${sessionId}/stats/reasons`);
  },
};

export default {
  authApi,
  sessionsApi,
  checklistApi,
  playbookApi,
  missedTradesApi,
  setAccessToken,
  getAccessToken,
  clearAuthData,
  ApiError,
};
