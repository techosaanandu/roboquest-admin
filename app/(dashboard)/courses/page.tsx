"use client";

import { useState, useEffect, useMemo } from "react";
import { Course } from "@/types";
import { Plus, Search, Edit, Trash2, Loader2, BookOpen, Clock, Users } from "lucide-react";
import Link from "next/link";
import { courseApi } from "@/lib/api";
import { CourseCard } from "@/components/courses/course-card";
import { useAuth } from "@/contexts/auth-context";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  useEffect(() => {
    if (token) fetchCourses();
  }, [token]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await courseApi.getAll(undefined, token!);
      setCourses(data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return courses;

    return courses.filter((course) => {
      const title = course.title?.toLowerCase() || "";
      const category = course.metadata?.category?.toLowerCase() || "";
      const tags = course.metadata?.tags || [];
      const instructor = course.instructorName?.toLowerCase() || "";

      return (
        title.includes(term) ||
        category.includes(term) ||
        instructor.includes(term) ||
        tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [courses, searchTerm]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await courseApi.delete(id, token!);
      setCourses(courses.filter((c) => c.id !== id));
    } catch (error) {
      alert("Failed to delete course");
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header section with glassmorphism feel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-linear-to-r from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl shadow-blue-100 text-white">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Course Management</h1>
          <p className="text-blue-100 font-medium">Create, edit, and organize your learning curriculum</p>
        </div>
        <Link
          href="/courses/new"
          className="group flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-2xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
        >
          <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
          Create New Course
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search by title, tag, or category..."
          className="w-full bg-white border border-gray-100 py-4 pl-12 pr-4 rounded-2xl shadow-sm outline-none ring-offset-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-700 font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div
          className="absolute right-3 top-2.5 bg-gray-900 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all cursor-default"
        >
          {filteredCourses.length} Found
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
          <p className="text-gray-500 font-medium animate-pulse">Loading your courses...</p>
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-3xl border border-dashed border-gray-200 py-24 flex flex-col items-center justify-center text-center px-6">
          <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6">
            <BookOpen className="h-10 w-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">No courses found</h2>
          <p className="mt-2 text-gray-500 max-w-md">
            {searchTerm ? `We couldn't find any courses matching "${searchTerm}"` : "You haven't created any courses yet. Start by creating your first curriculum!"}
          </p>
          <Link
            href="/courses/new"
            className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all"
          >
            Create Your First Course
          </Link>
        </div>
      )}
    </div>
  );
}
