import { useEffect, useState } from 'react';
import { GraduationCap, TrendingUp, Award, LogOut, DollarSign, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Course, College, Scholarship } from '../lib/supabase';
import apiService from '../services/apiService';

export default function ParentDashboard() {
  const { profile, signOut } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Try to load from backend API first, fallback to Supabase
      try {
        const [coursesRes, collegesRes, scholarshipsRes] = await Promise.all([
          apiService.getAllCourses(),
          apiService.getAllColleges(),
          apiService.getAllScholarships()
        ]);

        setCourses(coursesRes.courses || []);
        
        // Filter for government colleges
        const govtColleges = (collegesRes.colleges || []).filter((college: any) => college.type === 'government');
        setColleges(govtColleges);
        
        setScholarships(scholarshipsRes.scholarships || []);

        // Track page view
        await apiService.trackPageView('parent_dashboard', 'parent');
      } catch (apiError) {
        console.warn('Backend API failed, falling back to Supabase:', apiError);
        
        // Fallback to Supabase
        const [coursesRes, collegesRes, scholarshipsRes] = await Promise.all([
          supabase.from('courses').select('*').order('popularity_score', { ascending: false }),
          supabase.from('colleges').select('*').eq('type', 'government').order('rating', { ascending: false }),
          supabase.from('scholarships').select('*').order('amount', { ascending: false }),
        ]);

        if (coursesRes.data) setCourses(coursesRes.data);
        if (collegesRes.data) setColleges(collegesRes.data);
        if (scholarshipsRes.data) setScholarships(scholarshipsRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateROI = (course: Course) => {
    const averageSalary = 600000;
    const years = course.duration_years;
    const totalFees = course.average_fees;
    const yearlyReturn = averageSalary - (totalFees / years);
    const roi = ((yearlyReturn * years) / totalFees) * 100;
    return roi.toFixed(0);
  };

  const getAffordabilityLevel = (fees: number): { level: string; color: string; description: string } => {
    if (fees < 50000) return { level: 'Very Affordable', color: 'green', description: 'Excellent choice for budget-conscious families' };
    if (fees < 200000) return { level: 'Affordable', color: 'blue', description: 'Good balance of cost and quality' };
    if (fees < 500000) return { level: 'Moderate', color: 'yellow', description: 'Consider scholarship options' };
    return { level: 'Premium', color: 'orange', description: 'High investment, explore financial aid' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-green-600" />
              <span className="text-xl font-bold">CareerGuide - Parent Portal</span>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-8 text-white">
              <h2 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name}!</h2>
              <p className="text-green-100">
                Access comprehensive insights to help guide your child's educational journey.
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold mb-1">{courses.length}</h3>
                <p className="text-gray-600 text-sm">Courses Analyzed</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold mb-1">{colleges.length}</h3>
                <p className="text-gray-600 text-sm">Govt. Colleges</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-2xl font-bold mb-1">{scholarships.length}</h3>
                <p className="text-gray-600 text-sm">Scholarships</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold mb-1">35%</h3>
                <p className="text-gray-600 text-sm">Avg Job Growth</p>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-6">Course Affordability & ROI Analysis</h3>
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Course</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Duration</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Avg Fees</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Affordability</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Est. ROI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {courses.slice(0, 10).map((course) => {
                        const affordability = getAffordabilityLevel(course.average_fees);
                        const roi = calculateROI(course);
                        return (
                          <tr key={course.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-gray-900">{course.title}</p>
                                <p className="text-sm text-gray-600">{course.category}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {course.duration_years} years
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              ₹{(course.average_fees / 100000).toFixed(2)}L
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-${affordability.color}-100 text-${affordability.color}-700`}>
                                {affordability.level}
                              </span>
                              <p className="text-xs text-gray-600 mt-1">{affordability.description}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-bold text-green-600">{roi}%</span>
                              <p className="text-xs text-gray-600">Expected return</p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-6">Top Government Colleges</h3>
              <div className="grid md:grid-cols-2 gap-6">
                {colleges.slice(0, 6).map((college) => (
                  <div key={college.id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-lg mb-1">{college.name}</h4>
                        <p className="text-sm text-gray-600">📍 {college.location}, {college.state}</p>
                      </div>
                      {college.rating && (
                        <span className="bg-yellow-100 text-yellow-700 text-sm px-2 py-1 rounded-full font-medium">
                          ⭐ {college.rating}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2 mt-4">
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
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Facilities:</p>
                        <div className="flex flex-wrap gap-2">
                          {college.facilities.slice(0, 4).map((facility, i) => (
                            <span key={i} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                              {facility}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-6">Available Scholarships</h3>
              <div className="grid md:grid-cols-2 gap-6">
                {scholarships.map((scholarship) => (
                  <div key={scholarship.id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-orange-500">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-lg">{scholarship.name}</h4>
                      <Award className="w-6 h-6 text-orange-500" />
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{scholarship.description}</p>
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Provider:</span>
                        <span className="text-sm font-medium">{scholarship.provider}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Amount:</span>
                        <span className="text-lg font-bold text-green-600">
                          ₹{scholarship.amount.toLocaleString()}
                        </span>
                      </div>
                      {scholarship.deadline && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Deadline:</span>
                          <span className="text-sm font-medium text-red-600">
                            {new Date(scholarship.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-xs font-medium text-gray-700 mb-1">Eligibility:</p>
                      <div className="text-xs text-gray-600 space-y-1">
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
                        className="block w-full text-center bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors mt-4"
                      >
                        Apply Now
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                Key Insights for Parents
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span><strong>Government colleges</strong> offer quality education at 70-80% lower fees compared to private institutions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span><strong>Engineering and Technology</strong> courses show the highest ROI with 150-200% returns within 5 years of graduation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span><strong>Scholarships</strong> can reduce education costs by ₹20,000-80,000 per year. Apply early to maximize chances.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span><strong>High-demand careers</strong> in Technology, Healthcare, and Finance show 25-40% job growth annually.</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
