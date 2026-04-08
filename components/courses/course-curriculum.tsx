import { useFieldArray, useFormContext } from "react-hook-form";
import { CourseFormData } from "./course-form-schema";
import { Plus, Trash2, Video, FileText, HelpCircle, Beaker, File as FileIcon, ChevronDown, ChevronUp, Image as ImageIcon, X, Link, Cpu, Clock, Target, PlusCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { labComponentApi } from "@/lib/api";
import { auth } from "@/lib/firebase";
import { uploadToFirebase } from "@/lib/upload";
import { uploadToVimeo } from "@/lib/vimeo-client";

interface UploadProgress {
    [key: string]: number;
}

export function CourseCurriculum() {
    const { control } = useFormContext<CourseFormData>();
    const { fields, append, remove } = useFieldArray({
        control,
        name: "contentStructure",
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Course Curriculum</h2>
                    <p className="text-sm text-gray-500">Organize your lessons into sections</p>
                </div>
                <button
                    type="button"
                    onClick={() => append({
                        sectionTitle: "New Section",
                        sectionDescription: "",
                        sectionOrder: fields.length + 1,
                        sectionDuration: 0,
                        sectionImage: "",
                        sectionVideo: "",
                        lessons: []
                    })}
                    className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                    <Plus size={18} /> Add Section
                </button>
            </div>

            <div className="space-y-6">
                {fields.map((field, index) => (
                    <CourseSection key={field.id} index={index} onRemove={() => remove(index)} />
                ))}
            </div>
        </div>
    );
}

function CourseSection({ index, onRemove }: { index: number; onRemove: () => void }) {
    const { control, register, setValue, watch, formState: { errors } } = useFormContext<CourseFormData>();
    const { fields, append, remove } = useFieldArray({
        control,
        name: `contentStructure.${index}.lessons`,
    });

    const [isExpanded, setIsExpanded] = useState(true);
    const [sectionUploadProgress, setSectionUploadProgress] = useState(0);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const url = await uploadToFirebase(file, `sections/${index}`);
            setValue(`contentStructure.${index}.sectionImage`, url);
        } catch (error) {
            console.error("Section image upload failed");
        }
    };

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const title = watch(`contentStructure.${index}.sectionTitle`) || "Section Video";
            const url = await uploadToVimeo(file, title, "Section Intro", (p) => setSectionUploadProgress(p));
            setValue(`contentStructure.${index}.sectionVideo`, url);
        } catch (error) {
            console.error("Section video upload failed");
        }
    };

    return (
        <div className="border border-gray-200 rounded-3xl overflow-hidden bg-white shadow-sm">
            <div className="p-5 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b">
                <div className="flex-1">
                    <input
                        {...register(`contentStructure.${index}.sectionTitle` as any, { required: "Title is required" })}
                        className="text-lg font-bold text-gray-800 outline-none focus:text-blue-600 bg-transparent w-full"
                        placeholder="Section Title"
                    />
                    {(errors.contentStructure as any)?.[index]?.sectionTitle && (
                        <p className="text-xs text-red-500 mt-1">{(errors.contentStructure as any)[index]?.sectionTitle?.message}</p>
                    )}

                    <textarea
                        {...register(`contentStructure.${index}.sectionDescription` as any)}
                        className="mt-2 w-full bg-white border border-gray-100 p-2 rounded-lg text-sm outline-none focus:border-blue-200"
                        rows={2}
                        placeholder="Section Description"
                    />
                    {(errors.contentStructure as any)?.[index]?.sectionDescription && (
                        <p className="text-xs text-red-500 mt-1">{(errors.contentStructure as any)[index]?.sectionDescription?.message}</p>
                    )}
                    <div className="flex flex-wrap gap-4 mt-2">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest self-center">Section {index + 1}</p>
                        <label className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-all">
                            <ImageIcon size={14} className="text-gray-400" />
                            <span className="text-[10px] font-bold text-gray-600">Image</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </label>
                        <label className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-all">
                            <Video size={14} className="text-gray-400" />
                            <span className="text-[10px] font-bold text-gray-600">Video</span>
                            <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                        </label>
                        {sectionUploadProgress > 0 && sectionUploadProgress < 100 && (
                            <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 transition-all" style={{ width: `${sectionUploadProgress}%` }} />
                                </div>
                                <span className="text-[10px] text-blue-500 font-bold">{Math.round(sectionUploadProgress)}%</span>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-all"
                    >
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    <button
                        type="button"
                        onClick={() => append({
                            lessonId: Math.random().toString(36).substr(2, 9),
                            title: "New Lesson",
                            lessonOrder: fields.length + 1,
                            lessonDescription: "",
                            contentType: "video",
                            durationSeconds: 0,
                            isPreview: false,
                            resourceUrls: [],
                            lessonImage: "",
                            lessonVideo: "",
                            textContent: "",
                            videoUrl: ""
                        })}
                        className="bg-white text-blue-600 border border-blue-100 px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-50 transition-all flex items-center gap-2"
                    >
                        <Plus size={16} /> Add Lesson
                    </button>
                    <button
                        type="button"
                        onClick={onRemove}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="p-5 space-y-4">
                    {fields.map((field, lessonIndex) => (
                        <CourseLesson
                            key={field.id}
                            sectionIndex={index}
                            lessonIndex={lessonIndex}
                            onRemove={() => remove(lessonIndex)}
                        />
                    ))}
                    {fields.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm italic">
                            No lessons in this section yet. Click "Add Lesson" to start.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function CourseLesson({ sectionIndex, lessonIndex, onRemove }: { sectionIndex: number; lessonIndex: number; onRemove: () => void }) {
    const { register, watch, setValue, control } = useFormContext<CourseFormData>();
    const contentType = watch(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.contentType`);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const title = watch(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.title`) || "Lesson Video";
            const url = await uploadToVimeo(file, title, "Lesson Content", (p) => setUploadProgress(p));
            setValue(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.videoUrl`, url);
            setValue(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.lessonVideo`, url);
        } catch (e) { console.error(e); }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const url = await uploadToFirebase(file, `lessons/img`);
            setValue(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.lessonImage`, url);
        } catch (e) { console.error(e); }
    };

    return (
        <div className="bg-gray-50/30 p-4 rounded-2xl border border-gray-100 group">
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-500 border border-gray-100">
                    {contentType === "video" && <Video size={20} />}
                    {contentType === "text" && <FileText size={20} />}
                    {contentType === "quiz" && <HelpCircle size={20} />}

                    {contentType === "file" && <FileIcon size={20} />}
                </div>
                <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                        <input
                            {...register(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.title` as any)}
                            className="font-bold text-gray-700 outline-none bg-transparent focus:text-blue-600 text-lg w-full"
                            placeholder="Lesson Title"
                        />
                        <select
                            {...register(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.contentType` as any)}
                            className="bg-white border border-gray-100 px-3 py-1 rounded-lg text-xs font-bold uppercase text-gray-500 outline-none"
                        >
                            <option value="video">Video</option>
                            <option value="text">Text</option>

                            <option value="quiz">Quiz</option>
                            <option value="file">File</option>
                        </select>
                    </div>

                    <textarea
                        {...register(`contentStructure.${sectionIndex}.lessons.${lessonIndex}.lessonDescription` as any)}
                        className="w-full bg-white border border-gray-100 p-2 rounded-lg text-sm outline-none focus:border-blue-200"
                        rows={2}
                        placeholder="Lesson Description"
                    />

                    <div className="flex flex-wrap gap-4">
                        {contentType === "video" && (
                            <div className="flex gap-4">
                                <label className="cursor-pointer bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-[10px] font-bold hover:bg-blue-100 transition-all flex items-center gap-1.5">
                                    <Video size={14} />
                                    Upload Video
                                    <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                                </label>
                                <label className="cursor-pointer bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg text-[10px] font-bold hover:bg-amber-100 transition-all flex items-center gap-1.5">
                                    <ImageIcon size={14} />
                                    Thumbnail
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                </label>
                                {uploadProgress > 0 && uploadProgress < 100 && (
                                    <span className="text-xs text-blue-500 flex items-center">{Math.round(uploadProgress)}%</span>
                                )}
                            </div>
                        )}

                    </div>
                </div>
                <button
                    type="button"
                    onClick={onRemove}
                    className="p-2 text-gray-300 hover:text-red-500 transition-all self-start"
                >
                    <X size={18} />
                </button>
            </div>
        </div>
    );
}


