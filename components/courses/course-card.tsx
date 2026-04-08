import { Course, CourseType } from "@/types";
import { Star, MoreVertical, Edit, Trash2, Layout, Tag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CourseCardProps {
    course: Course;
    onDelete: (id: string) => void;
}

export function CourseCard({ course, onDelete }: CourseCardProps) {
    const router = useRouter();
    // Calculate total lectures and hours
    const totalLectures = course.contentStructure?.reduce((acc, section) => acc + (section.lessons?.length || 0), 0) || 0;
    const totalSeconds = course.contentStructure?.reduce((acc, section) => acc + (section.sectionDuration || 0), 0) || 0;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const totalHoursLabel = hours > 0 ? `${hours}.${Math.floor(minutes / 6)} total hours` : `${minutes} mins`;

    // Extract values from database state with fallbacks for older records
    const isFree = course.pricing?.isFree;
    const gradeLevel = course.gradeLevel;

    // Determine the type label from database state
    // If 'type' exists, use it. Otherwise infer: has gradeLevel -> curriculum, isFree -> free, else premium
    const rawType = course.type?.toLowerCase();
    const normalizedRawType = rawType === 'free' ? 'open_free' : rawType;
    const courseType = (normalizedRawType as CourseType) || (isFree ? (gradeLevel ? 'curriculum' : 'open_free') : 'premium');

    const levelMap: Record<string, string> = {
        all: "All Levels",
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
    };

    const typeConfig: Record<string, { label: string, color: string, icon: any }> = {
        curriculum: { label: 'Curriculum', color: 'bg-blue-50 text-blue-700 border-blue-100', icon: Layout },
        premium: { label: 'Premium', color: 'bg-amber-50 text-amber-700 border-amber-100', icon: Star },
        open_free: { label: 'Open Free', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: Tag },
    };

    const config = typeConfig[courseType] || { label: courseType, color: 'bg-gray-50 text-gray-700 border-gray-100', icon: Layout };

    return (
        <div
            onClick={() => router.push(`/courses/${course.id}`)}
            className="group relative bg-white flex flex-col h-full transition-all duration-300 border border-gray-200/60 rounded-[24px] p-2 hover:shadow-xl hover:shadow-gray-100 cursor-pointer"
        >
            {/* Admin Actions Overlay - Subtle and only on hover */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2"
            >
                <Link
                    href={`/courses/${course.id}/edit`}
                    className="p-2 bg-white shadow-md rounded-full border border-gray-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-all scale-90 hover:scale-100"
                    title="Edit Course"
                >
                    <Edit size={14} />
                </Link>
                <button
                    onClick={() => onDelete(course.id)}
                    className="p-2 bg-white shadow-md rounded-full border border-gray-100 text-red-600 hover:bg-red-600 hover:text-white transition-all scale-90 hover:scale-100"
                    title="Delete Course"
                >
                    <Trash2 size={14} />
                </button>
            </div>

            {/* Thumbnail with Outer Margin (via parent padding) */}
            <div className="aspect-video relative overflow-hidden rounded-[18px] border border-gray-100">
                {course.thumbnailUrl ? (
                    <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-300">
                        <Layout size={40} strokeWidth={1} />
                    </div>
                )}
            </div>

            {/* Content Section with more breathing room */}
            <div className="flex flex-col flex-1 p-3 pt-4">
                <h3 className="text-[18px] font-bold text-gray-900 leading-[1.3] line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                    {course.title}
                </h3>

                <p className="text-[14px] text-gray-600 line-clamp-2 mb-2 leading-relaxed font-medium">
                    {course.description}
                </p>

                <p className="text-[12px] text-gray-400 mb-4 font-medium uppercase tracking-tight">
                    {course.instructorName || "Technical Support Team"}
                </p>

                {/* Type Badge and Info Row */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                    <div className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm border ${config.color}`}>
                        <config.icon size={10} className={courseType === 'premium' ? 'fill-current' : ''} />
                        {config.label}
                    </div>
                    {courseType === 'curriculum' && gradeLevel && (
                        <div className="bg-gray-50 border border-gray-100 text-gray-600 rounded-lg px-2.5 py-1 text-[11px] font-bold">
                            Class {gradeLevel}
                        </div>
                    )}
                </div>

                {/* Simplified Badge Row */}
                <div className="flex items-center gap-2 mb-6">
                    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded px-2 py-1 text-[11px] font-bold text-gray-800 shadow-xs">
                        <Star size={10} className="fill-amber-500 text-amber-500" />
                        <span>{course.averageRating?.toFixed(1) || "4.7"}</span>
                    </div>
                    <div className="bg-white border border-gray-200 rounded px-2 py-1 text-[11px] font-bold text-gray-600 shadow-xs">
                        {levelMap[course.metadata?.level] || "All Levels"}
                    </div>
                </div>

                {/* Price Alignment */}
                <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="text-[20px] font-black text-gray-900">
                        {isFree ? (
                            <span >Free</span>
                        ) : (
                            `₹${course.pricing?.discountPrice || course.pricing?.price}`
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
