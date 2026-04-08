import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { labComponentSchema, LabComponentFormData } from "./lab-component-schema";
import { Save, X, Cpu, Fingerprint, Type, Sparkles, Image as ImageIcon, Loader2 } from "lucide-react";
import { LabComponent } from "@/types";
import { useState, useEffect } from "react";
import { uploadToFirebase } from "@/lib/upload";
import { toast } from "sonner";

interface LabComponentFormProps {
    initialData?: LabComponent;
    onSubmit: (data: LabComponentFormData) => Promise<void>;
    loading: boolean;
    onCancel: () => void;
}

export function LabComponentForm({ initialData, onSubmit, loading, onCancel }: LabComponentFormProps) {
    const [uploading, setUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string>(initialData?.sourceUrl || "");

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploading(true);
            const localUrl = URL.createObjectURL(file);
            setPreviewUrl(localUrl);

            const url = await uploadToFirebase(file, "lab-components");
            setValue("sourceUrl", url);
            setPreviewUrl(url);
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload SVG file");
        } finally {
            setUploading(false);
        }
    };

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<LabComponentFormData>({
        resolver: zodResolver(labComponentSchema),
        defaultValues: initialData || {
            id: "", // Will be auto-generated if empty
            name: "",
            sourceUrl: "",
            targetWidth: 60.0,
            targetHeight: 60.0,
            svgViewBoxWidth: 100,
            svgViewBoxHeight: 100,
            defaultScale: 1.0,
        }
    });

    const currentId = watch("id");

    // Auto-generate ID if empty on mount (for new components)
    useEffect(() => {
        if (!initialData && !currentId) {
            const randomId = `comp_${Math.random().toString(36).substring(2, 9)}`;
            setValue("id", randomId);
        }
    }, [initialData, currentId, setValue]);

    const generateNewId = () => {
        const randomId = `comp_${Math.random().toString(36).substring(2, 9)}`;
        setValue("id", randomId);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                        <Cpu className="text-blue-600" size={28} />
                        {initialData ? "Edit Component" : "Create Component"}
                    </h2>
                    <p className="text-sm text-gray-500 font-medium">Define component attributes</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between ml-1">
                            <span className="flex items-center gap-1.5"><Fingerprint size={14} /> Component ID</span>
                            {!initialData && (
                                <button
                                    type="button"
                                    onClick={generateNewId}
                                    className="text-[10px] text-blue-500 hover:text-blue-700 flex items-center gap-1 font-bold"
                                >
                                    <Sparkles size={10} /> Regenerate
                                </button>
                            )}
                        </label>
                        <div className="relative">
                            <input
                                {...register("id")}
                                className={`w-full bg-gray-50 border ${errors.id ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all font-mono text-sm`}
                                placeholder="e.g. arduino_uno"
                                readOnly={!!initialData}
                            />
                            {initialData && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 uppercase">Read Only</div>}
                        </div>
                        {errors.id && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.id.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                            <Type size={14} /> Component Name
                        </label>
                        <input
                            {...register("name")}
                            className={`w-full bg-gray-50 border ${errors.name ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all font-semibold`}
                            placeholder="e.g. Arduino Uno"
                        />
                        {errors.name && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.name.message}</p>}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        <ImageIcon size={14} /> Component SVG
                    </label>
                    <div className="relative group">
                        <div className={`w-full aspect-video rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden bg-gray-50 ${errors.sourceUrl ? "border-red-200 bg-red-50/30" : "border-gray-200 hover:border-blue-400"}`}>
                            {previewUrl ? (
                                <div className="relative w-full h-full group">
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-4" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <label className="cursor-pointer bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform">
                                            Change SVG
                                            <input type="file" accept=".svg" className="hidden" onChange={handleFileUpload} />
                                        </label>
                                    </div>
                                </div>
                            ) : (
                                <label className="w-full h-full cursor-pointer flex flex-col items-center justify-center p-6 text-center">
                                    {uploading ? (
                                        <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
                                    ) : (
                                        <ImageIcon className="text-gray-300 mb-2" size={32} />
                                    )}
                                    <span className="text-sm font-bold text-gray-500">Click to upload SVG</span>
                                    <span className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-widest">SVG Files Only</span>
                                    <input type="file" accept=".svg" className="hidden" onChange={handleFileUpload} />
                                </label>
                            )}
                        </div>
                        {uploading && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center rounded-2xl">
                                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-lg border border-gray-100">
                                    <Loader2 className="animate-spin text-blue-500" size={16} />
                                    <span className="text-xs font-bold text-gray-700">Uploading...</span>
                                </div>
                            </div>
                        )}
                        <input type="hidden" {...register("sourceUrl")} />
                    </div>
                    {errors.sourceUrl && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.sourceUrl.message}</p>}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        Width
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        {...register("targetWidth", { valueAsNumber: true })}
                        className={`w-full bg-gray-50 border ${errors.targetWidth ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all`}
                    />
                    {errors.targetWidth && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.targetWidth.message}</p>}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        Height
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        {...register("targetHeight", { valueAsNumber: true })}
                        className={`w-full bg-gray-50 border ${errors.targetHeight ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all`}
                    />
                    {errors.targetHeight && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.targetHeight.message}</p>}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        ViewBox Width
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        {...register("svgViewBoxWidth", { valueAsNumber: true })}
                        className={`w-full bg-gray-50 border ${errors.svgViewBoxWidth ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all`}
                    />
                    {errors.svgViewBoxWidth && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.svgViewBoxWidth.message}</p>}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        ViewBox Height
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        {...register("svgViewBoxHeight", { valueAsNumber: true })}
                        className={`w-full bg-gray-50 border ${errors.svgViewBoxHeight ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all`}
                    />
                    {errors.svgViewBoxHeight && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.svgViewBoxHeight.message}</p>}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        Default Scale
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        {...register("defaultScale", { valueAsNumber: true })}
                        className={`w-full bg-gray-50 border ${errors.defaultScale ? "border-red-200 focus:border-red-500" : "border-gray-100 focus:border-blue-500"} px-4 py-3 rounded-2xl outline-none transition-all`}
                    />
                    {errors.defaultScale && <p className="text-xs text-red-500 font-bold mt-1 ml-1">{errors.defaultScale.message}</p>}
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading || uploading}
                    className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    Save Component
                </button>
            </div>
        </form>
    );
}
