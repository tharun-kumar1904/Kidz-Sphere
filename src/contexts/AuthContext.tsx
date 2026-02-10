import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUp: (email: string, password: string, displayName: string) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    isAuthenticated: boolean;
    displayName: string;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    loading: true,
    signIn: async () => ({ error: null }),
    signUp: async () => ({ error: null }),
    signOut: async () => { },
    isAuthenticated: false,
    displayName: "",
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) return { error: error.message };

        // Keep localStorage compatibility for existing pages
        localStorage.setItem("userEmail", email);
        localStorage.setItem("currentUser", email.split("@")[0]);

        return { error: null };
    };

    const signUp = async (email: string, password: string, displayName: string) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { display_name: displayName } },
        });

        if (error) return { error: error.message };

        localStorage.setItem("userEmail", email);
        localStorage.setItem("currentUser", displayName);

        return { error: null };
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        localStorage.removeItem("userEmail");
        localStorage.removeItem("currentUser");
    };

    const displayName = user?.user_metadata?.display_name || localStorage.getItem("currentUser") || "Explorer";
    const isAuthenticated = !!user || !!localStorage.getItem("currentUser"); // Backward compatible

    return (
        <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut, isAuthenticated, displayName }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
