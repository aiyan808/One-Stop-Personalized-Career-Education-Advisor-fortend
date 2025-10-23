import { useState, useEffect } from 'react';
import { GraduationCap, Users, BookOpen, TrendingUp, Award, Target } from 'lucide-react';
import AuthModal from './AuthModal';
import RegistrationPage from './RegistrationPage';
import landingPageAPIService from '../services/landingPageApiService';

export default function LandingPage() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showRegistrationPage, setShowRegistrationPage] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [userType, setUserType] = useState<'student' | 'parent'>('student');
  const [stats, setStats] = useState({
    students: 0,
    colleges: 0,
    scholarships: 0,
    courses: 0,
    successRate: 0
  });
  const [serverHealth, setServerHealth] = useState<boolean | null>(null);

  useEffect(() => {
    loadStats();
    checkServerHealth();
    trackPageView();
  }, []);

  const loadStats = async () => {
    try {
      const statsData = await landingPageAPIService.getDashboardStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const checkServerHealth = async () => {
    try {
      const isHealthy = await landingPageAPIService.checkServerHealth();
      setServerHealth(isHealthy);
    } catch (error) {
      setServerHealth(false);
    }
  };

  const trackPageView = async () => {
    try {
      await landingPageAPIService.trackPageView('landing', userType);
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  };

  const handleGetStarted = async (type: 'student' | 'parent') => {
    setUserType(type);
    setShowRegistrationPage(true);
    
    // Track the get started event
    try {
      await landingPageAPIService.trackEvent('get_started_clicked', { userType: type });
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">CareerGuide</span>
              {serverHealth !== null && (
                <div className={`ml-4 flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                  serverHealth ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${serverHealth ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  {serverHealth ? 'API Online' : 'API Offline'}
                </div>
              )}
            </div>
            <button
              onClick={() => { setAuthMode('signin'); setShowAuthModal(true); }}
              className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign In
            </button>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Your Personalized Career & Education Advisor
        </h1>
        <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
          Make informed decisions about your future with AI-powered guidance, comprehensive career roadmaps,
          and access to government colleges and scholarships.
        </p>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-12">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="text-3xl font-bold text-blue-600 mb-2">{stats.students.toLocaleString()}+</div>
            <div className="text-gray-600 text-sm">Students Helped</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="text-3xl font-bold text-green-600 mb-2">{stats.colleges.toLocaleString()}+</div>
            <div className="text-gray-600 text-sm">Colleges Listed</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.scholarships.toLocaleString()}+</div>
            <div className="text-gray-600 text-sm">Scholarships</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="text-3xl font-bold text-orange-600 mb-2">{stats.successRate}%</div>
            <div className="text-gray-600 text-sm">Success Rate</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-2 border-blue-100">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3">For Students</h3>
            <p className="text-gray-600 mb-6">
              Discover courses, explore careers, find colleges, and get personalized guidance from our AI mentor.
            </p>
            <button
              onClick={() => handleGetStarted('student')}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Get Started as Student
            </button>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-2 border-green-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3">For Parents</h3>
            <p className="text-gray-600 mb-6">
              View affordability analysis, ROI metrics, scholarship options, and track your child's career planning.
            </p>
            <button
              onClick={() => handleGetStarted('parent')}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Get Started as Parent
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Course Finder</h3>
              <p className="text-gray-600">
                Browse thousands of courses across categories with eligibility and fees details.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Career Roadmaps</h3>
              <p className="text-gray-600">
                Interactive visualizations showing pathways from education to dream careers.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Career Mentor</h3>
              <p className="text-gray-600">
                24/7 conversational guidance for all your career and education questions.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Scholarships</h3>
              <p className="text-gray-600">
                Access government and private scholarships with eligibility checker.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">College Database</h3>
              <p className="text-gray-600">
                Government and private colleges with fees, ratings, and placement data.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Free Resources</h3>
              <p className="text-gray-600">
                E-books, courses, videos, and tools for skill development.
              </p>
            </div>
          </div>
        </div>
      </section>

      {showAuthModal && (
        <AuthModal
          mode={authMode}
          defaultUserType={userType}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {showRegistrationPage && (
        <RegistrationPage
          defaultUserType={userType}
          onClose={() => setShowRegistrationPage(false)}
        />
      )}
    </div>
  );
}
