'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { UserRole, UserProfile as UserProfileType, Subscription, LocalHeroAssignment } from '@/lib/types/roles';
import { getRolePermissions, RolePermissions } from '@/lib/permissions';

export type { UserRole };

export interface UserProfile extends UserProfileType {
  subscriptions?: Subscription[];
  assignedCities?: string[];
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  permissions: RolePermissions;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any }>;
  signUpAsOwner: (email: string, password: string, fullName: string, businessName: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  getAssignedCities: () => string[];
  hasCustomerPro: () => boolean;
  hasOwnerPro: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<RolePermissions>(getRolePermissions(null, []));
  const router = useRouter();

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        setUserProfile(null);
        setPermissions(getRolePermissions(null, []));
        return;
      }

      const { data: subscriptionsData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId);

      const { data: assignmentsData } = await supabase
        .from('local_hero_assignments')
        .select('city_name')
        .eq('user_id', userId)
        .eq('is_active', true);

      const profile: UserProfile = {
        ...profileData,
        subscriptions: subscriptionsData || [],
        assignedCities: assignmentsData?.map((a: any) => a.city_name) || [],
      };

      setUserProfile(profile);
      setPermissions(getRolePermissions(profile.role, profile.subscriptions || []));
    } catch (error) {
      console.error('Error loading user profile:', error);
      setUserProfile(null);
      setPermissions(getRolePermissions(null, []));
    }
  };

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        console.log('[AuthContext] Initializing authentication...');
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('[AuthContext] Error getting session:', error);
          if (mounted) {
            setLoading(false);
          }
          return;
        }

        console.log('[AuthContext] Session retrieved:', session ? 'User logged in' : 'No session');

        if (mounted) {
          setUser(session?.user ?? null);
          if (session?.user) {
            console.log('[AuthContext] Loading user profile for:', session.user.email);
            await loadUserProfile(session.user.id);
            if (mounted) setLoading(false);
          } else {
            console.log('[AuthContext] No user session found');
            setLoading(false);
          }
        }
      } catch (err) {
        console.error('[AuthContext] Fatal error during auth initialization:', err);
        if (mounted) {
          setUser(null);
          setUserProfile(null);
          setLoading(false);
        }
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('[AuthContext] Auth state changed:', event, session ? 'User present' : 'No user');

      setUser(session?.user ?? null);
      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        setUserProfile(null);
        setPermissions(getRolePermissions(null, []));
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || '',
          },
        },
      });

      if (error) {
        console.error('Supabase signup error:', error);
        return { error };
      }

      return { error: null };
    } catch (err: any) {
      console.error('Signup failed:', err);

      // Check for common error patterns
      if (err.message?.includes('ERR_NAME_NOT_RESOLVED') || err.message?.includes('Failed to fetch')) {
        return {
          error: {
            message: 'Cannot connect to authentication service. Please check your Supabase credentials in the .env file.',
            name: 'ConnectionError',
            status: 0,
          } as any,
        };
      }

      return {
        error: {
          message: err.message || 'An unexpected error occurred during signup',
          name: 'UnknownError',
          status: 500,
        } as any,
      };
    }
  };

  const signUpAsOwner = async (email: string, password: string, fullName: string, businessName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          business_name: businessName,
        },
      },
    });

    if (error) return { error };

    if (data.user) {
      await supabase
        .from('user_profiles')
        .update({ role: 'owner' })
        .eq('id', data.user.id);
    }

    return { error: null };
  };

  const signOut = async () => {
    try {
      console.log('[AuthContext] Signing out...');
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('[AuthContext] Error during signOut:', error);
        // Still clear local state even if Supabase call fails
      } else {
        console.log('[AuthContext] Successfully signed out from Supabase');
      }

      // Always clear local state
      setUser(null);
      setUserProfile(null);
      setPermissions(getRolePermissions(null, []));

      console.log('[AuthContext] Local state cleared, redirecting to home...');
      router.push('/');
      router.refresh();
    } catch (error) {
      console.error('[AuthContext] Fatal error signing out:', error);
      // Still try to clear local state and redirect
      setUser(null);
      setUserProfile(null);
      setPermissions(getRolePermissions(null, []));
      router.push('/');
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadUserProfile(user.id);
    }
  };

  const getAssignedCities = (): string[] => {
    return userProfile?.assignedCities || [];
  };

  const hasCustomerPro = (): boolean => {
    return userProfile?.subscriptions?.some(
      sub => sub.subscription_type === 'customer_subscription' && sub.plan_tier === 'pro' && sub.status === 'active'
    ) || false;
  };

  const hasOwnerPro = (): boolean => {
    return userProfile?.subscriptions?.some(
      sub => sub.subscription_type === 'owner_subscription' && sub.plan_tier === 'pro' && sub.status === 'active'
    ) || false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        permissions,
        signIn,
        signUp,
        signUpAsOwner,
        signOut,
        refreshProfile,
        getAssignedCities,
        hasCustomerPro,
        hasOwnerPro
      }}
    >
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
