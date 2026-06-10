import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_URL } from '../config';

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

// Helper to map Mongoose user schema to frontend Student interface
const mapBackendUserToStudent = (data: any): Student => {
  return {
    id: data._id || data.id,
    name: data.name,
    email: data.email,
    role: data.role || 'student',
    college: data.college,
    course: data.course,
    year: data.year,
    avatarUrl: data.avatarUrl,
    hasRoommateProfile: data.hasRoommateProfile || false,
    budget: data.budget,
    foodPreference: data.foodPreference,
    smoking: data.smoking,
    drinking: data.drinking,
    sleepTime: data.sleepTime,
    wakeTime: data.wakeTime,
    studyHabits: data.studyHabits,
    cleanliness: data.cleanliness,
    bio: data.bio,
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Student | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and check for existing token in localStorage
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('staymate_token');
      if (storedToken) {
        try {
          const res = await fetch(`${API_URL}/auth/me`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${storedToken}`,
            },
          });

          const resData = await res.json();
          if (resData.success) {
            const student = mapBackendUserToStudent(resData.data);
            setUser(student);
            setToken(storedToken);
          } else {
            // Token invalid or expired
            localStorage.removeItem('staymate_token');
          }
        } catch (error) {
          console.error('Session restore failed:', error);
          // On network errors, we retain token to avoid aggressive logouts
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.message || 'Login failed');
      }

      const userToken = resData.data.token;
      const student = mapBackendUserToStudent(resData.data);

      localStorage.setItem('staymate_token', userToken);
      setUser(student);
      setToken(userToken);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Omit<Student, 'id' | 'avatarUrl'> & { password: string; avatarFile?: File; adminPasscode?: string }) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', userData.name);
      formData.append('email', userData.email);
      formData.append('password', userData.password);
      formData.append('role', userData.role || 'student');
      if (userData.college) formData.append('college', userData.college);
      if (userData.course) formData.append('course', userData.course);
      if (userData.year) formData.append('year', userData.year);
      if (userData.adminPasscode) formData.append('adminPasscode', userData.adminPasscode);
      if (userData.avatarFile) {
        formData.append('avatar', userData.avatarFile);
      }

      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        body: formData,
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.message || 'Registration failed');
      }

      const userToken = resData.data.token;
      const student = mapBackendUserToStudent(resData.data);

      localStorage.setItem('staymate_token', userToken);
      setUser(student);
      setToken(userToken);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('staymate_token');
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (updatedData: Partial<Student> & { avatarFile?: File }) => {
    if (!user || !token) throw new Error('Not authenticated');

    setLoading(true);
    try {
      const formData = new FormData();
      if (updatedData.name) formData.append('name', updatedData.name);
      if (updatedData.college) formData.append('college', updatedData.college);
      if (updatedData.course) formData.append('course', updatedData.course);
      if (updatedData.year) formData.append('year', updatedData.year);
      if (updatedData.avatarFile) {
        formData.append('avatar', updatedData.avatarFile);
      }

      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.message || 'Profile update failed');
      }

      const userToken = resData.data.token;
      const student = mapBackendUserToStudent(resData.data);

      localStorage.setItem('staymate_token', userToken);
      setUser(student);
      setToken(userToken);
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
