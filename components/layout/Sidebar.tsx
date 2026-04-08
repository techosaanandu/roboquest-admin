"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Users, Shield, LogOut, UserCircle, Cpu } from "lucide-react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Courses", href: "/courses", icon: BookOpen },
    { name: "Students", href: "/students", icon: Users },
    { name: "Authority", href: "/authority", icon: Shield },
    { name: "Components", href: "/lab-components", icon: Cpu },
];

import { useLayout } from "@/contexts/layout-context";

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { userData } = useAuth();
    const { isSidebarOpen } = useLayout();

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/login");
    };

    return (
        <div className={`
            fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-gray-900 px-4 py-8 text-white shadow-2xl transition-transform duration-300 ease-in-out
            lg:static lg:translate-x-0
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}>
            <div className="mb-10 px-4">
                <h1 className="text-2xl font-black tracking-tighter text-blue-400">
                    KIDS<span className="text-white">LEARN</span>
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Admin Control Center</p>
            </div>

            <nav className="flex-1 space-y-2">
                {navigation.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${isActive
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40 translate-x-1"
                                : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                }`}
                        >
                            <item.icon className={`h-5 w-5 ${isActive ? "text-white" : "text-gray-500"}`} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto border-t border-gray-800 pt-6 space-y-4">
                {/* User Profile Summary - Clickable link to Profile */}
                <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:bg-gray-800 hover:border-blue-500/50 transition-all group"
                >
                    {userData?.profilePicture ? (
                        <img
                            src={userData.profilePicture}
                            alt="Avatar"
                            className="h-10 w-10 rounded-full border border-gray-700 object-cover group-hover:border-blue-500 transition-colors"
                        />
                    ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-900/50 text-blue-400 border border-blue-800/50 group-hover:border-blue-500 transition-colors">
                            <UserCircle className="h-6 w-6" />
                        </div>
                    )}
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                            {userData?.firstName} {userData?.lastName}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-blue-500 tracking-tighter">
                            {userData?.role?.replace('_', ' ')}
                        </p>
                    </div>
                </Link>

                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-400 transition-all hover:bg-red-900/20 hover:text-red-400"
                >
                    <LogOut className="h-5 w-5" />
                    Logout
                </button>
            </div>
        </div>
    );
}
