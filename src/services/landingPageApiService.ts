// Landing Page API Service - TypeScript version
// File: src/services/landingPageApiService.ts

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface DashboardStats {
  students: number;
  colleges: number;
  scholarships: number;
  courses: number;
  successRate: number;
}

interface FeaturedContent {
  courses: any[];
  colleges: any[];
  scholarships: any[];
}

class LandingPageAPIService {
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

  // User Authentication APIs
  async signup(userData: any) {
    try {
      const response = await this.makeRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      return response;
    } catch (error: any) {
      throw new Error(`Signup failed: ${error.message}`);
    }
  }

  async login(credentials: { email: string; password: string }) {
    try {
      const response = await this.makeRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      return response;
    } catch (error: any) {
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  // Stats and Analytics APIs
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Get stats from multiple endpoints
      const [collegesRes, scholarshipsRes, coursesRes] = await Promise.all([
        this.makeRequest('/colleges'),
        this.makeRequest('/scholarships'),
        this.makeRequest('/courses')
      ]);

      return {
        students: 10000, // This would come from a users endpoint
        colleges: collegesRes.colleges?.length || 0,
        scholarships: scholarshipsRes.scholarships?.length || 0,
        courses: coursesRes.courses?.length || 0,
        successRate: 95
      };
    } catch (error) {
      console.error('Error loading stats:', error);
      // Return default stats if API fails
      return {
        students: 10000,
        colleges: 500,
        scholarships: 1000,
        courses: 2000,
        successRate: 95
      };
    }
  }

  // Featured Content APIs
  async getFeaturedCourses(limit: number = 6) {
    try {
      const response = await this.makeRequest(`/courses/popular`);
      return {
        courses: response.courses?.slice(0, limit) || []
      };
    } catch (error) {
      console.error('Error loading featured courses:', error);
      return { courses: [] };
    }
  }

  async getFeaturedColleges(limit: number = 6) {
    try {
      const response = await this.makeRequest('/colleges');
      return {
        colleges: response.colleges?.slice(0, limit) || []
      };
    } catch (error) {
      console.error('Error loading featured colleges:', error);
      return { colleges: [] };
    }
  }

  async getFeaturedScholarships(limit: number = 6) {
    try {
      const response = await this.makeRequest('/scholarships/high-value');
      return {
        scholarships: response.scholarships?.slice(0, limit) || []
      };
    } catch (error) {
      console.error('Error loading featured scholarships:', error);
      return { scholarships: [] };
    }
  }

  // Search APIs
  async searchAll(query: string): Promise<FeaturedContent> {
    try {
      const [coursesRes, collegesRes, scholarshipsRes] = await Promise.all([
        this.makeRequest(`/courses/search?query=${encodeURIComponent(query)}`),
        this.makeRequest(`/colleges/search?query=${encodeURIComponent(query)}`),
        this.makeRequest(`/scholarships/search?query=${encodeURIComponent(query)}`)
      ]);

      return {
        courses: coursesRes.courses || [],
        colleges: collegesRes.colleges || [],
        scholarships: scholarshipsRes.scholarships || []
      };
    } catch (error) {
      console.error('Error searching:', error);
      return {
        courses: [],
        colleges: [],
        scholarships: []
      };
    }
  }

  // Newsletter/Contact APIs
  async subscribeNewsletter(email: string, userType: string = 'student') {
    try {
      const response = await this.makeRequest('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email, userType }),
      });
      return response;
    } catch (error: any) {
      throw new Error(`Newsletter subscription failed: ${error.message}`);
    }
  }

  async contactUs(contactData: any) {
    try {
      const response = await this.makeRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(contactData),
      });
      return response;
    } catch (error: any) {
      throw new Error(`Contact form submission failed: ${error.message}`);
    }
  }

  // Analytics APIs
  async trackPageView(page: string, userType?: string) {
    try {
      await this.makeRequest('/analytics/pageview', {
        method: 'POST',
        body: JSON.stringify({ page, userType, timestamp: new Date().toISOString() }),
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

  // Utility methods
  async checkServerHealth(): Promise<boolean> {
    try {
      const response = await this.makeRequest('/health');
      return response.status === 'ok';
    } catch (error) {
      return false;
    }
  }
}

// Create and export a singleton instance
const landingPageAPIService = new LandingPageAPIService();
export default landingPageAPIService;
