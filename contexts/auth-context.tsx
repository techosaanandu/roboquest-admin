"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { User as CustomUser, UserRole } from "@/types";

interface AuthContextType {
    user: User | null;
    userData: CustomUser | null;
    token: string | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userData: null,
    token: null,
    loading: true
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<CustomUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log("🔥 Firebase Auth State Changed. User:", firebaseUser ? firebaseUser.uid : "Null");
            setUser(firebaseUser);

            if (firebaseUser) {
                // Get ID token
                const idToken = await firebaseUser.getIdToken();
                setToken(idToken);

                // In a real app, you would fetch this from your backend API or Firestore
                const mockProfile: CustomUser = {
                    id: firebaseUser.uid,
                    firstName: firebaseUser.displayName?.split(' ')[0] || "Admin",
                    lastName: firebaseUser.displayName?.split(' ')[1] || "User",
                    profilePicture: firebaseUser.photoURL || undefined,
                    role: 'super_admin' as UserRole,
                    createdAt: Date.now(),
                };
                console.log("👤 Setting mock user profile data...");
                setUserData(mockProfile);
            } else {
                setUserData(null);
                setToken(null);
            }

            setLoading(false);
            console.log("⌛ Auth Loading Finished.");
        });

        return () => unsubscribe();
    }, [router]);

    return (
        <AuthContext.Provider value={{ user, userData, token, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
