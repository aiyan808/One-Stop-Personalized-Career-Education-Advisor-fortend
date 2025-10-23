import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, Profile, isSupabaseConfigured } from '../lib/supabase';
import apiService from '../services/apiService';

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, userData: { full_name: string; user_type: 'student' | 'parent' }) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Using backend-only authentication.');
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadProfile(session.user.id);
        } else {
          setProfile(null);
          setLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: { full_name: string; user_type: 'student' | 'parent' }) => {
    if (!isSupabaseConfigured()) {
      // Use backend-only authentication
      try {
        const response = await apiService.signup({
          full_name: userData.full_name,
          email,
          password,
          user_type: userData.user_type,
          phone: '',
          date_of_birth: '',
          location: '',
          stream: '',
          grade: ''
        });
        
        // Create a mock user object for the context
        const mockUser = {
          id: response.user?.id || 'mock-id',
          email: email,
          user_metadata: { full_name: userData.full_name },
          app_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          email_confirmed_at: new Date().toISOString(),
          last_sign_in_at: new Date().toISOString(),
          role: 'authenticated',
          phone: '',
          confirmed_at: new Date().toISOString(),
          recovery_sent_at: undefined,
          new_email: undefined,
          invited_at: undefined,
          action_link: undefined,
          email_change_sent_at: undefined,
          new_phone: undefined,
          phone_change_sent_at: undefined,
          phone_confirmed_at: undefined,
          email_change_confirm_status: 0,
          banned_until: undefined,
          is_anonymous: false
        } as unknown as User;
        
        setUser(mockUser);
        setProfile({
          id: mockUser.id,
          user_type: userData.user_type,
          full_name: userData.full_name,
          email: email,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
        
        return;
      } catch (error) {
        throw error;
      }
    }

    // First, create user in Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;
    
    if (data.user) {
      // Create profile in Supabase
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            email,
            full_name: userData.full_name,
            user_type: userData.user_type,
          },
        ]);

      if (profileError) throw profileError;

      // Also register user in backend API for additional features
      try {
        await apiService.signup({
          full_name: userData.full_name,
          email,
          password,
          user_type: userData.user_type,
          phone: '',
          date_of_birth: '',
          location: '',
          stream: '',
          grade: ''
        });
      } catch (apiError) {
        console.warn('Backend registration failed, but Supabase registration succeeded:', apiError);
        // Don't throw error here as Supabase registration was successful
      }
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured()) {
      // Use backend-only authentication
      try {
        const response = await apiService.login({ email, password });
        
        // Create a mock user object for the context
        const mockUser = {
          id: response.user?.id || 'mock-id',
          email: email,
          user_metadata: { full_name: response.user?.full_name || 'User' },
          app_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          email_confirmed_at: new Date().toISOString(),
          last_sign_in_at: new Date().toISOString(),
          role: 'authenticated',
          phone: '',
          confirmed_at: new Date().toISOString(),
          recovery_sent_at: undefined,
          new_email: undefined,
          invited_at: undefined,
          action_link: undefined,
          email_change_sent_at: undefined,
          new_phone: undefined,
          phone_change_sent_at: undefined,
          phone_confirmed_at: undefined,
          email_change_confirm_status: 0,
          banned_until: undefined,
          is_anonymous: false
        } as unknown as User;
        
        setUser(mockUser);
        setProfile({
          id: mockUser.id,
          user_type: response.user?.user_type || 'student',
          full_name: response.user?.full_name || 'User',
          email: email,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
        
        return;
      } catch (error) {
        throw error;
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
  };

  const signOut = async () => {
    if (!isSupabaseConfigured()) {
      // Backend-only sign out
      setUser(null);
      setProfile(null);
      setSession(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
