import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, TrendingUp, FileText, MessageCircle, LogOut, Award } from 'lucide-react';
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

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Try to load from backend API first, fallback to Supabase
      try {
        const [coursesRes, collegesRes, scholarshipsRes] = await Promise.all([
          apiService.getPopularCourses(),
          apiService.getAllColleges(),
          apiService.getHighValueScholarships()
        ]);

        setCourses(coursesRes.courses?.slice(0, 6) || []);
        setColleges(collegesRes.colleges?.slice(0, 6) || []);
        
        // For careers and resources, still use Supabase as they're not in backend yet
        const [careersRes, resourcesRes] = await Promise.all([
          supabase.from('career_paths').select('*').eq('demand_trend', 'high').limit(6),
          supabase.from('resources').select('*').eq('is_free', true).limit(6),
        ]);

        if (careersRes.data) setCareers(careersRes.data);
        if (resourcesRes.data) setResources(resourcesRes.data);

        // Track page view
        await apiService.trackPageView('student_dashboard', 'student');
      } catch (apiError) {
        console.warn('Backend API failed, falling back to Supabase:', apiError);
        
        // Fallback to Supabase
        const [coursesRes, collegesRes, careersRes, resourcesRes] = await Promise.all([
          supabase.from('courses').select('*').order('popularity_score', { ascending: false }).limit(6),
          supabase.from('colleges').select('*').order('rating', { ascending: false }).limit(6),
          supabase.from('career_paths').select('*').eq('demand_trend', 'high').limit(6),
          supabase.from('resources').select('*').eq('is_free', true).limit(6),
        ]);

        if (coursesRes.data) setCourses(coursesRes.data);
        if (collegesRes.data) setColleges(collegesRes.data);
        if (careersRes.data) setCareers(careersRes.data);
        if (resourcesRes.data) setResources(resourcesRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Welcome back, {profile?.full_name}!</h2>
        <p className="text-blue-100">Let's continue your journey to finding the perfect career path.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <button
          onClick={() => setCurrentPage('courses')}
          className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-lg mb-1">Explore Courses</h3>
          <p className="text-gray-600 text-sm">Browse {courses.length}+ courses</p>
        </button>

        <button
          onClick={() => setCurrentPage('colleges')}
          className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <GraduationCap className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-lg mb-1">Find Colleges</h3>
          <p className="text-gray-600 text-sm">Search {colleges.length}+ institutions</p>
        </button>

        <button
          onClick={() => setCurrentPage('careers')}
          className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-lg mb-1">Career Roadmaps</h3>
          <p className="text-gray-600 text-sm">Explore career paths</p>
        </button>

        <button
          onClick={() => setCurrentPage('chat')}
          className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
            <MessageCircle className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="font-semibold text-lg mb-1">AI Mentor</h3>
          <p className="text-gray-600 text-sm">Get instant guidance</p>
        </button>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-4">Popular Courses</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-lg">{course.title}</h4>
                <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                  {course.category}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4">{course.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">{course.duration_years} years</span>
                <span className="text-sm font-medium text-blue-600">
                  ₹{(course.average_fees / 100000).toFixed(1)}L
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-4">High-Demand Careers</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {careers.map((career) => (
            <div key={career.id} className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-lg">{career.title}</h4>
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                  {career.demand_trend}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4">{career.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Growth: {career.job_growth_rate}%</span>
                <span className="text-sm font-medium text-green-600">
                  ₹{(career.avg_salary_range.min / 100000).toFixed(1)}L - ₹{(career.avg_salary_range.max / 100000).toFixed(1)}L
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold">CareerGuide</span>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setCurrentPage('dashboard')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'dashboard' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentPage('courses')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'courses' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Courses
              </button>
              <button
                onClick={() => setCurrentPage('colleges')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'colleges' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Colleges
              </button>
              <button
                onClick={() => setCurrentPage('careers')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'careers' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Careers
              </button>
              <button
                onClick={() => setCurrentPage('resources')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'resources' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Resources
              </button>
              <button
                onClick={() => setCurrentPage('chat')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 'chat' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                AI Mentor
              </button>
              <button
                onClick={signOut}
                className="text-gray-600 hover:text-gray-900"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {currentPage === 'dashboard' && renderDashboard()}
            {currentPage === 'courses' && <CoursesPage courses={courses} />}
            {currentPage === 'colleges' && <CollegesPage colleges={colleges} />}
            {currentPage === 'careers' && <CareersPage careers={careers} />}
            {currentPage === 'resources' && <ResourcesPage resources={resources} />}
            {currentPage === 'chat' && <ChatPage />}
          </>
        )}
      </main>
    </div>
  );
}

function CoursesPage({ courses }: { courses: Course[] }) {
  const [filter, setFilter] = useState('all');
  const [allCourses, setAllCourses] = useState<Course[]>(courses);

  useEffect(() => {
    loadAllCourses();
  }, [filter]);

  const loadAllCourses = async () => {
    try {
      // Try backend API first
      try {
        let response;
        if (filter === 'all') {
          response = await apiService.getAllCourses();
        } else {
          response = await apiService.getCoursesByCategory(filter);
        }
        setAllCourses(response.courses || []);
      } catch (apiError) {
        console.warn('Backend API failed, falling back to Supabase:', apiError);
        
        // Fallback to Supabase
        let query = supabase.from('courses').select('*');
        if (filter !== 'all') {
          query = query.eq('category', filter);
        }
        const { data } = await query;
        if (data) setAllCourses(data);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  const categories = ['all', 'Engineering', 'Medical', 'Commerce', 'Arts', 'Science', 'Management'];

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Explore Courses</h2>
      <div className="flex gap-3 mb-6 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === cat ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allCourses.map((course) => (
          <div key={course.id} className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-semibold text-lg">{course.title}</h4>
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                {course.category}
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-4">{course.description}</p>
            <div className="mb-4">
              <p className="text-sm text-gray-700 font-medium mb-2">Required Skills:</p>
              <div className="flex flex-wrap gap-2">
                {course.skills_required?.slice(0, 3).map((skill, i) => (
                  <span key={i} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-sm text-gray-500">{course.duration_years} years</span>
              <span className="text-sm font-medium text-blue-600">
                ₹{(course.average_fees / 100000).toFixed(1)}L avg
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CollegesPage({ colleges }: { colleges: College[] }) {
  const [filter, setFilter] = useState('all');
  const [allColleges, setAllColleges] = useState<College[]>(colleges);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadAllColleges();
  }, [filter]);

  const loadAllColleges = async () => {
    try {
      // Try backend API first
      try {
        const response = await apiService.getAllColleges();
        let colleges = response.colleges || [];
        
        // Filter by type if needed (backend doesn't have this filter yet)
        if (filter !== 'all') {
          colleges = colleges.filter((college: any) => college.type === filter);
        }
        
        setAllColleges(colleges);
      } catch (apiError) {
        console.warn('Backend API failed, falling back to Supabase:', apiError);
        
        // Fallback to Supabase
        let query = supabase.from('colleges').select('*');
        if (filter !== 'all') {
          query = query.eq('type', filter);
        }
        const { data } = await query.order('rating', { ascending: false });
        if (data) setAllColleges(data);
      }
    } catch (error) {
      console.error('Error loading colleges:', error);
    }
  };

  const filteredColleges = allColleges.filter((college) =>
    college.name.toLowerCase().includes(search.toLowerCase()) ||
    college.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Find Colleges</h2>
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by name or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div className="flex gap-3 mb-6">
        {['all', 'government', 'private', 'deemed'].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === type ? 'bg-green-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {filteredColleges.map((college) => (
          <div key={college.id} className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-semibold text-lg">{college.name}</h4>
              {college.rating && (
                <span className="bg-yellow-100 text-yellow-700 text-sm px-2 py-1 rounded-full">
                  ⭐ {college.rating}
                </span>
              )}
            </div>
            <p className="text-gray-600 text-sm mb-2">
              📍 {college.location}, {college.state}
            </p>
            <p className="text-gray-600 text-sm mb-4">
              {college.affiliation}
            </p>
            {college.facilities && college.facilities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {college.facilities.slice(0, 4).map((facility, i) => (
                  <span key={i} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                    {facility}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CareersPage({ careers }: { careers: CareerPath[] }) {
  const [allCareers, setAllCareers] = useState<CareerPath[]>(careers);

  useEffect(() => {
    loadAllCareers();
  }, []);

  const loadAllCareers = async () => {
    const { data } = await supabase.from('career_paths').select('*');
    if (data) setAllCareers(data);
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Career Roadmaps</h2>
      <div className="space-y-6">
        {allCareers.map((career) => (
          <div key={career.id} className="bg-white p-8 rounded-xl shadow-md">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold mb-2">{career.title}</h3>
                <span className="bg-purple-100 text-purple-700 text-sm px-3 py-1 rounded-full">
                  {career.category}
                </span>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  ₹{(career.avg_salary_range.min / 100000).toFixed(1)}L - ₹{(career.avg_salary_range.max / 100000).toFixed(1)}L
                </p>
                <p className="text-sm text-gray-600">Average Salary</p>
              </div>
            </div>
            <p className="text-gray-700 mb-6">{career.description}</p>
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Job Growth Rate</p>
                <p className="text-2xl font-bold text-blue-600">{career.job_growth_rate}%</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Demand Trend</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  career.demand_trend === 'high' ? 'bg-green-100 text-green-700' :
                  career.demand_trend === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {career.demand_trend.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Required Skills:</p>
              <div className="flex flex-wrap gap-2">
                {career.required_skills?.map((skill, i) => (
                  <span key={i} className="bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Future Outlook:</p>
              <p className="text-gray-700">{career.future_outlook}</p>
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

  useEffect(() => {
    loadAllResources();
    loadScholarships();
  }, []);

  const loadAllResources = async () => {
    const { data } = await supabase.from('resources').select('*');
    if (data) setAllResources(data);
  };

  const loadScholarships = async () => {
    const { data } = await supabase.from('scholarships').select('*');
    if (data) setScholarships(data);
  };

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-3xl font-bold mb-6">Free Learning Resources</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allResources.map((resource) => (
            <div key={resource.id} className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-lg">{resource.title}</h4>
                <span className="bg-teal-100 text-teal-700 text-xs px-2 py-1 rounded-full">
                  {resource.type}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-4">{resource.description}</p>
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {resource.tags?.slice(0, 3).map((tag, i) => (
                    <span key={i} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Access Resource
              </a>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-bold mb-6">Scholarships</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {scholarships.map((scholarship) => (
            <div key={scholarship.id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-orange-500">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-lg">{scholarship.name}</h4>
                <Award className="w-6 h-6 text-orange-500" />
              </div>
              <p className="text-gray-600 text-sm mb-4">{scholarship.description}</p>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Provider:</span>
                  <span className="text-sm font-medium">{scholarship.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Amount:</span>
                  <span className="text-sm font-medium text-green-600">₹{scholarship.amount.toLocaleString()}</span>
                </div>
                {scholarship.deadline && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Deadline:</span>
                    <span className="text-sm font-medium">{new Date(scholarship.deadline).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              {scholarship.application_url && (
                <a
                  href={scholarship.application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Apply Now
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatPage() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'Hello! I\'m your AI Career Mentor. I can help you with course selection, college information, career guidance, and scholarship opportunities. What would you like to know?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages([...messages, { role: 'user', content: userMessage }]);
    setInput('');

    try {
      // Try to use backend API for chat
      const response = await apiService.sendChatMessage(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response.message || response.response || 'I received your message but couldn\'t process it properly.' }]);
    } catch (error) {
      console.warn('Backend chat API failed, using fallback response:', error);
      
      // Fallback to predefined responses
      setTimeout(() => {
        const responses = [
          'Based on your interests in technology, I recommend exploring Computer Science, Data Science, or Information Technology courses. These fields have excellent career prospects with average starting salaries of 6-12 LPA.',
          'Government colleges like IITs, NITs, and state universities offer quality education at affordable fees. Would you like me to show you colleges in your preferred location?',
          'For engineering aspirants, you should prepare for entrance exams like JEE Main, JEE Advanced, or state-level CETs. The application process typically starts in November-December.',
          'There are several scholarships available including National Scholarship Portal, Merit-cum-Means, and INSPIRE scholarships. I can help you check your eligibility.',
          'Career paths in software engineering are highly promising. You\'ll need strong programming skills in languages like Python, Java, or JavaScript. The job growth rate is around 35% annually.',
        ];
        const response = responses[Math.floor(Math.random() * responses.length)];
        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      }, 1000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">AI Career Mentor</h2>
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="h-[500px] overflow-y-auto p-6 space-y-4">
          {messages.map((message, i) => (
            <div
              key={i}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-4 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t p-4 bg-gray-50">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything about courses, careers, or colleges..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleSend}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
