import { useEffect, useState } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  TrendingUp, 
  FileText, 
  MessageCircle, 
  LogOut, 
  Award, 
  Search, 
  Bell, 
  Star, 
  Heart, 
  BarChart3, 
  Clock, 
  MapPin, 
  ChevronDown,
  Menu,
  X,
  Bookmark,
  Share2,
  Target,
  Zap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, College, CareerPath, Resource } from '../lib/supabase';
import apiService from '../services/apiService';

type Page = 'dashboard' | 'courses' | 'colleges' | 'careers' | 'resources' | 'chat';

export default function StudentDashboard() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const { profile, signOut } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [careers, setCareers] = useState<CareerPath[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [notifications] = useState([
    { id: 1, message: 'New scholarship opportunities available', type: 'info', time: '2 hours ago' },
    { id: 2, message: 'JEE Main 2024 registration opens tomorrow', type: 'alert', time: '1 day ago' },
    { id: 3, message: 'Your saved course has new updates', type: 'success', time: '3 days ago' }
  ]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load data using API endpoints
      const [coursesRes, collegesRes, careersRes, resourcesRes] = await Promise.all([
        apiService.getPopularCourses(),
        apiService.getAllColleges(),
        // For careers and resources, we'll use the existing Supabase calls for now
        // You can create similar API endpoints for these if needed
        loadCareersData(),
        loadResourcesData()
      ]);

      if (coursesRes.courses) setCourses(coursesRes.courses.slice(0, 8));
      if (collegesRes.colleges) setColleges(collegesRes.colleges.slice(0, 8));
      if (careersRes) setCareers(careersRes.slice(0, 8));
      if (resourcesRes) setResources(resourcesRes.slice(0, 8));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper functions for data that doesn't have API endpoints yet
  const loadCareersData = async () => {
    try {
      const { data } = await supabase.from('career_paths').select('*').eq('demand_trend', 'high').limit(8);
      return data || [];
    } catch (error) {
      console.error('Error loading careers:', error);
      return [];
    }
  };

  const loadResourcesData = async () => {
    try {
      const { data } = await supabase.from('resources').select('*').eq('is_free', true).limit(8);
      return data || [];
    } catch (error) {
      console.error('Error loading resources:', error);
      return [];
    }
  };

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  const handleGlobalSearch = async () => {
    if (!globalSearch.trim()) return;

    try {
      // Search across different categories using API
      const [coursesResults, collegesResults, scholarshipsResults] = await Promise.all([
        apiService.searchCourses({ query: globalSearch }),
        apiService.searchColleges({ query: globalSearch }),
        apiService.searchScholarships({ query: globalSearch })
      ]);

      // You can implement a search results page or show results in a modal
      console.log('Search results:', {
        courses: coursesResults.courses,
        colleges: collegesResults.colleges,
        scholarships: scholarshipsResults.scholarships
      });
    } catch (error) {
      console.error('Search failed:', error);
    }
  };


  const renderDashboard = () => (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 rounded-3xl p-8 text-white relative overflow-hidden animate-slideInUp">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="animate-slideInLeft">
              <h2 className="text-4xl font-bold mb-2 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>Welcome back, {profile?.full_name}! 👋</h2>
              <p className="text-indigo-100 text-lg animate-fadeInUp" style={{ animationDelay: '0.4s' }}>Let's continue your journey to finding the perfect career path.</p>
            </div>
            <div className="hidden lg:block animate-bounceIn" style={{ animationDelay: '0.6s' }}>
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300">
                <Target className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/5 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp group" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-200 transition-all duration-300">
              <BookOpen className="w-6 h-6 text-blue-600 group-hover:animate-bounce" />
            </div>
            <span className="text-2xl font-bold text-blue-600 group-hover:scale-110 transition-transform duration-300">{courses.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors duration-300">Courses Available</h3>
          <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Explore diverse learning paths</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp group" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:bg-green-200 transition-all duration-300">
              <GraduationCap className="w-6 h-6 text-green-600 group-hover:animate-bounce" />
            </div>
            <span className="text-2xl font-bold text-green-600 group-hover:scale-110 transition-transform duration-300">{colleges.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-green-600 transition-colors duration-300">Colleges Listed</h3>
          <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Find your perfect institution</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp group" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:bg-purple-200 transition-all duration-300">
              <TrendingUp className="w-6 h-6 text-purple-600 group-hover:animate-bounce" />
            </div>
            <span className="text-2xl font-bold text-purple-600 group-hover:scale-110 transition-transform duration-300">{careers.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-purple-600 transition-colors duration-300">Career Paths</h3>
          <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Discover high-demand careers</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp group" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:bg-orange-200 transition-all duration-300">
              <Zap className="w-6 h-6 text-orange-600 group-hover:animate-bounce" />
            </div>
            <span className="text-2xl font-bold text-orange-600 group-hover:scale-110 transition-transform duration-300">24/7</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors duration-300">AI Support</h3>
          <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Get instant guidance anytime</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-slideInUp" style={{ animationDelay: '0.5s' }}>
        <h3 className="text-2xl font-bold mb-6 text-gray-900 animate-fadeInUp" style={{ animationDelay: '0.6s' }}>Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setCurrentPage('courses')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 hover:scale-105 hover:shadow-lg transition-all duration-300 text-left animate-slideInUp"
            style={{ animationDelay: '0.7s' }}
          >
            <div className="w-12 h-12 bg-blue-100 group-hover:bg-blue-200 group-hover:scale-110 rounded-xl flex items-center justify-center mb-4 transition-all duration-300">
              <BookOpen className="w-6 h-6 text-blue-600 group-hover:animate-bounce" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Explore Courses</h4>
            <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Browse {courses.length}+ courses across various fields</p>
          </button>

          <button
            onClick={() => setCurrentPage('colleges')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-green-200 hover:bg-green-50 hover:scale-105 hover:shadow-lg transition-all duration-300 text-left animate-slideInUp"
            style={{ animationDelay: '0.8s' }}
          >
            <div className="w-12 h-12 bg-green-100 group-hover:bg-green-200 group-hover:scale-110 rounded-xl flex items-center justify-center mb-4 transition-all duration-300">
              <GraduationCap className="w-6 h-6 text-green-600 group-hover:animate-bounce" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-green-600 transition-colors duration-300">Find Colleges</h4>
            <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Search {colleges.length}+ institutions nationwide</p>
          </button>

          <button
            onClick={() => setCurrentPage('careers')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-purple-200 hover:bg-purple-50 hover:scale-105 hover:shadow-lg transition-all duration-300 text-left animate-slideInUp"
            style={{ animationDelay: '0.9s' }}
          >
            <div className="w-12 h-12 bg-purple-100 group-hover:bg-purple-200 group-hover:scale-110 rounded-xl flex items-center justify-center mb-4 transition-all duration-300">
              <TrendingUp className="w-6 h-6 text-purple-600 group-hover:animate-bounce" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-purple-600 transition-colors duration-300">Career Roadmaps</h4>
            <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Explore trending career paths</p>
          </button>

          <button
            onClick={() => setCurrentPage('chat')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-orange-200 hover:bg-orange-50 hover:scale-105 hover:shadow-lg transition-all duration-300 text-left animate-slideInUp"
            style={{ animationDelay: '1.0s' }}
          >
            <div className="w-12 h-12 bg-orange-100 group-hover:bg-orange-200 group-hover:scale-110 rounded-xl flex items-center justify-center mb-4 transition-all duration-300">
              <MessageCircle className="w-6 h-6 text-orange-600 group-hover:animate-bounce" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-orange-600 transition-colors duration-300">AI Mentor</h4>
            <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">Get personalized career guidance</p>
          </button>
        </div>
      </div>

      {/* Featured Courses */}
      <div className="animate-slideInUp" style={{ animationDelay: '1.1s' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900 animate-fadeInUp" style={{ animationDelay: '1.2s' }}>Featured Courses</h3>
          <button 
            onClick={() => setCurrentPage('courses')}
            className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2 hover:scale-105 transition-all duration-300 group animate-fadeInUp"
            style={{ animationDelay: '1.3s' }}
          >
            View All <ChevronDown className="w-4 h-4 rotate-[-90deg] group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {courses.slice(0, 4).map((course, index) => (
            <div key={course.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp" style={{ animationDelay: `${1.4 + index * 0.1}s` }}>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">{course.title}</h4>
                    <span className="inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium group-hover:bg-blue-200 transition-colors duration-300">
                      {course.category}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleFavorite(course.id)}
                    className="p-2 rounded-lg hover:bg-gray-100 hover:scale-110 transition-all duration-300"
                  >
                    <Heart className={`w-5 h-5 ${favorites.has(course.id) ? 'text-red-500 fill-current animate-pulse' : 'text-gray-400 group-hover:text-red-400'} transition-all duration-300`} />
                  </button>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2 group-hover:text-gray-700 transition-colors duration-300">{course.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-500 group-hover:text-gray-600 transition-colors duration-300">
                    <Clock className="w-4 h-4 mr-1 group-hover:animate-spin" />
                    {course.duration_years} years
                  </div>
                  <div className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 group-hover:scale-110 transition-all duration-300">
                    ₹{(course.average_fees / 100000).toFixed(1)}L
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 hover:scale-105 transition-all duration-300 font-medium text-sm group">
                    <span className="group-hover:animate-pulse">Learn More</span>
                  </button>
                  <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:scale-110 transition-all duration-300 group">
                    <Share2 className="w-4 h-4 text-gray-600 group-hover:text-blue-600 group-hover:animate-bounce" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* High-Demand Careers */}
      <div className="animate-slideInUp" style={{ animationDelay: '1.8s' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900 animate-fadeInUp" style={{ animationDelay: '1.9s' }}>High-Demand Careers</h3>
          <button 
            onClick={() => setCurrentPage('careers')}
            className="text-green-600 hover:text-green-700 font-medium flex items-center gap-2 hover:scale-105 transition-all duration-300 group animate-fadeInUp"
            style={{ animationDelay: '2.0s' }}
          >
            View All <ChevronDown className="w-4 h-4 rotate-[-90deg] group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {careers.slice(0, 3).map((career, index) => (
            <div key={career.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 group animate-slideInUp" style={{ animationDelay: `${2.1 + index * 0.1}s` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">{career.title}</h4>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium group-hover:scale-105 transition-all duration-300 ${
                    career.demand_trend === 'high' ? 'bg-green-100 text-green-700 group-hover:bg-green-200' :
                    career.demand_trend === 'medium' ? 'bg-yellow-100 text-yellow-700 group-hover:bg-yellow-200' :
                    'bg-red-100 text-red-700 group-hover:bg-red-200'
                  }`}>
                    {career.demand_trend.toUpperCase()} DEMAND
                  </span>
                </div>
                <button
                  onClick={() => toggleFavorite(career.id)}
                  className="p-2 rounded-lg hover:bg-gray-100 hover:scale-110 transition-all duration-300"
                >
                  <Heart className={`w-5 h-5 ${favorites.has(career.id) ? 'text-red-500 fill-current animate-pulse' : 'text-gray-400 group-hover:text-red-400'} transition-all duration-300`} />
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 group-hover:text-gray-700 transition-colors duration-300">{career.description}</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center group-hover:bg-gray-50 p-2 rounded-lg transition-all duration-300">
                  <span className="text-sm text-gray-500 group-hover:text-gray-600 transition-colors duration-300">Growth Rate</span>
                  <span className="text-sm font-semibold text-green-600 group-hover:text-green-700 group-hover:scale-110 transition-all duration-300">{career.job_growth_rate}%</span>
                </div>
                <div className="flex justify-between items-center group-hover:bg-gray-50 p-2 rounded-lg transition-all duration-300">
                  <span className="text-sm text-gray-500 group-hover:text-gray-600 transition-colors duration-300">Salary Range</span>
                  <span className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 group-hover:scale-110 transition-all duration-300">
                    ₹{(career.avg_salary_range.min / 100000).toFixed(1)}L - ₹{(career.avg_salary_range.max / 100000).toFixed(1)}L
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-all duration-500 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0 backdrop-blur-sm' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">CareerGuide</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3, color: 'blue' },
              { id: 'courses', label: 'Courses', icon: BookOpen, color: 'green' },
              { id: 'colleges', label: 'Colleges', icon: GraduationCap, color: 'purple' },
              { id: 'careers', label: 'Careers', icon: TrendingUp, color: 'orange' },
              { id: 'resources', label: 'Resources', icon: FileText, color: 'teal' },
              { id: 'chat', label: 'AI Mentor', icon: MessageCircle, color: 'pink' },
            ].map((item, index) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id as Page);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 group animate-slideInLeft ${
                    isActive
                      ? `bg-${item.color}-100 text-${item.color}-700 border-r-2 border-${item.color}-600 shadow-lg`
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 hover:shadow-md'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <Icon className={`w-5 h-5 group-hover:scale-110 transition-transform duration-300 ${isActive ? 'animate-bounce' : ''}`} />
                  <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>
              
              {/* Global Search */}
              <div className="relative max-w-md w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search courses, colleges, careers..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleGlobalSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
                  <Bell className="w-5 h-5 text-gray-600" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                  )}
                </button>
              </div>

              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {profile?.full_name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500">Student</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center animate-fadeIn">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 animate-pulse">Loading your dashboard...</p>
              </div>
            </div>
          ) : (
            <div className="animate-fadeIn">
              {currentPage === 'dashboard' && <div className="animate-slideInUp">{renderDashboard()}</div>}
              {currentPage === 'courses' && <div className="animate-slideInUp"><CoursesPage courses={courses} favorites={favorites} toggleFavorite={toggleFavorite} /></div>}
              {currentPage === 'colleges' && <div className="animate-slideInUp"><CollegesPage colleges={colleges} favorites={favorites} toggleFavorite={toggleFavorite} /></div>}
              {currentPage === 'careers' && <div className="animate-slideInUp"><CareersPage careers={careers} favorites={favorites} toggleFavorite={toggleFavorite} /></div>}
              {currentPage === 'resources' && <div className="animate-slideInUp"><ResourcesPage resources={resources} /></div>}
              {currentPage === 'chat' && <div className="animate-slideInUp"><ChatPage /></div>}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden animate-fadeIn backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

function CoursesPage({ courses, favorites, toggleFavorite }: { courses: Course[]; favorites: Set<string>; toggleFavorite: (id: string) => void }) {
  const [filter, setFilter] = useState('all');
  const [allCourses, setAllCourses] = useState<Course[]>(courses);
  const [sortBy, setSortBy] = useState('popularity');

  useEffect(() => {
    loadAllCourses();
  }, [filter]);

  const loadAllCourses = async () => {
    let query = supabase.from('courses').select('*');
    if (filter !== 'all') {
      query = query.eq('category', filter);
    }
    const { data } = await query;
    if (data) setAllCourses(data);
  };

  const categories = ['all', 'Engineering', 'Medical', 'Commerce', 'Arts', 'Science', 'Management'];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 animate-slideInUp">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>Explore Courses</h2>
          <p className="text-gray-600 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>Discover courses that match your interests and career goals</p>
        </div>
        <div className="flex items-center gap-4 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:scale-105 transition-all duration-300"
          >
            <option value="popularity">Sort by Popularity</option>
            <option value="fees">Sort by Fees</option>
            <option value="duration">Sort by Duration</option>
          </select>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-slideInUp" style={{ animationDelay: '0.4s' }}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 animate-fadeInUp" style={{ animationDelay: '0.5s' }}>Filter by Category</h3>
        <div className="flex gap-3 flex-wrap">
          {categories.map((cat, index) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium hover:scale-105 animate-slideInUp ${
                filter === cat 
                  ? 'bg-blue-600 text-white shadow-lg hover:shadow-xl' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
              }`}
              style={{ animationDelay: `${0.6 + index * 0.1}s` }}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {allCourses.map((course, index) => (
          <div key={course.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:scale-105 transition-all duration-300 animate-slideInUp" style={{ animationDelay: `${0.8 + index * 0.1}s` }}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">{course.title}</h4>
                  <span className="inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium group-hover:bg-blue-200 transition-colors duration-300">
                    {course.category}
                  </span>
                </div>
                <button
                  onClick={() => toggleFavorite(course.id)}
                  className="p-2 rounded-lg hover:bg-gray-100 hover:scale-110 transition-all duration-300"
                >
                  <Heart className={`w-5 h-5 ${favorites.has(course.id) ? 'text-red-500 fill-current animate-pulse' : 'text-gray-400 group-hover:text-red-400'} transition-all duration-300`} />
                </button>
              </div>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-3 group-hover:text-gray-700 transition-colors duration-300">{course.description}</p>
              
              {course.skills_required && course.skills_required.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-700 font-medium mb-2 group-hover:text-gray-800 transition-colors duration-300">Key Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {course.skills_required.slice(0, 3).map((skill, i) => (
                      <span key={i} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full group-hover:bg-gray-200 transition-colors duration-300">
                        {skill}
                      </span>
                    ))}
                    {course.skills_required.length > 3 && (
                      <span className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors duration-300">+{course.skills_required.length - 3} more</span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-sm text-gray-500 group-hover:text-gray-600 transition-colors duration-300">
                  <Clock className="w-4 h-4 mr-1 group-hover:animate-spin" />
                  {course.duration_years} years
                </div>
                <div className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 group-hover:scale-110 transition-all duration-300">
                  ₹{(course.average_fees / 100000).toFixed(1)}L
                </div>
              </div>
              
              <div className="flex gap-2">
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 hover:scale-105 transition-all duration-300 font-medium text-sm group">
                  <span className="group-hover:animate-pulse">Learn More</span>
                </button>
                <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:scale-110 transition-all duration-300 group">
                  <Share2 className="w-4 h-4 text-gray-600 group-hover:text-blue-600 group-hover:animate-bounce" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CollegesPage({ colleges, favorites, toggleFavorite }: { colleges: College[]; favorites: Set<string>; toggleFavorite: (id: string) => void }) {
  const [filter, setFilter] = useState('all');
  const [allColleges, setAllColleges] = useState<College[]>(colleges);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadAllColleges();
  }, [filter]);

  const loadAllColleges = async () => {
    let query = supabase.from('colleges').select('*');
    if (filter !== 'all') {
      query = query.eq('type', filter);
    }
    const { data } = await query.order('rating', { ascending: false });
    if (data) setAllColleges(data);
  };

  const filteredColleges = allColleges.filter((college) =>
    college.name.toLowerCase().includes(search.toLowerCase()) ||
    college.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Find Colleges</h2>
          <p className="text-gray-600">Discover institutions that match your academic goals and preferences</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by college name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Type</h3>
          <div className="flex gap-3 flex-wrap">
            {['all', 'government', 'private', 'deemed'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-6 py-3 rounded-xl transition-all duration-200 font-medium ${
                  filter === type 
                    ? 'bg-green-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Colleges Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredColleges.map((college) => (
          <div key={college.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-green-600 transition-colors">{college.name}</h4>
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="w-4 h-4 mr-1" />
                      {college.location}, {college.state}
                    </div>
                    {college.rating && (
                      <div className="flex items-center bg-yellow-100 text-yellow-700 text-sm px-3 py-1 rounded-full">
                        <Star className="w-4 h-4 mr-1 fill-current" />
                        {college.rating}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => toggleFavorite(college.id)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Heart className={`w-5 h-5 ${favorites.has(college.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
                </button>
              </div>
              
              <p className="text-gray-600 text-sm mb-4">{college.affiliation}</p>
              
              {college.facilities && college.facilities.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-700 font-medium mb-2">Key Facilities:</p>
                  <div className="flex flex-wrap gap-2">
                    {college.facilities.slice(0, 4).map((facility, i) => (
                      <span key={i} className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
                        {facility}
                      </span>
                    ))}
                    {college.facilities.length > 4 && (
                      <span className="text-xs text-gray-500">+{college.facilities.length - 4} more</span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm">
                  View Details
                </button>
                <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Share2 className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Bookmark className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CareersPage({ careers, favorites, toggleFavorite }: { careers: CareerPath[]; favorites: Set<string>; toggleFavorite: (id: string) => void }) {
  const [allCareers, setAllCareers] = useState<CareerPath[]>(careers);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadAllCareers();
  }, [filter]);

  const loadAllCareers = async () => {
    let query = supabase.from('career_paths').select('*');
    if (filter !== 'all') {
      query = query.eq('category', filter);
    }
    const { data } = await query;
    if (data) setAllCareers(data);
  };

  const categories = ['all', 'Technology', 'Healthcare', 'Finance', 'Education', 'Engineering', 'Arts'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Career Roadmaps</h2>
          <p className="text-gray-600">Explore high-demand career paths and their growth prospects</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Category</h3>
        <div className="flex gap-3 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-3 rounded-xl transition-all duration-200 font-medium ${
                filter === cat 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Careers List */}
      <div className="space-y-6">
        {allCareers.map((career) => (
          <div key={career.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{career.title}</h3>
                    <span className="bg-purple-100 text-purple-700 text-sm px-3 py-1 rounded-full font-medium">
                      {career.category}
                    </span>
                  </div>
                  <p className="text-gray-700 text-lg leading-relaxed">{career.description}</p>
                </div>
                <button
                  onClick={() => toggleFavorite(career.id)}
                  className="p-3 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Heart className={`w-6 h-6 ${favorites.has(career.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-medium text-gray-700">Job Growth Rate</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">{career.job_growth_rate}%</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-green-600" />
                    <p className="text-sm font-medium text-gray-700">Demand Trend</p>
                  </div>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    career.demand_trend === 'high' ? 'bg-green-100 text-green-700' :
                    career.demand_trend === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {career.demand_trend.toUpperCase()}
                  </span>
                </div>

                <div className="bg-orange-50 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-5 h-5 text-orange-600" />
                    <p className="text-sm font-medium text-gray-700">Salary Range</p>
                  </div>
                  <p className="text-lg font-bold text-orange-600">
                    ₹{(career.avg_salary_range.min / 100000).toFixed(1)}L - ₹{(career.avg_salary_range.max / 100000).toFixed(1)}L
                  </p>
                </div>
              </div>

              {career.required_skills && career.required_skills.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-3">Required Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {career.required_skills.map((skill, i) => (
                      <span key={i} className="bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Future Outlook:</p>
                    <p className="text-gray-700 leading-relaxed">{career.future_outlook}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResourcesPage({ resources }: { resources: Resource[] }) {
  const [allResources, setAllResources] = useState<Resource[]>(resources);
  const [scholarships, setScholarships] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadAllResources();
    loadScholarships();
  }, [filter]);

  const loadAllResources = async () => {
    let query = supabase.from('resources').select('*');
    if (filter !== 'all') {
      query = query.eq('type', filter);
    }
    const { data } = await query;
    if (data) setAllResources(data);
  };

  const loadScholarships = async () => {
    const { data } = await supabase.from('scholarships').select('*');
    if (data) setScholarships(data);
  };

  const resourceTypes = ['all', 'Video', 'Article', 'Course', 'Tool', 'Book'];

  return (
    <div className="space-y-12">
      {/* Learning Resources */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Free Learning Resources</h2>
            <p className="text-gray-600">Access high-quality educational content to enhance your learning</p>
          </div>
        </div>

        {/* Resource Filters */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Type</h3>
          <div className="flex gap-3 flex-wrap">
            {resourceTypes.map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-6 py-3 rounded-xl transition-all duration-200 font-medium ${
                  filter === type 
                    ? 'bg-teal-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allResources.map((resource) => (
            <div key={resource.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-teal-600 transition-colors">{resource.title}</h4>
                    <span className="inline-block bg-teal-100 text-teal-700 text-xs px-3 py-1 rounded-full font-medium">
                      {resource.type}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{resource.description}</p>
                
                {resource.tags && resource.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {resource.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                          {tag}
                        </span>
                      ))}
                      {resource.tags.length > 3 && (
                        <span className="text-xs text-gray-500">+{resource.tags.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}
                
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition-colors font-medium"
                >
                  Access Resource
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scholarships */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Scholarships & Financial Aid</h2>
            <p className="text-gray-600">Discover funding opportunities to support your education</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {scholarships.map((scholarship) => (
            <div key={scholarship.id} className="group bg-white rounded-2xl shadow-lg border-l-4 border-orange-500 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{scholarship.name}</h4>
                    <div className="flex items-center gap-2 mb-3">
                      <Award className="w-5 h-5 text-orange-500" />
                      <span className="text-sm text-gray-600">{scholarship.provider}</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{scholarship.description}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Amount:</span>
                    <span className="text-lg font-bold text-green-600">₹{scholarship.amount.toLocaleString()}</span>
                  </div>
                  {scholarship.deadline && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Deadline:</span>
                      <span className="text-sm font-medium text-gray-900">{new Date(scholarship.deadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
                
                {scholarship.application_url && (
                  <a
                    href={scholarship.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
                  >
                    Apply Now
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatPage() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }>>([
    { 
      role: 'assistant', 
      content: 'Hello! I\'m your AI Career Mentor. I can help you with course selection, college information, career guidance, and scholarship opportunities. What would you like to know?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user' as const, content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    setTimeout(() => {
      const responses = [
        'Based on your interests in technology, I recommend exploring Computer Science, Data Science, or Information Technology courses. These fields have excellent career prospects with average starting salaries of 6-12 LPA.',
        'Government colleges like IITs, NITs, and state universities offer quality education at affordable fees. Would you like me to show you colleges in your preferred location?',
        'For engineering aspirants, you should prepare for entrance exams like JEE Main, JEE Advanced, or state-level CETs. The application process typically starts in November-December.',
        'There are several scholarships available including National Scholarship Portal, Merit-cum-Means, and INSPIRE scholarships. I can help you check your eligibility.',
        'Career paths in software engineering are highly promising. You\'ll need strong programming skills in languages like Python, Java, or JavaScript. The job growth rate is around 35% annually.',
        'For medical aspirants, focus on NEET preparation. The exam covers Physics, Chemistry, and Biology. Start early and maintain consistent study schedule.',
        'Commerce students can explore CA, CS, CMA, or pursue B.Com with specialization in Finance, Accounting, or Marketing.',
        'Arts and Humanities offer diverse career paths in journalism, psychology, sociology, literature, and fine arts. Consider your passion and market demand.',
      ];
      const response = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
      setIsTyping(false);
    }, 1500);

    setInput('');
  };

  const quickQuestions = [
    'Best engineering colleges in India?',
    'How to prepare for JEE?',
    'Career options after 12th?',
    'Scholarship opportunities?',
    'Medical vs Engineering?'
  ];

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Chat Interface */}
        <div className="flex-1 animate-slideInUp">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white animate-fadeInUp">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 animate-bounceIn">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold animate-fadeInUp" style={{ animationDelay: '0.2s' }}>AI Career Mentor</h3>
                  <p className="text-blue-100 text-sm animate-fadeInUp" style={{ animationDelay: '0.4s' }}>Always here to help with your career decisions</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="h-[500px] overflow-y-auto p-6 space-y-4">
              {messages.map((message, i) => (
                <div
                  key={i}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideInUp`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                    <div
                      className={`p-4 rounded-2xl hover:scale-105 transition-all duration-300 ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p className={`text-xs mt-2 ${
                        message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start animate-slideInUp">
                  <div className="bg-gray-100 p-4 rounded-2xl hover:scale-105 transition-all duration-300">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t bg-gray-50 p-4 animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask me anything about courses, careers, or colleges..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:scale-105 transition-all duration-300"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 hover:scale-105 transition-all duration-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <span className="group-hover:animate-pulse">Send</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Questions Sidebar */}
        <div className="w-full lg:w-80 animate-slideInRight" style={{ animationDelay: '0.8s' }}>
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
            <h3 className="text-lg font-bold text-gray-900 mb-4 animate-fadeInUp" style={{ animationDelay: '0.9s' }}>Quick Questions</h3>
            <div className="space-y-3">
              {quickQuestions.map((question, i) => (
                <button
                  key={i}
                  onClick={() => setInput(question)}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 hover:scale-105 rounded-lg transition-all duration-300 text-sm text-gray-700 animate-slideInUp group"
                  style={{ animationDelay: `${1.0 + i * 0.1}s` }}
                >
                  <span className="group-hover:translate-x-2 transition-transform duration-300">{question}</span>
                </button>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg animate-fadeInUp hover:scale-105 transition-all duration-300" style={{ animationDelay: '1.5s' }}>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-blue-600 animate-pulse" />
                <span className="text-sm font-medium text-blue-900">Pro Tip</span>
              </div>
              <p className="text-xs text-blue-700">
                Be specific with your questions for more accurate and helpful responses.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
