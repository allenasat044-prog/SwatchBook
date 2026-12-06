import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase.js';

const AuthContext = createContext(null);

// Same user shape as before: { id, name, email, role, createdAt }
async function loadProfile(authUser) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, email, role, created_at')
    .eq('id', authUser.id)
    .single();
  if (error) throw error;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    createdAt: data.created_at,
  };
}

function friendly(error) {
  const m = error?.message || '';
  // A failed invite check surfaces as a generic database error on signup.
  if (/database error/i.test(m)) return 'That invite code is not valid.';
  if (/already registered/i.test(m)) return 'An account with this email already exists.';
  if (/invalid login credentials/i.test(m)) return 'Email or password is incorrect.';
  if (/password/i.test(m) && /character/i.test(m)) return 'Use a password with at least 8 characters.';
  if (/fetch|network/i.test(m)) return 'Cannot reach Supabase. Check your connection and .env values.';
  return m || 'Something went wrong. Try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const sync = async (session) => {
      if (!session) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      try {
        const profile = await loadProfile(session.user);
        if (active) setUser(profile);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    // Fires once on load (INITIAL_SESSION) and on every login/logout.
    // Deferred with setTimeout so we never await Supabase inside this callback.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => sync(session), 0);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendly(error));
    setUser(await loadProfile(data.user));
  };

  const register = async ({ name, email, password, inviteCode }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: name.trim(), invite_code: inviteCode.trim() } },
    });
    if (error) throw new Error(friendly(error));
    if (!data.session) {
      throw new Error('Account created. Confirm your email, then log in.');
    }
    setUser(await loadProfile(data.user));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
