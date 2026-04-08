"use client";

import { useAuth } from "@/contexts/auth-context";
import {
  Users,
  BookOpen,
  Shield,
  Activity,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  UserCheck
} from "lucide-react";
import Link from "next/link";
import { Admin, SystemHealth } from "@/types";

export default function DashboardPage() {
  const { user } = useAuth();

  // Mocking the extra Admin fields
  const mockSystemHealth: SystemHealth = {
    status: 'healthy',
    uptime: 99.9
  };

  const timeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const stats = [
    {
      title: "Active Students",
      value: "1,284",
      change: "+12.5%",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Total Courses",
      value: "48",
      change: "+3 new",
      icon: BookOpen,
      color: "bg-purple-500",
    },
    {
      title: "Authorities",
      value: "24",
      change: "+2 this week",
      icon: Shield,
      color: "bg-green-500",
    },
    {
      title: "Engagement",
      value: "89%",
      change: "+5.2%",
      icon: TrendingUp,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            {timeGreeting()}, {user?.displayName?.split(" ")[0] || "Admin"}
          </h2>
          <p className="text-gray-500">
            System overview and key performance indicators.
          </p>
        </div>
        {/* Header Actions */}
        <div className="flex items-center gap-4">
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 shadow-sm border border-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all hover:shadow-md"
          >
            <UserCheck className="h-4 w-4 text-blue-600" />
            View Profile
          </Link>
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Status: <span className="text-green-600 font-bold uppercase">{mockSystemHealth.status}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color} text-white shadow-inner shadow-black/10 transition-transform group-hover:scale-110`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{stat.title}</p>
                <p className="mt-1 text-2xl font-black text-gray-900">
                  {stat.value}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-4">
              <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                <Activity className="h-3 w-3" />
                {stat.change}
              </span>
              <span className="text-xs text-gray-400 italic">vs last month</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions or Recent Logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Module Overview</h3>
              <button className="text-sm font-medium text-blue-600 hover:underline">View all</button>
            </div>
            <div className="space-y-4">
              {[
                { name: "Student Enrollment", status: "Active", trend: "up" },
                { name: "Content Delivery", status: "Healthy", trend: "up" },
                { name: "Auth Service", status: "Active", trend: "stable" },
              ].map((module, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-gray-50 p-4 transition-colors hover:bg-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-gray-700">{module.name}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">{module.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Alerts / Security */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Shield className="h-24 w-24 text-blue-900" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Security Center</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-green-50 p-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-green-900">Firewall Active</p>
                  <p className="text-xs text-green-700">Last audit: 2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-3">
                <UserCheck className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-blue-900">Role Consistency</p>
                  <p className="text-xs text-blue-700">Audit score: 98%</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-yellow-50 p-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-yellow-900">Action Required</p>
                  <p className="text-xs text-yellow-700">2 pending authority approvals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
