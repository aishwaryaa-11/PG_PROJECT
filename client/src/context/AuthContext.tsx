import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

// Define Student Interface
export interface Student {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'owner' | 'admin';
  college?: string;
  course?: string;
  year?: string;
  avatarUrl: string;
  hasRoommateProfile?: boolean;
  budget?: number;
  foodPreference?: string;
  smoking?: string;
  drinking?: string;
  sleepTime?: string;
  wakeTime?: string;
  studyHabits?: string;
  cleanliness?: string;
  bio?: string;
}

// Define Auth Context Type
interface AuthContextType {
  user: Student | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Omit<Student, 'id' | 'avatarUrl'> & { password: string; avatarFile?: File; adminPasscode?: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (updatedData: Partial<Student> & { avatarFile?: File }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to map Supabase profile to frontend Student interface
const mapProfileToStudent = (data: any): Student => {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role || 'student',
    college: data.college,
    course: data.course,
    year: data.year,
    avatarUrl: data.avatar_url,
    hasRoommateProfile: data.has_roommate_profile || false,
    budget: data.budget,
    foodPreference: data.food_preference,
    smoking: data.smoking,
    drinking: data.drinking,
    sleepTime: data.sleep_time,
    wakeTime: data.wake_time,
    studyHabits: data.study_habits,
    cleanliness: data.cleanliness,
    bio: data.bio,
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Student | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and listen to auth state changes
  useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setToken(session.access_token);
        await loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    };

    fetchSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        setToken(session.access_token);
        await loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setToken(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error('Error fetching profile:', error);
      } else if (data) {
        setUser(mapProfileToStudent(data));
      }
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (userId: string, file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Math.random()}.${fileExt}`;
    const filePath = `avatars/${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Error uploading avatar:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message || 'Login failed');
      }
      // state updates handled by onAuthStateChange
    } finally {
      // setLoading(false) is handled in loadUserProfile
    }
  };

  const register = async (userData: Omit<Student, 'id' | 'avatarUrl'> & { password: string; avatarFile?: File; adminPasscode?: string }) => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            name: userData.name,
            role: userData.role || 'student',
          }
        }
      });

      if (authError) throw new Error(authError.message || 'Registration failed');
      
      const userId = authData.user?.id;
      if (!userId) throw new Error('User creation failed');

      // 2. Upload Avatar if present
      let avatarUrl = '';
      if (userData.avatarFile) {
        avatarUrl = await uploadAvatar(userId, userData.avatarFile) || '';
      }

      // 3. Update profile with additional info
      const profileUpdates: any = {
        college: userData.college,
        course: userData.course,
        year: userData.year,
        avatar_url: avatarUrl
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', userId);

      if (profileError) {
        console.error('Error updating profile with extra details:', profileError);
      }
      
      // Note: Admin passcode logic should ideally be an edge function or secure validation
      // state updates handled by onAuthStateChange
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (updatedData: Partial<Student> & { avatarFile?: File }) => {
    if (!user) throw new Error('Not authenticated');

    setLoading(true);
    try {
      let avatarUrl = user.avatarUrl;
      if (updatedData.avatarFile) {
        const newAvatarUrl = await uploadAvatar(user.id, updatedData.avatarFile);
        if (newAvatarUrl) avatarUrl = newAvatarUrl;
      }

      const updates: any = {};
      if (updatedData.name !== undefined) updates.name = updatedData.name;
      if (updatedData.college !== undefined) updates.college = updatedData.college;
      if (updatedData.course !== undefined) updates.course = updatedData.course;
      if (updatedData.year !== undefined) updates.year = updatedData.year;
      if (avatarUrl !== user.avatarUrl) updates.avatar_url = avatarUrl;
      
      // Map Roommate profile fields if they are updated here
      if (updatedData.budget !== undefined) updates.budget = updatedData.budget;
      if (updatedData.foodPreference !== undefined) updates.food_preference = updatedData.foodPreference;
      if (updatedData.smoking !== undefined) updates.smoking = updatedData.smoking;
      if (updatedData.drinking !== undefined) updates.drinking = updatedData.drinking;
      if (updatedData.sleepTime !== undefined) updates.sleep_time = updatedData.sleepTime;
      if (updatedData.wakeTime !== undefined) updates.wake_time = updatedData.wakeTime;
      if (updatedData.studyHabits !== undefined) updates.study_habits = updatedData.studyHabits;
      if (updatedData.cleanliness !== undefined) updates.cleanliness = updatedData.cleanliness;
      if (updatedData.bio !== undefined) updates.bio = updatedData.bio;
      
      // If we are passing any of the roommate fields, mark has_roommate_profile = true
      if (updatedData.budget !== undefined || updatedData.foodPreference !== undefined) {
         updates.has_roommate_profile = true;
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message || 'Profile update failed');
      }

      setUser(mapProfileToStudent(data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
