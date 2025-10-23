import { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  TrendingUp, 
  Award, 
  Target, 
  ArrowRight, 
  CheckCircle, 
  Sparkles, 
  ChevronDown,
  BarChart3
} from 'lucide-react';
import AuthModal from './AuthModal';
import apiService from '../services/apiService';

export default function LandingPage() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [userType, setUserType] = useState<'student' | 'parent'>('student');
  const [hasAccount, setHasAccount] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hasAccount') === 'true';
    } catch {
      return false;
    }
  });
  const [isVisible, setIsVisible] = useState(false);
  const [stats, setStats] = useState({
    students: 0,
    colleges: 0,
    scholarships: 0,
    successRate: 0
  });
  const [serverHealth, setServerHealth] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsVisible(true);
    loadStats();
    trackPageView();
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'hasAccount') {
        setHasAccount(e.newValue === 'true');
      }
    };
    window.addEventListener('storage', onStorage);
    
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const hero = heroRef.current;
      if (hero) {
        hero.style.transform = `translateY(${scrollY * 0.5}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const loadStats = async () => {
    try {
      // Check server health first
      const isHealthy = await apiService.checkServerHealth();
      setServerHealth(isHealthy);
      
      if (isHealthy) {
        const [collegesRes, scholarshipsRes] = await Promise.all([
          apiService.getAllColleges(),
          apiService.getAllScholarships()
        ]);
        
        setStats({
          students: 10000,
          colleges: collegesRes.colleges?.length || 0,
          scholarships: scholarshipsRes.scholarships?.length || 0,
          successRate: 95
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const trackPageView = async () => {
    try {
      await apiService.trackPageView('landing', userType);
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  };

  const handleGetStartedWithTracking = (type: 'student' | 'parent') => {
    setUserType(type);
    setAuthMode(hasAccount ? 'signin' : 'signup');
    setShowAuthModal(true);
    // Track event
    apiService.trackEvent('get_started_clicked', { userType: type, hasAccount });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative overflow-hidden">
      {/* Server Health Indicator */}
      {!serverHealth && (
        <div className="fixed top-0 left-0 right-0 bg-red-500 text-white text-center py-2 text-sm z-50">
          ⚠️ Server connection issues. Some features may be limited.
        </div>
      )}
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute w-96 h-96 bg-blue-200 rounded-full opacity-20 animate-pulse"
          style={{
            top: '10%',
            left: '10%',
            animationDelay: '0s',
            animationDuration: '4s'
          }}
        />
        <div 
          className="absolute w-64 h-64 bg-purple-200 rounded-full opacity-20 animate-pulse"
          style={{
            top: '20%',
            right: '10%',
            animationDelay: '2s',
            animationDuration: '6s'
          }}
        />
        <div 
          className="absolute w-80 h-80 bg-green-200 rounded-full opacity-20 animate-pulse"
          style={{
            bottom: '20%',
            left: '20%',
            animationDelay: '4s',
            animationDuration: '5s'
          }}
        />
        <div 
          className="absolute w-48 h-48 bg-orange-200 rounded-full opacity-20 animate-pulse"
          style={{
            bottom: '10%',
            right: '20%',
            animationDelay: '1s',
            animationDuration: '7s'
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center animate-pulse">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                CareerGuide
              </span>
            </div>
            <button
              onClick={() => {
                if (hasAccount) {
                  setAuthMode('signin');
                } else {
                  setAuthMode('signup');
                }
                setUserType('student');
                setShowAuthModal(true);
              }}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-medium"
            >
              {hasAccount ? 'Log In' : 'Create Account'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6 animate-bounce">
              <Sparkles className="w-4 h-4" />
              AI-Powered Career Guidance
            </div>
            <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Your Personalized
              <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                Career & Education
              </span>
              <span className="block">Advisor</span>
        </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
          Make informed decisions about your future with AI-powered guidance, comprehensive career roadmaps,
          and access to government colleges and scholarships.
        </p>
          </div>

          {/* CTA Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
            <div className="group bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-blue-100 hover:border-blue-200 transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <GraduationCap className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold mb-4 text-gray-900">For Students</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Discover courses, explore careers, find colleges, and get personalized guidance from our AI mentor.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>AI Career Mentor</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Course Recommendations</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>College Finder</span>
                </div>
              </div>
              <button
                onClick={() => handleGetStartedWithTracking('student')}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-8 rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold text-lg group"
              >
                Get Started as Student
                <ArrowRight className="w-5 h-5 ml-2 inline-block group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="group bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-green-100 hover:border-green-200 transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold mb-4 text-gray-900">For Parents</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                View affordability analysis, ROI metrics, scholarship options, and track your child's career planning.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>ROI Analysis</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Budget Planning</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Scholarship Tracker</span>
                </div>
              </div>
              <button
                onClick={() => handleGetStartedWithTracking('parent')}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-8 rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold text-lg group"
              >
                Get Started as Parent
                <ArrowRight className="w-5 h-5 ml-2 inline-block group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="animate-bounce">
            <ChevronDown className="w-8 h-8 text-gray-400 mx-auto" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="relative z-10 bg-white/50 backdrop-blur-md py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">Key Features</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to make informed decisions about your educational and career journey
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: "Course Finder",
                description: "Browse thousands of courses across categories with eligibility and fees details.",
                color: "blue",
                delay: "0s"
              },
              {
                icon: Target,
                title: "Career Roadmaps",
                description: "Interactive visualizations showing pathways from education to dream careers.",
                color: "green",
                delay: "0.1s"
              },
              {
                icon: Award,
                title: "Scholarships",
                description: "Access government and private scholarships with eligibility checker.",
                color: "orange",
                delay: "0.3s"
              },
              {
                icon: GraduationCap,
                title: "College Database",
                description: "Government and private colleges with fees, ratings, and placement data.",
                color: "teal",
                delay: "0.4s"
              },
              {
                icon: BarChart3,
                title: "Analytics & Insights",
                description: "Comprehensive analytics and insights for data-driven decisions.",
                color: "rose",
                delay: "0.5s"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="group bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-gray-200 transform hover:-translate-y-2"
                style={{
                  animationDelay: feature.delay,
                  animation: isVisible ? 'fadeInUp 0.6s ease-out forwards' : 'none'
                }}
              >
                <div className={`w-16 h-16 bg-${feature.color}-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-8 h-8 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-900 group-hover:text-gray-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-20 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: `${stats.students.toLocaleString()}+`, label: "Students Helped", icon: Users },
              { number: `${stats.colleges.toLocaleString()}+`, label: "Colleges Listed", icon: GraduationCap },
              { number: `${stats.scholarships.toLocaleString()}+`, label: "Scholarships", icon: Award },
              { number: `${stats.successRate}%`, label: "Success Rate", icon: TrendingUp }
            ].map((stat, index) => (
              <div key={index} className="text-white">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8" />
                </div>
                <div className="text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-lg opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            Join thousands of students and parents who have already discovered their path to success.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => handleGetStartedWithTracking('student')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold text-lg"
            >
              Start as Student
            </button>
            <button
              onClick={() => handleGetStartedWithTracking('parent')}
              className="px-8 py-4 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold text-lg"
            >
              Start as Parent
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">CareerGuide</span>
            </div>
            <div className="text-gray-400">
              © 2024 CareerGuide. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal
          mode={authMode}
          defaultUserType={userType}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
