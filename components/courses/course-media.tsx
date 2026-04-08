import { useFormContext } from "react-hook-form";
import { CourseFormData } from "./course-form-schema";
import { Image as ImageIcon, Upload, Video, X } from "lucide-react";
import { useState } from "react";
import { uploadToFirebase } from "@/lib/upload";
import { uploadToVimeo } from "@/lib/vimeo-client";

interface UploadProgress {
    [key: string]: number;
}

export function CourseMedia() {
    const { register, watch, setValue, formState: { errors } } = useFormContext<CourseFormData>();
    const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
    const [trailerFile, setTrailerFile] = useState<File | null>(null);
    const [uploadProgress, setUploadProgress] = useState<UploadProgress>({});

    const thumbnailUrl = watch("thumbnailUrl");
    const trailerVideoUrl = watch("trailerVideoUrl");
    const title = watch("title");

    const handleThumbnailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setThumbnailFile(file);
        try {
            const url = await uploadToFirebase(file, "thumbnails");
            setValue("thumbnailUrl", url, { shouldValidate: true });
        } catch (error) {
            console.error("Thumbnail upload failed", error);
        }
    };

    const handleTrailerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setTrailerFile(file);
        try {
            // Assuming uploadToVimeo returns a URL or ID we can use
            // Using a progress callback if supported
            const url = await uploadToVimeo(file, title || "Course Trailer", "Trailer", (progress: number) => {
                setUploadProgress(prev => ({ ...prev, trailer: progress }));
            });
            setValue("trailerVideoUrl", url, { shouldValidate: true });
        } catch (error) {
            console.error("Trailer upload failed", error);
        }
    };

    return (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold text-gray-900">Media & Promotional</h2>
                <p className="text-sm text-gray-500">Visuals to attract students</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Thumbnail Image</label>
                    <div className="flex items-center gap-4">
                        {thumbnailUrl || thumbnailFile ? (
                            <img
                                src={thumbnailFile ? URL.createObjectURL(thumbnailFile) : thumbnailUrl}
                                alt="Thumbnail"
                                className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 border border-gray-200">
                                <ImageIcon size={24} />
                            </div>
                        )}
                        <label className="flex-1">
                            <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-dashed border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer">
                                <Upload size={18} className="text-gray-400" />
                                <span className="text-sm font-medium text-gray-600">
                                    {thumbnailFile ? "Change Image" : "Choose Image"}
                                </span>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleThumbnailChange}
                            />
                        </label>
                    </div>
                    {errors.thumbnailUrl && <p className="text-xs text-red-500">{errors.thumbnailUrl.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Trailer Video</label>
                    <div className="space-y-2">
                        <label className="block">
                            <div className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-dashed transition-all cursor-pointer ${trailerFile ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'}`}>
                                <Video size={18} className={trailerFile ? 'text-emerald-500' : 'text-gray-400'} />
                                <span className={`text-sm font-medium ${trailerFile ? 'text-emerald-700' : 'text-gray-600'}`}>
                                    {trailerFile ? trailerFile.name : 'Upload Trailer'}
                                </span>
                            </div>
                            <input
                                type="file"
                                accept="video/*"
                                className="hidden"
                                onChange={handleTrailerChange}
                            />
                        </label>
                    </div>
                    {uploadProgress.trailer !== undefined && uploadProgress.trailer < 100 && (
                        <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${uploadProgress.trailer}%` }}></div>
                        </div>
                    )}
                    {trailerVideoUrl && (
                        <p className="text-xs text-green-600 truncate">Trailer uploaded successfully</p>
                    )}
                </div>
            </div>
        </div>
    );
}
