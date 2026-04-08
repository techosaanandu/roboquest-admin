"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import CourseForm from "@/components/courses/course-form";
import { courseApi } from "@/lib/api";
import { Course } from "@/types";
import { useAuth } from "@/contexts/auth-context";

export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user } = useAuth();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchCourse();
    }, [id, user]);

    const fetchCourse = async () => {
        try {
            const token = await user?.getIdToken();
            console.log("token", token);
            const data = await courseApi.getById(id, token);
            setCourse(data);
        } catch (error) {
            console.error("Error fetching course:", error);
            alert("Failed to load course details.");
            router.push("/courses");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (data: Partial<Course>) => {
        try {
            setSaving(true);
            const token = await user?.getIdToken();
            console.log("tokenn", token);
            await courseApi.update(id, data, token);
            router.push(`/courses/${id}`);
        } catch (error) {
            console.error("Error updating course:", error);
            alert("Failed to update course.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                <p className="text-gray-500 font-medium">Loading course data...</p>
            </div>
        );
    }

    if (!course) return null;

    return (
        <div className="max-w-7xl mx-auto space-y-8 px-4 py-8">
            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <Link
                    href={`/courses/${id}`}
                    className="rounded-xl p-2.5 text-gray-500 hover:bg-gray-50 transition-all hover:text-blue-600"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Edit Course</h1>
                    <p className="text-sm text-gray-500 font-medium tracking-wide uppercase">{course.title}</p>
                </div>
            </div>

            <CourseForm initialData={course} onSubmit={handleSubmit} loading={saving} />
        </div>
    );
}
