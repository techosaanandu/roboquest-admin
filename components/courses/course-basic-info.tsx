import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { CourseFormData } from "./course-form-schema";
import { Coins, Globe, Tag, User, Layers, GraduationCap } from "lucide-react";

export function CourseBasicInfo() {
    const { register, watch, setValue, formState: { errors } } = useFormContext<CourseFormData>();
    const courseType = watch("type");
    const isFree = watch("pricing.isFree");

    useEffect(() => {
        if (courseType === 'curriculum') {
            setValue("pricing.price", 0);
            setValue("pricing.discountPrice", undefined);
            setValue("pricing.isFree", true);
        } else if (courseType === 'open_free') {
            setValue("pricing.price", 0);
            setValue("pricing.discountPrice", undefined);
            setValue("pricing.isFree", true);
            setValue("gradeLevel", undefined);
        } else if (courseType === 'premium') {
            setValue("pricing.isFree", false);
            setValue("gradeLevel", undefined);
        }
    }, [courseType, setValue]);

    return (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
                <p className="text-sm text-gray-500">The fundamental details of your course</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className="col-span-2">
                    <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <Layers className="h-4 w-4 text-gray-400" />
                        Course Type
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { id: 'curriculum', label: 'Curriculum', desc: 'Mandatory / Class-Based' },
                            { id: 'premium', label: 'Premium', desc: 'Paid Course' },
                            { id: 'open_free', label: 'Open Free', desc: 'Public / Extra' }
                        ].map((option) => (
                            <label
                                key={option.id}
                                className={`relative flex cursor-pointer rounded-xl border p-4 transition-all focus:outline-none ${courseType === option.id
                                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100'
                                    : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    value={option.id}
                                    {...register("type")}
                                    className="sr-only"
                                />
                                <div className="flex flex-col">
                                    <span className={`text-sm font-bold ${courseType === option.id ? 'text-blue-900' : 'text-gray-900'}`}>
                                        {option.label}
                                    </span>
                                    <span className="text-xs text-gray-500">{option.desc}</span>
                                </div>
                                {courseType === option.id && (
                                    <div className="absolute right-3 top-3">
                                        <div className="h-2 w-2 rounded-full bg-blue-600" />
                                    </div>
                                )}
                            </label>
                        ))}
                    </div>
                </div>

                {courseType === 'curriculum' && (
                    <div className="col-span-2 md:col-span-1">
                        <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <GraduationCap className="h-4 w-4 text-gray-400" />
                            Grade Level
                        </label>
                        <select
                            {...register("gradeLevel")}
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                        >
                            <option value="">Select Grade</option>
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>Class {i + 1}</option>
                            ))}
                        </select>
                        {errors.gradeLevel && (
                            <p className="mt-1 text-xs text-red-500">{errors.gradeLevel.message}</p>
                        )}
                    </div>
                )}

                <div className="col-span-2">
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Course Title
                    </label>
                    <input
                        {...register("title")}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="e.g. Advanced Space Science for Kids"
                    />
                    {errors.title && (
                        <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
                    )}
                </div>

                <div className="col-span-2">
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Description
                    </label>
                    <textarea
                        {...register("description")}
                        rows={4}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Detailed overview of what students will learn..."
                    />
                    {errors.description && (
                        <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <User className="h-4 w-4 text-gray-400" />
                        Instructor Name
                    </label>
                    <input
                        {...register("instructorName")}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Dr. Science"
                    />
                    {errors.instructorName && (
                        <p className="mt-1 text-xs text-red-500">{errors.instructorName.message}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <Tag className="h-4 w-4 text-gray-400" />
                        Category
                    </label>
                    <select
                        {...register("metadata.category")}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                        <option value="">Select Category</option>
                        <option value="science">Science</option>
                        <option value="math">Mathematics</option>
                        <option value="coding">Coding</option>
                        <option value="art">Art & Creativity</option>
                        <option value="language">Languages</option>
                    </select>
                    {errors.metadata?.category && (
                        <p className="mt-1 text-xs text-red-500">{errors.metadata.category.message}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">Level</label>
                    <select
                        {...register("metadata.level")}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="all">All Levels</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <Globe className="h-4 w-4 text-gray-400" />
                        Language
                    </label>
                    <input
                        {...register("metadata.language")}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="English"
                    />
                </div>

                {courseType === 'premium' && (
                    <div className="col-span-2 grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Coins className="h-4 w-4 text-gray-400" />
                                Price
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                {...register("pricing.price")}
                                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                placeholder="0.00"
                            />
                            {errors.pricing?.price && (
                                <p className="mt-1 text-xs text-red-500">{errors.pricing.price.message}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                Discount Price
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                {...register("pricing.discountPrice")}
                                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

