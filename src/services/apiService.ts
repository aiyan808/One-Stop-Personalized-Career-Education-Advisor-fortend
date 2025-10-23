// Frontend API Service - TypeScript version
// File: src/services/apiService.ts

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class APIService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Generic API call method
  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // College API methods
  async getAllColleges() {
    return this.makeRequest('/colleges');
  }

  async getCollegeById(id: string) {
    return this.makeRequest(`/colleges/${id}`);
  }

  async searchColleges(params: Record<string, string> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.makeRequest(`/colleges/search?${queryString}`);
  }

  async getCollegesByState(state: string) {
    return this.makeRequest(`/colleges/state/${state}`);
  }

  // Course API methods
  async getAllCourses() {
    return this.makeRequest('/courses');
  }

  async getCourseById(id: string) {
    return this.makeRequest(`/courses/${id}`);
  }

  async searchCourses(params: Record<string, string> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.makeRequest(`/courses/search?${queryString}`);
  }

  async getPopularCourses() {
    return this.makeRequest('/courses/popular');
  }

  async getCoursesByCategory(category: string) {
    return this.makeRequest(`/courses/category/${category}`);
  }

  async getCoursesByDuration(duration: string) {
    return this.makeRequest(`/courses/duration/${duration}`);
  }

  // Scholarship API methods
  async getAllScholarships() {
    return this.makeRequest('/scholarships');
  }

  async getScholarshipById(id: string) {
    return this.makeRequest(`/scholarships/${id}`);
  }

  async searchScholarships(params: Record<string, string> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.makeRequest(`/scholarships/search?${queryString}`);
  }

  async getHighValueScholarships() {
    return this.makeRequest('/scholarships/high-value');
  }

  async getScholarshipsExpiringSoon() {
    return this.makeRequest('/scholarships/expiring-soon');
  }

  async getScholarshipsByEligibility(eligibility: string) {
    return this.makeRequest(`/scholarships/eligibility/${eligibility}`);
  }

  async getScholarshipsByAmount(minAmount?: number, maxAmount?: number) {
    const params: Record<string, string> = {};
    if (minAmount) params.minAmount = minAmount.toString();
    if (maxAmount) params.maxAmount = maxAmount.toString();
    const queryString = new URLSearchParams(params).toString();
    return this.makeRequest(`/scholarships/amount?${queryString}`);
  }

  // Recommendation API methods
  async getRecommendations(profile: any) {
    return this.makeRequest('/recommend', {
      method: 'POST',
      body: JSON.stringify({ profile }),
    });
  }

  // Chat API methods
  async sendChatMessage(message: string) {
    return this.makeRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  // Auth API methods
  async signup(userData: any) {
    return this.makeRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }) {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  // Analytics API methods
  async trackPageView(page: string, userType?: string) {
    try {
      await this.makeRequest('/analytics/pageview', {
        method: 'POST',
        body: JSON.stringify({ 
          page, 
          userType, 
          timestamp: new Date().toISOString() 
        }),
      });
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  }

  async trackEvent(event: string, data: Record<string, any> = {}) {
    try {
      await this.makeRequest('/analytics/event', {
        method: 'POST',
        body: JSON.stringify({ 
          event, 
          data, 
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href
        }),
      });
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }

  // Newsletter API methods
  async subscribeNewsletter(email: string, userType: string = 'student') {
    return this.makeRequest('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email, userType }),
    });
  }

  // Health check
  async checkServerHealth() {
    try {
      const response = await this.makeRequest('/health');
      return response.status === 'ok';
    } catch (error) {
      return false;
    }
  }
}

// Create and export a singleton instance
const apiService = new APIService();
export default apiService;
