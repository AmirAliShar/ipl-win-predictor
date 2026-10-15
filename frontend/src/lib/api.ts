import type {
  MatchPredictionRequest,
  MatchPredictionResponse,
  MetadataResponse,
  ModelInfoResponse,
  HistoryItem,
  HealthStatus
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    try {
      const res = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(options?.headers || {})
        },
        ...options,
      });

      if (!res.ok) {
        let errorDetail = `Request failed with status ${res.status}`;
        try {
          const errorData = await res.json();
          if (errorData.detail) {
            errorDetail = typeof errorData.detail === 'string'
              ? errorData.detail
              : JSON.stringify(errorData.detail);
          }
        } catch {
          // Ignore JSON parse error on non-JSON response
        }
        throw new Error(errorDetail);
      }

      return (await res.json()) as T;
    } catch (err: any) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        throw new Error(`Cannot connect to FastAPI backend at ${this.baseUrl}. Please verify the backend server is running.`);
      }
      throw err;
    }
  }

  async checkHealth(): Promise<HealthStatus> {
    return this.request<HealthStatus>('/api/health');
  }

  async getMetadata(): Promise<MetadataResponse> {
    return this.request<MetadataResponse>('/api/metadata');
  }

  async getModelInfo(): Promise<ModelInfoResponse> {
    return this.request<ModelInfoResponse>('/api/model-info');
  }

  async predictMatch(payload: MatchPredictionRequest): Promise<MatchPredictionResponse> {
    return this.request<MatchPredictionResponse>('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getHistory(): Promise<HistoryItem[]> {
    return this.request<HistoryItem[]>('/api/history');
  }

  async clearHistory(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/api/history', {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
