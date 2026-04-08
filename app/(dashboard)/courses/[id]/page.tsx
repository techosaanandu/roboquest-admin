"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Edit,
    Trash2,
    Loader2,
    PlayCircle,
    Clock,
    Users,
    Star,
    ChevronDown,
    ChevronUp,
    BookOpen,
    CheckCircle2,
    Calendar,
    Globe,
    Layers,
    MessageCircle,
    Layout,
    Video,
    Beaker,
    Cpu,
    Target,
    ArrowRight,
    Link as LinkIcon
} from "lucide-react";
import Link from "next/link";
import { courseApi } from "@/lib/api";
import { Course, CourseContent, CourseLesson } from "@/types";
import { useAuth } from "@/contexts/auth-context";

export default function CourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user } = useAuth();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [expandedSections, setExpandedSections] = useState<number[]>([]);
    const router = useRouter();

    useEffect(() => {
        fetchCourse();
    }, [id, user]);

    const fetchCourse = async () => {
        try {
            const token = await user?.getIdToken();
            const data = await courseApi.getById(id, token);
            setCourse(data);
            // Expand the first section by default
            if (data.contentStructure && data.contentStructure.length > 0) {
                setExpandedSections([0]);
            }
        } catch (error) {
            console.error("Error fetching course:", error);
            alert("Failed to load course details.");
            router.push("/courses");
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (index: number) => {
        setExpandedSections(prev =>
            prev.includes(index)
                ? prev.filter(i => i !== index)
                : [...prev, index]
        );
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this course? This action cannot be undone.")) return;
        try {
            const token = await user?.getIdToken();
            await courseApi.delete(id, token);
            router.push("/courses");
        } catch (error) {
            alert("Failed to delete course");
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                <p className="text-gray-500 font-bold animate-pulse">Loading course data...</p>
            </div>
        );
    }

    if (!course) return null;

    const totalLessons = course.contentStructure?.reduce((acc, s) => acc + (s.lessons?.length || 0), 0) || 0;
    const totalDuration = course.contentStructure?.reduce((acc, s) => acc + (s.sectionDuration || 0), 0) || 0;
    const hours = Math.floor(totalDuration / 3600);
    const minutes = Math.floor((totalDuration % 3600) / 60);

    return (
        <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
            {/* Header / Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <Link
                    href="/courses"
                    className="group flex items-center gap-2 text-gray-400 hover:text-gray-900 transition-colors font-bold text-sm"
                >
                    <div className="h-8 w-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center transition-transform group-hover:-translate-x-1 shadow-sm">
                        <ArrowLeft size={16} />
                    </div>
                    Back to All Courses
                </Link>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleDelete}
                        className="flex items-center gap-2 px-5 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl font-bold text-sm transition-all border border-red-100"
                    >
                        <Trash2 size={16} />
                        Delete
                    </button>
                    <Link
                        href={`/courses/${id}/edit`}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white hover:bg-gray-800 rounded-xl font-bold text-sm transition-all shadow-lg shadow-gray-200"
                    >
                        <Edit size={16} />
                        Edit Course
                    </Link>
                </div>
            </div>

            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-[32px] bg-white border border-gray-100 p-8 shadow-xl shadow-gray-200/50">
                <div className="absolute top-0 right-0 h-64 w-64 bg-linear-to-bl from-blue-50 to-transparent -mr-16 -mt-16 rounded-full opacity-50" />

                <div className="relative z-10 flex flex-col lg:flex-row gap-10">
                    {/* Thumbnail */}
                    <div className="w-full lg:w-1/3 shrink-0">
                        <div className="aspect-video rounded-[24px] overflow-hidden border border-gray-100 shadow-md relative group">
                            {course.thumbnailUrl ? (
                                <img
                                    src={course.thumbnailUrl}
                                    alt={course.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                                    <Layout size={64} className="text-gray-200" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <PlayCircle className="text-white h-16 w-16 drop-shadow-lg" />
                            </div>
                        </div>
                    </div>

                    {/* Basic Info */}
                    <div className="flex-1 space-y-6 flex flex-col justify-center">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-blue-100">
                                    {course.metadata?.category || "Technology"}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${course.metadata?.level === 'beginner' ? 'bg-green-50 text-green-600 border-green-100' :
                                    course.metadata?.level === 'intermediate' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                        'bg-purple-50 text-purple-600 border-purple-100'
                                    }`}>
                                    {course.metadata?.level || "All Levels"}
                                </span>
                                {course.isPublished && (
                                    <span className="px-3 py-1 bg-teal-50 text-teal-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-teal-100">
                                        Published
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">
                                {course.title}
                            </h1>
                            <p className="text-gray-500 font-medium text-lg max-w-2xl">
                                {course.description}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="h-10 w-10 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                    {course.instructorName?.[0] || 'T'}
                                </div>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Instructor</p>
                                    <p className="text-sm font-bold text-gray-900">{course.instructorName || "Technical Team"}</p>
                                </div>
                            </div>
                            <div className="h-10 w-px bg-gray-100 hidden sm:block" />
                            <div className="flex items-center gap-2">
                                <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 shadow-xs border border-amber-100">
                                    <Star size={20} className="fill-current" />
                                </div>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Rating</p>
                                    <p className="text-sm font-bold text-gray-900">{course.averageRating?.toFixed(1) || "4.8"} ({course.totalRatingsCount || 0} reviews)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Price", value: `₹${course.pricing?.discountPrice || course.pricing?.price || 0}`, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
                    { label: "Duration", value: `${hours}h ${minutes}m`, icon: Clock, color: "text-purple-600", bg: "bg-purple-50" },
                    { label: "Lessons", value: `${totalLessons} lectures`, icon: Layers, color: "text-amber-600", bg: "bg-amber-50" },
                    { label: "Enrollments", value: `${course.totalEnrollments || 0} students`, icon: Users, color: "text-teal-600", bg: "bg-teal-50" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-shadow">
                        <div className={`h-12 w-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shadow-xs transition-transform group-hover:scale-110`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-lg font-black text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details & Content */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Outcomes Section */}
                    {course.metadata?.outcomes && course.metadata.outcomes.length > 0 && (
                        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                <CheckCircle2 className="text-green-500" size={24} />
                                What you'll learn
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {course.metadata.outcomes.map((outcome, i) => (
                                    <div key={i} className="flex gap-3">
                                        <div className="mt-1">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                        </div>
                                        <p className="text-gray-600 font-medium text-sm leading-relaxed">{outcome}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Content Structure Section */}
                    <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                            <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                                <BookOpen className="text-blue-600" size={24} />
                                Course Content
                            </h3>
                            <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
                                {course.contentStructure?.length || 0} Sections • {totalLessons} Lessons
                            </div>
                        </div>

                        <div className="divide-y divide-gray-50">
                            {course.contentStructure?.map((section, sIndex) => {
                                const isExpanded = expandedSections.includes(sIndex);
                                return (
                                    <div key={sIndex} className="group/section">
                                        <button
                                            onClick={() => toggleSection(sIndex)}
                                            className="w-full p-6 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`h-10 w-10 rounded-xl ${isExpanded ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'} flex items-center justify-center font-black text-sm transition-colors`}>
                                                    {sIndex + 1}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{section.sectionTitle}</h4>
                                                    <p className="text-xs text-gray-500 font-medium">
                                                        {section.lessons?.length || 0} lessons • {Math.floor(section.sectionDuration / 60)} mins
                                                    </p>
                                                </div>
                                            </div>
                                            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>

                                        {isExpanded && (
                                            <div className="px-6 pb-6 space-y-2 animate-in slide-in-from-top-2 duration-200">
                                                {section.lessons?.map((lesson, lIndex) => (
                                                    <div key={lIndex} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-gray-100/50 group/lesson hover:bg-white hover:shadow-sm hover:border-blue-100 transition-all">
                                                        <div className="flex items-center gap-4">
                                                            <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-blue-500 shadow-xs">
                                                                {lesson.contentType === 'video' ? <Video size={14} /> :
                                                                    lesson.contentType === 'quiz' ? <MessageCircle size={14} /> :
                                                                        <BookOpen size={14} />}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold text-gray-800">{lesson.title}</p>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{lesson.contentType}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            {lesson.isPreview && (
                                                                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">Preview</span>
                                                            )}
                                                            <span className="text-xs font-bold text-gray-400">
                                                                {Math.floor(lesson.durationSeconds / 60)}:{String(lesson.durationSeconds % 60).padStart(2, '0')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {course.labData && (
                        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden mt-8">
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                                <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                                    <Beaker className="text-blue-600" size={24} />
                                    Final Virtual Lab
                                </h3>
                                <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
                                    {Math.floor(course.labData.allocatedTimeSeconds / 60)} Mins
                                </div>
                            </div>
                            <div className="p-8 space-y-6 bg-gray-50/30">
                                <p className="text-sm text-gray-600 font-medium">Students complete this lab assessment to finish the course.</p>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                                        <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                            <Cpu size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Components</p>
                                            <p className="font-bold text-gray-900">{course.labData.requiredComponents?.length || 0} Required</p>
                                        </div>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                                        <div className="h-10 w-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                                            <Target size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pass Mark</p>
                                            <p className="font-bold text-gray-900">{course.labData.successThreshold}%</p>
                                        </div>
                                    </div>
                                </div>

                                {course.labData.requiredComponents && course.labData.requiredComponents.length > 0 && (
                                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Cpu className="text-gray-400" size={16} />
                                            <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Required Components List</p>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {course.labData.requiredComponents.map((comp, idx) => (
                                                <div key={idx} className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
                                                    {comp.sourceUrl ? (
                                                        <img src={comp.sourceUrl} alt={comp.name} className="h-6 w-6 object-contain" />
                                                    ) : (
                                                        <Cpu size={14} className="text-gray-400" />
                                                    )}
                                                    <span className="text-sm font-bold text-gray-700">{comp.name || comp.id}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {course.labData.correctConnections && course.labData.correctConnections.length > 0 && (
                                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                        <div className="flex items-center gap-2 mb-3">
                                            <LinkIcon className="text-gray-400" size={16} />
                                            <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Expected Connections</p>
                                        </div>
                                        <div className="space-y-2">
                                            {course.labData.correctConnections.map((conn, idx) => (
                                                <div key={idx} className="text-xs bg-gray-50 border border-gray-100 px-3 py-2 rounded-xl font-mono text-gray-600 flex items-center justify-between">
                                                    <span className="truncate">{conn.fromComponentId} ({conn.pinFrom})</span>
                                                    <ArrowRight size={14} className="text-gray-400 shrink-0 mx-2" />
                                                    <span className="truncate">{conn.toComponentId} ({conn.pinTo})</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Instructor & Metadata */}
                <div className="space-y-8">
                    {/* Requirements Card */}
                    {course.metadata?.requirements && course.metadata.requirements.length > 0 && (
                        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                            <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-3">
                                <BookOpen className="text-amber-500" size={20} />
                                Requirements
                            </h3>
                            <ul className="space-y-4">
                                {course.metadata.requirements.map((req, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                                        <p className="text-sm text-gray-600 font-medium leading-relaxed">{req}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Metadata Card */}
                    <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-3">
                            < Globe className="text-blue-500" size={20} />
                            Course Meta
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Language</p>
                                <p className="text-sm font-bold text-gray-900">{course.metadata?.language || "English"}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Created At</p>
                                <p className="text-sm font-bold text-gray-900">{course.createdAt ? new Date(course.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "Recently"}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Tags</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {course.metadata?.tags?.map((tag, i) => (
                                        <span key={i} className="px-3 py-1 bg-gray-50 text-gray-500 rounded-lg text-xs font-bold border border-gray-100">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Instructor Card */}
                    <div className="bg-linear-to-br from-gray-900 to-blue-900 p-8 rounded-[32px] border border-white/10 shadow-xl text-white">
                        <h3 className="text-lg font-black mb-6">Instructor Info</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 backdrop-blur-sm shadow-inner">
                                    <span className="text-2xl font-black uppercase">{course.instructorName?.[0] || 'T'}</span>
                                </div>
                                <div>
                                    <p className="text-lg font-black leading-tight">{course.instructorName || "Technical Team"}</p>
                                    <p className="text-xs text-blue-300 font-bold uppercase tracking-wider">Expert Instructor</p>
                                </div>
                            </div>
                            <p className="text-sm text-gray-300 font-medium leading-relaxed italic">
                                "{course.instructorDescription || "Dedicated to providing high-quality technical education and hands-on learning experiences for all students."}"
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
