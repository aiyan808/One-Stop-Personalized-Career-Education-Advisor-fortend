import { useState } from 'react';
import { X, User, Mail, Eye, EyeOff, Phone, MapPin, Calendar, GraduationCap, BookOpen, Target, DollarSign, Briefcase, Award, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/apiService';

type RegistrationPageProps = {
  onClose: () => void;
  defaultUserType: 'student' | 'parent';
};

type StudentFormData = {
  // Basic Info
  full_name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  date_of_birth: string;
  location: string;
  state: string;
  
  // Academic Info
  current_grade: string;
  stream: string;
  subjects: string[];
  academic_performance: string;
  board: string;
  
  // Career Interests
  career_interests: string[];
  preferred_courses: string[];
  preferred_colleges: string[];
  budget_range: string;
  
  // Additional Info
  extracurricular_activities: string[];
  achievements: string;
  family_income: string;
  special_requirements: string;
};

type ParentFormData = {
  // Basic Info
  full_name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  location: string;
  state: string;
  
  // Child Info
  child_name: string;
  child_grade: string;
  child_stream: string;
  child_subjects: string[];
  child_performance: string;
  
  // Financial Info
  family_income: string;
  budget_range: string;
  financial_aid_needed: boolean;
  
  // Preferences
  preferred_courses: string[];
  preferred_colleges: string[];
  location_preference: string;
  
  // Additional Info
  expectations: string;
  concerns: string;
};

export default function RegistrationPage({ onClose, defaultUserType }: RegistrationPageProps) {
  const [userType, setUserType] = useState<'student' | 'parent'>(defaultUserType);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const { signUp } = useAuth();

  const [studentData, setStudentData] = useState<StudentFormData>({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    date_of_birth: '',
    location: '',
    state: '',
    current_grade: '',
    stream: '',
    subjects: [],
    academic_performance: '',
    board: '',
    career_interests: [],
    preferred_courses: [],
    preferred_colleges: [],
    budget_range: '',
    extracurricular_activities: [],
    achievements: '',
    family_income: '',
    special_requirements: ''
  });

  const [parentData, setParentData] = useState<ParentFormData>({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: '',
    state: '',
    child_name: '',
    child_grade: '',
    child_stream: '',
    child_subjects: [],
    child_performance: '',
    family_income: '',
    budget_range: '',
    financial_aid_needed: false,
    preferred_courses: [],
    preferred_colleges: [],
    location_preference: '',
    expectations: '',
    concerns: ''
  });

  const totalSteps = userType === 'student' ? 4 : 4;

  const handleStudentDataChange = (field: keyof StudentFormData, value: any) => {
    setStudentData(prev => ({ ...prev, [field]: value }));
  };

  const handleParentDataChange = (field: keyof ParentFormData, value: any) => {
    setParentData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (field: string, value: string, isAdd: boolean, userType: 'student' | 'parent') => {
    if (userType === 'student') {
      const currentArray = studentData[field as keyof StudentFormData] as string[];
      const newArray = isAdd 
        ? [...currentArray, value]
        : currentArray.filter(item => item !== value);
      handleStudentDataChange(field as keyof StudentFormData, newArray);
    } else {
      const currentArray = parentData[field as keyof ParentFormData] as string[];
      const newArray = isAdd 
        ? [...currentArray, value]
        : currentArray.filter(item => item !== value);
      handleParentDataChange(field as keyof ParentFormData, newArray);
    }
  };

  const validateStep = (step: number): boolean => {
    if (userType === 'student') {
      switch (step) {
        case 1:
          return !!(studentData.full_name && studentData.email && studentData.password && 
                   studentData.confirmPassword && studentData.phone && studentData.date_of_birth);
        case 2:
          return !!(studentData.current_grade && studentData.stream && studentData.academic_performance);
        case 3:
          return studentData.career_interests.length > 0;
        case 4:
          return true; // Optional step
        default:
          return false;
      }
    } else {
      switch (step) {
        case 1:
          return !!(parentData.full_name && parentData.email && parentData.password && 
                   parentData.confirmPassword && parentData.phone);
        case 2:
          return !!(parentData.child_name && parentData.child_grade && parentData.child_stream);
        case 3:
          return !!(parentData.family_income && parentData.budget_range);
        case 4:
          return true; // Optional step
        default:
          return false;
      }
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      setError('');
    } else {
      setError('Please fill in all required fields');
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError('');
  };

  const handleSubmit = async () => {
    if (studentData.password !== studentData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userData = userType === 'student' ? {
        full_name: studentData.full_name,
        email: studentData.email,
        password: studentData.password,
        user_type: 'student',
        phone: studentData.phone,
        date_of_birth: studentData.date_of_birth,
        location: studentData.location,
        state: studentData.state,
        current_grade: studentData.current_grade,
        stream: studentData.stream,
        subjects: studentData.subjects,
        academic_performance: studentData.academic_performance,
        board: studentData.board,
        career_interests: studentData.career_interests,
        preferred_courses: studentData.preferred_courses,
        preferred_colleges: studentData.preferred_colleges,
        budget_range: studentData.budget_range,
        extracurricular_activities: studentData.extracurricular_activities,
        achievements: studentData.achievements,
        family_income: studentData.family_income,
        special_requirements: studentData.special_requirements
      } : {
        full_name: parentData.full_name,
        email: parentData.email,
        password: parentData.password,
        user_type: 'parent',
        phone: parentData.phone,
        location: parentData.location,
        state: parentData.state,
        child_name: parentData.child_name,
        child_grade: parentData.child_grade,
        child_stream: parentData.child_stream,
        child_subjects: parentData.child_subjects,
        child_performance: parentData.child_performance,
        family_income: parentData.family_income,
        budget_range: parentData.budget_range,
        financial_aid_needed: parentData.financial_aid_needed,
        preferred_courses: parentData.preferred_courses,
        preferred_colleges: parentData.preferred_colleges,
        location_preference: parentData.location_preference,
        expectations: parentData.expectations,
        concerns: parentData.concerns
      };

      // Register with backend API
      await apiService.signup(userData);
      
      // Register with Supabase (if configured)
      await signUp(userData.email, userData.password, {
        full_name: userData.full_name,
        user_type: userData.user_type
      });

      onClose();
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div key={i} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
            i + 1 <= currentStep 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-600'
          }`}>
            {i + 1}
          </div>
          {i < totalSteps - 1 && (
            <div className={`w-16 h-1 mx-2 ${
              i + 1 < currentStep ? 'bg-blue-600' : 'bg-gray-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderBasicInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {userType === 'student' ? 'Student Information' : 'Parent Information'}
        </h2>
        <p className="text-gray-600">Let's start with your basic details</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User className="w-4 h-4 inline mr-2" />
            Full Name *
          </label>
          <input
            type="text"
            value={userType === 'student' ? studentData.full_name : parentData.full_name}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('full_name', e.target.value)
              : handleParentDataChange('full_name', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your full name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Mail className="w-4 h-4 inline mr-2" />
            Email Address *
          </label>
          <input
            type="email"
            value={userType === 'student' ? studentData.email : parentData.email}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('email', e.target.value)
              : handleParentDataChange('email', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password *
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={userType === 'student' ? studentData.password : parentData.password}
              onChange={(e) => userType === 'student' 
                ? handleStudentDataChange('password', e.target.value)
                : handleParentDataChange('password', e.target.value)
              }
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Create a strong password"
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password *
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={userType === 'student' ? studentData.confirmPassword : parentData.confirmPassword}
              onChange={(e) => userType === 'student' 
                ? handleStudentDataChange('confirmPassword', e.target.value)
                : handleParentDataChange('confirmPassword', e.target.value)
              }
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Confirm your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Phone className="w-4 h-4 inline mr-2" />
            Phone Number *
          </label>
          <input
            type="tel"
            value={userType === 'student' ? studentData.phone : parentData.phone}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('phone', e.target.value)
              : handleParentDataChange('phone', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="+91 9876543210"
            required
          />
        </div>

        {userType === 'student' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Date of Birth *
            </label>
            <input
              type="date"
              value={studentData.date_of_birth}
              onChange={(e) => handleStudentDataChange('date_of_birth', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-2" />
            Location *
          </label>
          <input
            type="text"
            value={userType === 'student' ? studentData.location : parentData.location}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('location', e.target.value)
              : handleParentDataChange('location', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="City, State"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State *
          </label>
          <select
            value={userType === 'student' ? studentData.state : parentData.state}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('state', e.target.value)
              : handleParentDataChange('state', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select State</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Arunachal Pradesh">Arunachal Pradesh</option>
            <option value="Assam">Assam</option>
            <option value="Bihar">Bihar</option>
            <option value="Chhattisgarh">Chhattisgarh</option>
            <option value="Goa">Goa</option>
            <option value="Gujarat">Gujarat</option>
            <option value="Haryana">Haryana</option>
            <option value="Himachal Pradesh">Himachal Pradesh</option>
            <option value="Jharkhand">Jharkhand</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Kerala">Kerala</option>
            <option value="Madhya Pradesh">Madhya Pradesh</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Manipur">Manipur</option>
            <option value="Meghalaya">Meghalaya</option>
            <option value="Mizoram">Mizoram</option>
            <option value="Nagaland">Nagaland</option>
            <option value="Odisha">Odisha</option>
            <option value="Punjab">Punjab</option>
            <option value="Rajasthan">Rajasthan</option>
            <option value="Sikkim">Sikkim</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Telangana">Telangana</option>
            <option value="Tripura">Tripura</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="Uttarakhand">Uttarakhand</option>
            <option value="West Bengal">West Bengal</option>
            <option value="Delhi">Delhi</option>
            <option value="Chandigarh">Chandigarh</option>
            <option value="Puducherry">Puducherry</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderAcademicInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {userType === 'student' ? 'Academic Information' : 'Child\'s Academic Information'}
        </h2>
        <p className="text-gray-600">
          {userType === 'student' 
            ? 'Tell us about your academic background' 
            : 'Tell us about your child\'s academic background'
          }
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <GraduationCap className="w-4 h-4 inline mr-2" />
            {userType === 'student' ? 'Current Grade/Class' : 'Child\'s Current Grade/Class'} *
          </label>
          <select
            value={userType === 'student' ? studentData.current_grade : parentData.child_grade}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('current_grade', e.target.value)
              : handleParentDataChange('child_grade', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select Grade</option>
            <option value="9th">9th Grade</option>
            <option value="10th">10th Grade</option>
            <option value="11th">11th Grade</option>
            <option value="12th">12th Grade</option>
            <option value="Graduated">Graduated</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <BookOpen className="w-4 h-4 inline mr-2" />
            Stream *
          </label>
          <select
            value={userType === 'student' ? studentData.stream : parentData.child_stream}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('stream', e.target.value)
              : handleParentDataChange('child_stream', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select Stream</option>
            <option value="Science">Science</option>
            <option value="Commerce">Commerce</option>
            <option value="Arts/Humanities">Arts/Humanities</option>
            <option value="Not Decided">Not Decided</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Academic Performance *
          </label>
          <select
            value={userType === 'student' ? studentData.academic_performance : parentData.child_performance}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('academic_performance', e.target.value)
              : handleParentDataChange('child_performance', e.target.value)
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select Performance</option>
            <option value="Excellent (90%+)">Excellent (90%+)</option>
            <option value="Very Good (80-89%)">Very Good (80-89%)</option>
            <option value="Good (70-79%)">Good (70-79%)</option>
            <option value="Average (60-69%)">Average (60-69%)</option>
            <option value="Below Average (&lt;60%)">Below Average (&lt;60%)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Board/Curriculum
          </label>
          <select
            value={userType === 'student' ? studentData.board : ''}
            onChange={(e) => userType === 'student' 
              ? handleStudentDataChange('board', e.target.value)
              : null
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select Board</option>
            <option value="CBSE">CBSE</option>
            <option value="ICSE">ICSE</option>
            <option value="State Board">State Board</option>
            <option value="IB">International Baccalaureate</option>
            <option value="IGCSE">IGCSE</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Favorite Subjects
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Economics', 'Computer Science', 'Art', 'Music', 'Sports'].map(subject => (
            <label key={subject} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={userType === 'student' 
                  ? studentData.subjects.includes(subject)
                  : parentData.child_subjects.includes(subject)
                }
                onChange={(e) => handleArrayChange(
                  userType === 'student' ? 'subjects' : 'child_subjects',
                  subject,
                  e.target.checked,
                  userType
                )}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{subject}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCareerInterestsStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Career Interests</h2>
        <p className="text-gray-600">What career paths interest you?</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Target className="w-4 h-4 inline mr-2" />
          Career Interests *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {['Engineering', 'Medicine', 'Business', 'Arts', 'Science', 'Law', 'Education', 'Technology', 'Design', 'Sports', 'Media', 'Government'].map(career => (
            <label key={career} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={userType === 'student' 
                  ? studentData.career_interests.includes(career)
                  : parentData.preferred_courses.includes(career)
                }
                onChange={(e) => handleArrayChange(
                  userType === 'student' ? 'career_interests' : 'preferred_courses',
                  career,
                  e.target.checked,
                  userType
                )}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{career}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <DollarSign className="w-4 h-4 inline mr-2" />
          Budget Range
        </label>
        <select
          value={userType === 'student' ? studentData.budget_range : parentData.budget_range}
          onChange={(e) => userType === 'student' 
            ? handleStudentDataChange('budget_range', e.target.value)
            : handleParentDataChange('budget_range', e.target.value)
          }
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select Budget Range</option>
          <option value="< 1 Lakh">Less than ₹1 Lakh per year</option>
          <option value="1-2 Lakhs">₹1-2 Lakhs per year</option>
          <option value="2-5 Lakhs">₹2-5 Lakhs per year</option>
          <option value="5-10 Lakhs">₹5-10 Lakhs per year</option>
          <option value="> 10 Lakhs">More than ₹10 Lakhs per year</option>
        </select>
      </div>

      {userType === 'parent' && (
        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={parentData.financial_aid_needed}
              onChange={(e) => handleParentDataChange('financial_aid_needed', e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Need financial aid/scholarships</span>
          </label>
        </div>
      )}
    </div>
  );

  const renderAdditionalInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Additional Information</h2>
        <p className="text-gray-600">Help us provide better recommendations</p>
      </div>

      {userType === 'student' ? (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Award className="w-4 h-4 inline mr-2" />
              Extracurricular Activities
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {['Sports', 'Music', 'Dance', 'Art', 'Debate', 'Drama', 'Volunteering', 'Leadership', 'Coding', 'Photography', 'Writing', 'Other'].map(activity => (
                <label key={activity} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={studentData.extracurricular_activities.includes(activity)}
                    onChange={(e) => handleArrayChange('extracurricular_activities', activity, e.target.checked, 'student')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{activity}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Achievements & Awards
            </label>
            <textarea
              value={studentData.achievements}
              onChange={(e) => handleStudentDataChange('achievements', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="List any achievements, awards, or recognitions..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Family Income Range
            </label>
            <select
              value={studentData.family_income}
              onChange={(e) => handleStudentDataChange('family_income', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Income Range</option>
              <option value="< 3 Lakhs">Less than ₹3 Lakhs per year</option>
              <option value="3-5 Lakhs">₹3-5 Lakhs per year</option>
              <option value="5-10 Lakhs">₹5-10 Lakhs per year</option>
              <option value="10-20 Lakhs">₹10-20 Lakhs per year</option>
              <option value="> 20 Lakhs">More than ₹20 Lakhs per year</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Requirements
            </label>
            <textarea
              value={studentData.special_requirements}
              onChange={(e) => handleStudentDataChange('special_requirements', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Any special requirements, accessibility needs, or additional information..."
            />
          </div>
        </>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Family Income Range *
            </label>
            <select
              value={parentData.family_income}
              onChange={(e) => handleParentDataChange('family_income', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select Income Range</option>
              <option value="< 3 Lakhs">Less than ₹3 Lakhs per year</option>
              <option value="3-5 Lakhs">₹3-5 Lakhs per year</option>
              <option value="5-10 Lakhs">₹5-10 Lakhs per year</option>
              <option value="10-20 Lakhs">₹10-20 Lakhs per year</option>
              <option value="> 20 Lakhs">More than ₹20 Lakhs per year</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location Preference
            </label>
            <select
              value={parentData.location_preference}
              onChange={(e) => handleParentDataChange('location_preference', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Preference</option>
              <option value="Same City">Same City</option>
              <option value="Same State">Same State</option>
              <option value="Metro Cities">Metro Cities</option>
              <option value="Anywhere in India">Anywhere in India</option>
              <option value="International">International</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expectations for Your Child
            </label>
            <textarea
              value={parentData.expectations}
              onChange={(e) => handleParentDataChange('expectations', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="What are your expectations for your child's education and career?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Concerns or Questions
            </label>
            <textarea
              value={parentData.concerns}
              onChange={(e) => handleParentDataChange('concerns', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Any concerns or questions about your child's education?"
            />
          </div>
        </>
      )}
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderBasicInfoStep();
      case 2:
        return renderAcademicInfoStep();
      case 3:
        return renderCareerInterestsStep();
      case 4:
        return renderAdditionalInfoStep();
      default:
        return renderBasicInfoStep();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Create {userType === 'student' ? 'Student' : 'Parent'} Account
            </h1>
            <p className="text-gray-600 text-sm">
              Step {currentStep} of {totalSteps}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:scale-110 transition-all duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-6">
          {renderStepIndicator()}
          {renderCurrentStep()}

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating Account...
                  </span>
                ) : (
                  'Create Account'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
