"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import CourseForm from "@/components/courses/course-form";
import { courseApi } from "@/lib/api";
import { Course } from "@/types";
import { useAuth } from "@/contexts/auth-context";

export default function NewCoursePage() {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const handleSubmit = async (data: Partial<Course>) => {
    try {
      setLoading(true);
      const token = await user?.getIdToken();
      // Ensure required fields for creation match what backend expects
      // backend likely expects id to be generated or omitted
      await courseApi.create(data as Omit<Course, "id">, token);
      router.push("/courses");
    } catch (error) {
      console.error("Error creating course:", error);
      alert("Failed to create course. Please check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 py-8">
      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <Link
          href="/courses"
          className="rounded-xl p-2.5 text-gray-500 hover:bg-gray-50 transition-all hover:text-blue-600"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Create New Course</h1>
          <p className="text-sm text-gray-500 font-medium">Draft your next masterpiece</p>
        </div>
      </div>

      <CourseForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
