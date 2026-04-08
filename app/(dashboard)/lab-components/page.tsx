"use client";

import { useState, useEffect } from "react";
import { labComponentApi } from "@/lib/api";
import { LabComponent } from "@/types";
import { LabComponentForm } from "@/components/lab-components/lab-component-form";
import { LabComponentFormData } from "@/components/lab-components/lab-component-schema";
import { Plus, Search, Cpu, Trash2, Edit2, ExternalLink, Box, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/auth-context";

export default function LabComponentsPage() {
    const { token } = useAuth();
    const [components, setComponents] = useState<LabComponent[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingComponent, setEditingComponent] = useState<LabComponent | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchComponents = async () => {
        try {
            setLoading(true);
            const data = await labComponentApi.getAll(token!);
            setComponents(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load components");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchComponents();
    }, [token]);

    const handleSubmit = async (data: LabComponentFormData) => {
        try {
            setIsSubmitting(true);
            if (editingComponent) {
                await labComponentApi.update(editingComponent.id, data, token!);
                toast.success("Component updated successfully");
            } else {
                await labComponentApi.create(data, token!);
                toast.success("Component created successfully");
            }
            setIsFormOpen(false);
            setEditingComponent(undefined);
            fetchComponents();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save component");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this component?")) return;
        try {
            await labComponentApi.delete(id, token!);
            toast.success("Component deleted successfully");
            fetchComponents();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete component");
        }
    };

    const filteredComponents = components.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Lab Components</h1>
                    <p className="text-gray-500 font-medium">Manage hardware components used in virtual labs</p>
                </div>
                <button
                    onClick={() => {
                        setEditingComponent(undefined);
                        setIsFormOpen(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                    <Plus size={20} /> Add Component
                </button>
            </div>

            {isFormOpen ? (
                <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                    <LabComponentForm
                        initialData={editingComponent}
                        onSubmit={handleSubmit}
                        loading={isSubmitting}
                        onCancel={() => {
                            setIsFormOpen(false);
                            setEditingComponent(undefined);
                        }}
                    />
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white border border-gray-100 pl-12 pr-4 py-4 rounded-2xl outline-none focus:border-blue-500 transition-all shadow-sm font-medium"
                        />
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Loading components...</p>
                        </div>
                    ) : filteredComponents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredComponents.map((component) => (
                                <div key={component.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                        <button
                                            onClick={() => {
                                                setEditingComponent(component);
                                                setIsFormOpen(true);
                                            }}
                                            className="p-2 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(component.id)}
                                            className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>

                                    <div className="flex items-start gap-4 mb-6">
                                        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner group-hover:scale-110 transition-transform overflow-hidden">
                                            {component.sourceUrl ? (
                                                <img src={component.sourceUrl} alt={component.name} className="w-10 h-10 object-contain" />
                                            ) : (
                                                <Cpu size={28} />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight">{component.name}</h3>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter truncate">{component.id}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400">
                                            <span>Dimensions</span>
                                            <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{component.targetWidth} x {component.targetHeight}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400">
                                            <span>ViewBox Size</span>
                                            <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{component.svgViewBoxWidth} x {component.svgViewBoxHeight}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <Box className="mx-auto text-gray-200 mb-4" size={64} />
                            <h2 className="text-xl font-bold text-gray-400">No components found</h2>
                            <p className="text-gray-400 mb-8 font-medium">Try a different search or create a new component to get started</p>
                            <button
                                onClick={() => setIsFormOpen(true)}
                                className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-6 py-3 rounded-2xl font-bold hover:bg-blue-200 transition-all"
                            >
                                <Plus size={20} /> Create Your First Component
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
