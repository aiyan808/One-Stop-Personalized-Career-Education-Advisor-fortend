import { useEffect, useState } from 'react';
import { 
  GraduationCap, 
  TrendingUp, 
  Award, 
  LogOut, 
  DollarSign, 
  BarChart3, 
  Search, 
  Bell, 
  Star, 
  Heart, 
  MapPin, 
  ChevronDown,
  Menu,
  X,
  Bookmark,
  Share2,
  Target,
  Calculator,
  BookOpen,
  Shield,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, College, Scholarship } from '../lib/supabase';

type Page = 'overview' | 'courses' | 'colleges' | 'scholarships' | 'budget' | 'insights';

export default function ParentDashboard() {
  const { profile, signOut } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [budget, setBudget] = useState({
    annualIncome: 0,
    savings: 0,
    monthlyAllocation: 0,
    yearsToSave: 0
  });
  const [notifications] = useState([
    { id: 1, message: 'New scholarship opportunities available for your child', type: 'info', time: '2 hours ago' },
    { id: 2, message: 'JEE Main 2024 registration deadline approaching', type: 'alert', time: '1 day ago' },
    { id: 3, message: 'Government college admission process has started', type: 'success', time: '3 days ago' }
  ]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [coursesRes, collegesRes, scholarshipsRes] = await Promise.all([
        supabase.from('courses').select('*').order('popularity_score', { ascending: false }).limit(20),
        supabase.from('colleges').select('*').eq('type', 'government').order('rating', { ascending: false }).limit(20),
        supabase.from('scholarships').select('*').order('amount', { ascending: false }).limit(20),
      ]);

      if (coursesRes.data) setCourses(coursesRes.data);
      if (collegesRes.data) setColleges(collegesRes.data);
      if (scholarshipsRes.data) setScholarships(scholarshipsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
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


  const calculateDetailedROI = (course: Course) => {
    const averageSalary = 600000;
    const years = course.duration_years;
    const totalFees = course.average_fees;
    const yearlyReturn = averageSalary - (totalFees / years);
    const totalReturn = yearlyReturn * years;
    const roi = ((totalReturn) / totalFees) * 100;
    const paybackPeriod = totalFees / averageSalary;
    
    return {
      roi: roi.toFixed(0),
      totalReturn: totalReturn,
      paybackPeriod: paybackPeriod.toFixed(1),
      yearlyReturn: yearlyReturn
    };
  };

  const getAffordabilityLevel = (fees: number): { level: string; color: string; description: string } => {
    if (fees < 50000) return { level: 'Very Affordable', color: 'green', description: 'Excellent choice for budget-conscious families' };
    if (fees < 200000) return { level: 'Affordable', color: 'blue', description: 'Good balance of cost and quality' };
    if (fees < 500000) return { level: 'Moderate', color: 'yellow', description: 'Consider scholarship options' };
    return { level: 'Premium', color: 'orange', description: 'High investment, explore financial aid' };
  };

  const calculateBudgetPlan = (targetAmount: number, currentSavings: number, monthlyAllocation: number) => {
    const remainingAmount = targetAmount - currentSavings;
    const monthsToSave = Math.ceil(remainingAmount / monthlyAllocation);
    const yearsToSave = monthsToSave / 12;
    
    return {
      remainingAmount,
      monthsToSave,
      yearsToSave: yearsToSave.toFixed(1),
      monthlyAllocation,
      totalMonthlyNeeded: Math.ceil(remainingAmount / 12)
    };
  };

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-bold mb-2">Welcome, {profile?.full_name}! 👨‍👩‍👧‍👦</h2>
              <p className="text-emerald-100 text-lg">Your comprehensive guide to your child's educational future</p>
            </div>
            <div className="hidden lg:block">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                <Shield className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/5 rounded-full"></div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{courses.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Courses Analyzed</h3>
          <p className="text-gray-600 text-sm">Comprehensive ROI analysis</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-green-600">{colleges.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Government Colleges</h3>
          <p className="text-gray-600 text-sm">Quality education at affordable rates</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-2xl font-bold text-orange-600">{scholarships.length}+</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Scholarships Available</h3>
          <p className="text-gray-600 text-sm">Financial aid opportunities</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-purple-600">35%</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Avg Job Growth</h3>
          <p className="text-gray-600 text-sm">High-demand careers</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-2xl font-bold mb-6 text-gray-900">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setCurrentPage('courses')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all duration-200 text-left"
          >
            <div className="w-12 h-12 bg-blue-100 group-hover:bg-blue-200 rounded-xl flex items-center justify-center mb-4 transition-colors">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900">Course Analysis</h4>
            <p className="text-gray-600 text-sm">ROI and affordability insights</p>
          </button>

          <button
            onClick={() => setCurrentPage('colleges')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-green-200 hover:bg-green-50 transition-all duration-200 text-left"
          >
            <div className="w-12 h-12 bg-green-100 group-hover:bg-green-200 rounded-xl flex items-center justify-center mb-4 transition-colors">
              <GraduationCap className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900">College Finder</h4>
            <p className="text-gray-600 text-sm">Government institutions</p>
          </button>

          <button
            onClick={() => setCurrentPage('scholarships')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-all duration-200 text-left"
          >
            <div className="w-12 h-12 bg-orange-100 group-hover:bg-orange-200 rounded-xl flex items-center justify-center mb-4 transition-colors">
              <Award className="w-6 h-6 text-orange-600" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900">Scholarships</h4>
            <p className="text-gray-600 text-sm">Financial aid opportunities</p>
          </button>

          <button
            onClick={() => setCurrentPage('budget')}
            className="group p-6 rounded-xl border-2 border-gray-100 hover:border-purple-200 hover:bg-purple-50 transition-all duration-200 text-left"
          >
            <div className="w-12 h-12 bg-purple-100 group-hover:bg-purple-200 rounded-xl flex items-center justify-center mb-4 transition-colors">
              <Calculator className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-gray-900">Budget Planner</h4>
            <p className="text-gray-600 text-sm">Financial planning tools</p>
          </button>
        </div>
      </div>

      {/* Top ROI Courses */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">Top ROI Courses</h3>
          <button 
            onClick={() => setCurrentPage('courses')}
            className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
          >
            View All <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 6).map((course) => {
            const roi = calculateDetailedROI(course);
            const affordability = getAffordabilityLevel(course.average_fees);
            return (
              <div key={course.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{course.title}</h4>
                      <span className="inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium">
                        {course.category}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleFavorite(course.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <Heart className={`w-5 h-5 ${favorites.has(course.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
                    </button>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Duration</span>
                      <span className="text-sm font-medium">{course.duration_years} years</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Fees</span>
                      <span className="text-sm font-semibold text-blue-600">
                        ₹{(course.average_fees / 100000).toFixed(1)}L
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">ROI</span>
                      <span className="text-sm font-bold text-green-600">{roi.roi}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Affordability</span>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium bg-${affordability.color}-100 text-${affordability.color}-700`}>
                        {affordability.level}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
                      View Details
                    </button>
                    <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <Share2 className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-gray-900">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          Key Insights for Parents
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Government Colleges</h4>
                <p className="text-gray-700 text-sm">Offer quality education at 70-80% lower fees compared to private institutions.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">High ROI Courses</h4>
                <p className="text-gray-700 text-sm">Engineering and Technology courses show 150-200% returns within 5 years.</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Award className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Scholarships</h4>
                <p className="text-gray-700 text-sm">Can reduce education costs by ₹20,000-80,000 per year. Apply early!</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Target className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Career Growth</h4>
                <p className="text-gray-700 text-sm">Technology, Healthcare, and Finance show 25-40% job growth annually.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Parent Portal</span>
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
              { id: 'overview', label: 'Overview', icon: BarChart3, color: 'blue' },
              { id: 'courses', label: 'Course Analysis', icon: BookOpen, color: 'green' },
              { id: 'colleges', label: 'Colleges', icon: GraduationCap, color: 'purple' },
              { id: 'scholarships', label: 'Scholarships', icon: Award, color: 'orange' },
              { id: 'budget', label: 'Budget Planner', icon: Calculator, color: 'teal' },
              { id: 'insights', label: 'Insights', icon: TrendingUp, color: 'pink' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id as Page);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? `bg-${item.color}-100 text-${item.color}-700 border-r-2 border-${item.color}-600`
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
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
                  placeholder="Search courses, colleges, scholarships..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {profile?.full_name?.charAt(0) || 'P'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500">Parent</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading your dashboard...</p>
              </div>
            </div>
          ) : (
            <>
              {currentPage === 'overview' && renderOverview()}
              {currentPage === 'courses' && <CoursesAnalysisPage courses={courses} favorites={favorites} toggleFavorite={toggleFavorite} calculateDetailedROI={calculateDetailedROI} getAffordabilityLevel={getAffordabilityLevel} />}
              {currentPage === 'colleges' && <CollegesPage colleges={colleges} favorites={favorites} toggleFavorite={toggleFavorite} />}
              {currentPage === 'scholarships' && <ScholarshipsPage scholarships={scholarships} />}
              {currentPage === 'budget' && <BudgetPlannerPage budget={budget} setBudget={setBudget} calculateBudgetPlan={calculateBudgetPlan} />}
              {currentPage === 'insights' && <InsightsPage />}
            </>
          )}
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

// Course Analysis Page Component
function CoursesAnalysisPage({ courses, favorites, toggleFavorite, calculateDetailedROI, getAffordabilityLevel }: {
  courses: Course[];
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
  calculateDetailedROI: (course: Course) => any;
  getAffordabilityLevel: (fees: number) => any;
}) {
  const [sortBy, setSortBy] = useState('roi');
  const [filter, setFilter] = useState('all');

  const sortedCourses = [...courses].sort((a, b) => {
    if (sortBy === 'roi') {
      return calculateDetailedROI(b).roi - calculateDetailedROI(a).roi;
    } else if (sortBy === 'fees') {
      return a.average_fees - b.average_fees;
    }
    return 0;
  });

  const filteredCourses = filter === 'all' ? sortedCourses : sortedCourses.filter(course => course.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Course Analysis & ROI</h2>
          <p className="text-gray-600">Comprehensive financial analysis for informed decision making</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="roi">Sort by ROI</option>
            <option value="fees">Sort by Fees</option>
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            <option value="Engineering">Engineering</option>
            <option value="Medical">Medical</option>
            <option value="Commerce">Commerce</option>
            <option value="Arts">Arts</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const roi = calculateDetailedROI(course);
          const affordability = getAffordabilityLevel(course.average_fees);
          return (
            <div key={course.id} className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{course.title}</h4>
                    <span className="inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium">
                      {course.category}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleFavorite(course.id)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Heart className={`w-5 h-5 ${favorites.has(course.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
                  </button>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Duration</span>
                    <span className="text-sm font-medium">{course.duration_years} years</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Total Fees</span>
                    <span className="text-sm font-semibold text-blue-600">
                      ₹{(course.average_fees / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">ROI</span>
                    <span className="text-sm font-bold text-green-600">{roi.roi}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Payback Period</span>
                    <span className="text-sm font-medium">{roi.paybackPeriod} years</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Affordability</span>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium bg-${affordability.color}-100 text-${affordability.color}-700`}>
                      {affordability.level}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <p className="text-xs font-medium text-gray-700 mb-1">Financial Summary:</p>
                  <p className="text-xs text-gray-600">{affordability.description}</p>
                </div>
                
                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
                    Detailed Analysis
                  </button>
                  <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <Share2 className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Colleges Page Component
function CollegesPage({ colleges, favorites, toggleFavorite }: {
  colleges: College[];
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Government Colleges</h2>
        <p className="text-gray-600">Quality education at affordable rates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {colleges.map((college) => (
          <div key={college.id} className="group bg-white rounded-2xl shadow-lg border-l-4 border-green-500 overflow-hidden hover:shadow-xl transition-all duration-300">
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
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-gray-700">
                    <span className="font-medium">Government Institution:</span> Subsidized fees
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">
                    <span className="font-medium">Affiliation:</span> {college.affiliation}
                  </span>
                </div>
              </div>
              
              {college.facilities && college.facilities.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Key Facilities:</p>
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

// Scholarships Page Component
function ScholarshipsPage({ scholarships }: { scholarships: Scholarship[] }) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Available Scholarships</h2>
        <p className="text-gray-600">Financial aid opportunities for your child's education</p>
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
              
              <div className="bg-orange-50 p-4 rounded-lg mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Eligibility:</p>
                <div className="text-sm text-gray-600 space-y-1">
                  {Object.entries(scholarship.eligibility).map(([key, value]) => (
                    <div key={key}>
                      <span className="font-medium capitalize">{key}:</span> {value as string}
                    </div>
                  ))}
                </div>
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
  );
}

// Budget Planner Page Component
function BudgetPlannerPage({ budget, setBudget, calculateBudgetPlan }: {
  budget: any;
  setBudget: (budget: any) => void;
  calculateBudgetPlan: (targetAmount: number, currentSavings: number, monthlyAllocation: number) => any;
}) {
  const [targetAmount, setTargetAmount] = useState(500000);
  const budgetPlan = calculateBudgetPlan(targetAmount, budget.savings, budget.monthlyAllocation);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Educational Budget Planner</h2>
        <p className="text-gray-600">Plan and track your child's education expenses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Budget Input Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Budget Calculator</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Target Amount (₹)</label>
              <input
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="500000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Savings (₹)</label>
              <input
                type="number"
                value={budget.savings}
                onChange={(e) => setBudget({...budget, savings: Number(e.target.value)})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="100000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Allocation (₹)</label>
              <input
                type="number"
                value={budget.monthlyAllocation}
                onChange={(e) => setBudget({...budget, monthlyAllocation: Number(e.target.value)})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10000"
              />
            </div>
          </div>
        </div>

        {/* Budget Results */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Budget Analysis</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Remaining Amount</span>
              <span className="text-lg font-bold text-blue-600">₹{budgetPlan.remainingAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Time to Save</span>
              <span className="text-lg font-bold text-green-600">{budgetPlan.yearsToSave} years</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Monthly Needed</span>
              <span className="text-lg font-bold text-orange-600">₹{budgetPlan.totalMonthlyNeeded.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-900">Budget Planning Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-700">• Start saving early for compound interest benefits</p>
            <p className="text-sm text-gray-700">• Consider government college options for lower costs</p>
            <p className="text-sm text-gray-700">• Apply for scholarships to reduce financial burden</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-700">• Explore education loans with low interest rates</p>
            <p className="text-sm text-gray-700">• Consider part-time work opportunities for students</p>
            <p className="text-sm text-gray-700">• Plan for additional expenses like books and accommodation</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Insights Page Component
function InsightsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Parental Insights</h2>
        <p className="text-gray-600">Comprehensive analysis and recommendations for your child's education</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Financial Insights */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            Financial Insights
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Cost Comparison</h4>
              <p className="text-sm text-green-700">Government colleges cost 70-80% less than private institutions, saving ₹2-5 lakhs over 4 years.</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">ROI Analysis</h4>
              <p className="text-sm text-blue-700">Engineering courses show the highest ROI with 150-200% returns within 5 years of graduation.</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">Scholarship Impact</h4>
              <p className="text-sm text-orange-700">Available scholarships can reduce education costs by ₹20,000-80,000 per year.</p>
            </div>
          </div>
        </div>

        {/* Career Insights */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Career Insights
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">High-Demand Fields</h4>
              <p className="text-sm text-purple-700">Technology, Healthcare, and Finance show 25-40% job growth annually.</p>
            </div>
            <div className="p-4 bg-teal-50 rounded-lg">
              <h4 className="font-semibold text-teal-800 mb-2">Skill Development</h4>
              <p className="text-sm text-teal-700">Focus on developing practical skills alongside academic knowledge for better career prospects.</p>
            </div>
            <div className="p-4 bg-pink-50 rounded-lg">
              <h4 className="font-semibold text-pink-800 mb-2">Future Trends</h4>
              <p className="text-sm text-pink-700">AI, Data Science, and Renewable Energy are emerging high-growth sectors.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-6 text-gray-900">Personalized Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Government Colleges</h4>
            <p className="text-sm text-gray-700">Consider government institutions for quality education at affordable rates.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Scholarship Applications</h4>
            <p className="text-sm text-gray-700">Apply for multiple scholarships to maximize financial aid opportunities.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Career Planning</h4>
            <p className="text-sm text-gray-700">Focus on high-demand fields with strong growth prospects.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
