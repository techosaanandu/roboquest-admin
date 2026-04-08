"use client";

import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { courseSchema, CourseFormData } from "./course-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { CourseBasicInfo } from "./course-basic-info";
import { CourseMedia } from "./course-media";
import { CourseCurriculum } from "./course-curriculum";
import { CourseVirtualLab } from "./course-virtual-lab";
import { Loader2, Save } from "lucide-react";
import { Course } from "@/types";

interface CourseFormProps {
    initialData?: Course;
    onSubmit: (data: Partial<Course>) => Promise<void>;
    loading: boolean;
}

export default function CourseForm({ initialData, onSubmit, loading }: CourseFormProps) {
    const [activeTab, setActiveTab] = useState<"basic" | "media" | "curriculum" | "lab">("basic");

    // Initialize form with default values or initialData
    const defaultValues: CourseFormData = {
        title: initialData?.title || "",
        description: initialData?.description || "",
        instructorName: initialData?.instructorName || "",
        instructorDescription: initialData?.instructorDescription || "",
        thumbnailUrl: initialData?.thumbnailUrl || "",
        trailerVideoUrl: initialData?.trailerVideoUrl || "",
        isPublished: initialData?.isPublished || false,
        type: (initialData?.type as string) === "free" ? "open_free" : (initialData?.type || "curriculum"),
        gradeLevel: initialData?.gradeLevel,
        pricing: {
            price: initialData?.pricing?.price || 0,
            currency: initialData?.pricing?.currency || "INR",
            discountPrice: initialData?.pricing?.discountPrice, // Can be undefined, matching schema
            isFree: initialData?.pricing?.isFree || false,
        },
        metadata: {
            level: initialData?.metadata?.level || "beginner",
            language: initialData?.metadata?.language || "English",
            category: initialData?.metadata?.category || "",
            tags: initialData?.metadata?.tags || [],
            requirements: initialData?.metadata?.requirements || [],
            outcomes: initialData?.metadata?.outcomes || [],
        },
        contentStructure: initialData?.contentStructure || [],
        labData: initialData?.labData || undefined,
    };

    const methods = useForm<CourseFormData>({
        resolver: zodResolver(courseSchema) as any,
        defaultValues: defaultValues as any,
    });

    const { reset } = methods;

    // Sync form values when initialData changes (after async fetch)
    useEffect(() => {
        if (initialData) {
            reset(defaultValues as any);
        }
    }, [initialData, reset]);

    useEffect(() => {
        if (Object.keys(methods.formState.errors).length > 0) {
            console.log("Form Validation Errors:", methods.formState.errors);
        }
    }, [methods.formState.errors]);

    const handleFormSubmit = async (data: CourseFormData) => {
        // Transform data back to Partial<Course> if strict typing is needed or just pass it
        await onSubmit(data as unknown as Partial<Course>);
    };

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(handleFormSubmit as any)} className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:w-64 w-full flex flex-col gap-4 h-fit lg:sticky lg:top-8 shrink-0">
                    <div className="bg-white p-2 lg:p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar">
                        {[
                            { id: "basic", label: "Basic Info" },
                            { id: "media", label: "Media" },
                            { id: "curriculum", label: "Curriculum" },
                            { id: "lab", label: "Virtual Lab" },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`whitespace-nowrap flex-1 lg:flex-none text-center lg:text-left px-4 py-3 rounded-xl font-bold text-xs lg:text-sm transition-all ${activeTab === tab.id
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                                    : "text-gray-500 hover:bg-gray-50 border border-transparent lg:border-none"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || methods.formState.isSubmitting}
                        className="mt-4 flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 shadow-lg shadow-emerald-100"
                    >
                        {loading || methods.formState.isSubmitting ? (
                            <Loader2 className="animate-spin" size={18} />
                        ) : (
                            <><Save size={18} /> Save Course</>
                        )}
                    </button>

                    {/* Validation Errors Summary (optional) */}
                    {Object.keys(methods.formState.errors).length > 0 && (
                        <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                            <p className="text-xs font-bold text-red-600 uppercase mb-2">Form Errors</p>
                            <ul className="list-disc pl-4 space-y-1">
                                {Object.keys(methods.formState.errors).map((key) => (
                                    <li key={key} className="text-xs text-red-500 capitalize">{key} is invalid</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                    {activeTab === "basic" && <CourseBasicInfo />}
                    {activeTab === "media" && <CourseMedia />}
                    {activeTab === "curriculum" && <CourseCurriculum />}
                    {activeTab === "lab" && <CourseVirtualLab />}
                </div>
            </form>
        </FormProvider>
    );
}
