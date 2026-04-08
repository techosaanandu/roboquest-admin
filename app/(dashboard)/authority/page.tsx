"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { authorityApi } from "@/lib/api";
import { Authority } from "@/types";
import {
  Shield,
  Plus,
  Building2,
  Users,
  Mail,
  ChevronRight,
  Search,
  School,
  Activity,
  UserCheck2,
  MoreVertical,
  Loader2
} from "lucide-react";

export default function AuthorityPage() {
  const { user } = useAuth();
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAuthorities = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const token = await user.getIdToken();
        const data = await authorityApi.getAll(token);
        setAuthorities(data);
      } catch (error) {
        console.error("Error fetching authorities:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAuthorities();
  }, [user]);

  const stats = [
    { label: "Total Authorities", value: authorities.length, icon: Shield, color: "blue" },
    { label: "Active Schools", value: "12", icon: School, color: "indigo" },
    { label: "Total Students", value: "1,240", icon: Users, color: "amber" },
    { label: "System Health", value: "98%", icon: Activity, color: "green" },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12">
      {/* Premium Header Section */}
      <div className="relative overflow-hidden rounded-[32px] bg-linear-to-br from-indigo-600 via-blue-600 to-blue-700 p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 opacity-10">
          <Shield size={400} />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-bold tracking-wide uppercase">
              <UserCheck2 size={14} />
              Platform Management
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Educational <br />Authorities
            </h1>
            <p className="text-blue-100 text-lg max-w-xl font-medium leading-relaxed">
              Manage and oversee administrative access for teachers, principals, and school authorities across your educational ecosystem.
            </p>
          </div>

          <button
            className="group relative flex items-center gap-3 bg-white text-blue-600 px-8 py-5 rounded-2xl font-black text-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl hover:shadow-blue-900/20 shadow-white/10"
            onClick={() => alert("This feature will be connected to your backend API.")}
          >
            <div className="h-8 w-8 bg-blue-50 rounded-lg flex items-center justify-center transition-transform group-hover:rotate-90">
              <Plus className="h-5 w-5" />
            </div>
            <span>Add Authority</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-5 group">
            <div className={`h-14 w-14 rounded-2xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 group-hover:scale-110 transition-transform duration-500`}>
              <stat.icon size={26} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
              <p className="text-2xl font-black text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-[24px] border border-gray-100 shadow-xs">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search authorities by name, email or school..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-400 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 italic">
            {authorities.length} authorities registered
          </span>
        </div>
      </div>

      {/* Authorities Grid */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full py-24 flex flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-500 font-bold animate-pulse">Loading authorities...</p>
          </div>
        ) : authorities.length === 0 ? (
          <div className="col-span-full py-24 flex flex-col items-center justify-center bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-200">
            <div className="h-20 w-20 bg-white rounded-3xl shadow-lg flex items-center justify-center mb-6 text-gray-300">
              <Shield size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">No Authorities Found</h2>
            <p className="text-gray-500 font-medium">Start by onboarding your first school administrator.</p>
          </div>
        ) : (
          authorities.map((auth) => (
            <div
              key={auth.id}
              className="group relative flex flex-col bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 overflow-hidden"
            >
              {/* Card Header Color Strip */}
              <div className="h-2 bg-linear-to-r from-blue-500 to-indigo-600" />

              <div className="p-8 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="h-16 w-16 bg-linear-to-br from-blue-50 to-indigo-50 rounded-2xl text-blue-600 flex items-center justify-center font-black text-2xl border border-blue-100 overflow-hidden group-hover:scale-105 transition-transform duration-500">
                        {auth.firstName?.[0]}{auth.lastName?.[0]}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-white ${auth.isActive ? 'bg-green-500' : 'bg-red-500'} shadow-sm`}></div>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gray-900 leading-tight">{auth.firstName} {auth.lastName}</h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-blue-100">
                          {auth.role.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-xl transition-colors">
                    <MoreVertical size={20} />
                  </button>
                </div>

                <div className="grid gap-3 pt-2">
                  <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100 group-hover:bg-white transition-colors duration-500">
                    <div className="h-9 w-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-gray-400">
                      <Mail size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email Address</span>
                      <span className="text-[13px] font-bold text-gray-700">{auth.email}</span>
                    </div>
                  </div>

                  {auth.school && (
                    <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100 group-hover:bg-white transition-colors duration-500">
                      <div className="h-9 w-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-gray-400">
                        <Building2 size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Institution</span>
                        <span className="text-[13px] font-bold text-gray-700">{auth.school.name}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                  <button className="h-10 px-4 flex items-center gap-2 text-sm font-black text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                    View More
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
