import { useFormContext, useFieldArray } from "react-hook-form";
import { CourseFormData } from "./course-form-schema";
import { Beaker, Cpu, Clock, Target, Link, PlusCircle, X, Image as ImageIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { labComponentApi } from "@/lib/api";
import { auth } from "@/lib/firebase";

export function CourseVirtualLab() {
    const { register, control, watch, setValue } = useFormContext<CourseFormData>();
    const virtualLab = watch("labData");
    const [availableComponents, setAvailableComponents] = useState<any[]>([]);

    useEffect(() => {
        const fetchComponents = async () => {
            try {
                const token = await auth.currentUser?.getIdToken();
                const components = await labComponentApi.getAll(token);
                setAvailableComponents(components || []);
            } catch (error) {
                console.error("Failed to fetch lab components", error);
            }
        };
        fetchComponents();
    }, []);

    const { fields: connections, append: addConnection, remove: removeConnection } = useFieldArray({
        control,
        name: "labData.correctConnections" as any
    });

    const { fields: components, append: addComponent, remove: removeComponent, update: updateComponent } = useFieldArray({
        control,
        name: "labData.requiredComponents" as any
    });

    const requiredComponentsData = watch("labData.requiredComponents") || [];

    if (!virtualLab) {
        return (
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mb-4">
                    <Beaker size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">No Virtual Lab Configured</h3>
                <p className="text-gray-500 text-sm mb-6 max-w-md">
                    You can add a single virtual lab to this course which students will complete as the final practical assessment.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setValue("labData", {
                            labId: `lab_${Math.random().toString(36).substr(2, 5)}`,
                            correctConnections: [],
                            requiredComponents: [],
                            allocatedTimeSeconds: 300,
                            successThreshold: 100
                        });
                    }}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2"
                >
                    <PlusCircle size={18} /> Enable Virtual Lab
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <div>
                    <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                        <Beaker size={24} className="text-blue-600" /> Course Virtual Lab
                    </h2>
                    <p className="text-sm text-blue-700 mt-1">Configure the final virtual lab for this course.</p>
                </div>
                <button
                    type="button"
                    onClick={() => setValue("labData", undefined as any)}
                    className="flex items-center gap-2 bg-white text-red-600 border border-red-100 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-50 transition-all shadow-sm"
                >
                    <X size={16} /> Remove Lab
                </button>
            </div>

            <div className="p-6 border border-gray-200 rounded-2xl bg-white shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <Cpu size={14} /> Lab ID
                        </label>
                        <input
                            {...register("labData.labId")}
                            className="w-full bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                            placeholder="e.g. basic_circuit_1"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <Clock size={14} /> Time (Minutes)
                        </label>
                        <input type="hidden" {...register("labData.allocatedTimeSeconds", { valueAsNumber: true })} />
                        <input
                            type="number"
                            value={(watch("labData.allocatedTimeSeconds") || 0) / 60}
                            onChange={(e) => setValue("labData.allocatedTimeSeconds", Number(e.target.value) * 60, { shouldValidate: true })}
                            className="w-full bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <Target size={14} /> Success Threshold (%)
                        </label>
                        <input
                            type="number"
                            {...register("labData.successThreshold", { valueAsNumber: true })}
                            className="w-full bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            <Link size={16} className="text-blue-500" /> Correct Connections
                        </h4>
                        <button
                            type="button"
                            onClick={() => addConnection({ fromComponentId: "", toComponentId: "", pinFrom: "", pinTo: "", color: "#3B82F6" })}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusCircle size={14} /> Add Connection
                        </button>
                    </div>

                    <div className="space-y-3">
                        {connections.map((field, idx) => (
                            <div key={field.id} className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-gray-50/80 p-3 rounded-xl border border-gray-100 group">
                                <select
                                    {...register(`labData.correctConnections.${idx}.fromComponentId`)}
                                    className="bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">From ID...</option>
                                    {availableComponents.map(c => <option key={c.id} value={c.id}>{c.name || c.id}</option>)}
                                </select>
                                <input
                                    {...register(`labData.correctConnections.${idx}.pinFrom`)}
                                    placeholder="Pin From"
                                    className="bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm outline-none focus:border-blue-500"
                                />
                                <div className="hidden md:flex items-center justify-center text-gray-400">
                                    <Link size={16} />
                                </div>
                                <select
                                    {...register(`labData.correctConnections.${idx}.toComponentId`)}
                                    className="bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">To ID...</option>
                                    {availableComponents.map(c => <option key={c.id} value={c.id}>{c.name || c.id}</option>)}
                                </select>
                                <div className="flex items-center gap-2">
                                    <input
                                        {...register(`labData.correctConnections.${idx}.pinTo`)}
                                        placeholder="Pin To"
                                        className="flex-1 bg-white border border-gray-200 px-3 py-2 rounded-lg text-sm outline-none focus:border-blue-500"
                                    />
                                    <button type="button" onClick={() => removeConnection(idx)} className="text-gray-400 hover:text-red-500 bg-white border border-gray-200 p-2 rounded-lg transition-all hover:bg-red-50 hover:border-red-100">
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {connections.length === 0 && <p className="text-xs text-gray-500 italic text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">No connections defined yet. Click 'Add Connection' to start.</p>}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            <Cpu size={16} className="text-amber-500" /> Required Components
                        </h4>
                        <button
                            type="button"
                            onClick={() => addComponent({ id: "" } as any)}
                            className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusCircle size={14} /> Add Component
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {components.map((field, idx) => (
                            <div key={field.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 pl-3 pr-1.5 py-1.5 rounded-xl group focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-50 transition-all">
                                <select
                                    value={requiredComponentsData[idx]?.id || ""}
                                    onChange={(e) => {
                                        const comp = availableComponents.find(c => c.id === e.target.value);
                                        if (comp) updateComponent(idx, comp);
                                    }}
                                    className="bg-transparent border-none p-0 text-sm font-medium outline-none w-36 focus:ring-0 text-gray-700"
                                >
                                    <option value="" disabled>Select Component</option>
                                    {availableComponents.map(c => <option key={c.id} value={c.id}>{c.name || c.id}</option>)}
                                </select>
                                <button type="button" onClick={() => removeComponent(idx)} className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        {components.length === 0 && <p className="text-xs text-gray-500 italic w-full text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">No components required yet.</p>}
                    </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-gray-100">
                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                        <ImageIcon size={14} /> Initial Board Layout (JSON)
                    </label>
                    <textarea
                        {...register("labData.initialBoardLayout")}
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl text-sm font-mono outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                        rows={4}
                        placeholder='{"components": [], "wires": []}'
                    />
                </div>
                {/* Temporary debug view for lab validation errors */}
                <div className="text-red-500 text-xs mt-4 p-4 bg-red-50 rounded-xl">
                    <p className="font-bold">Form Errors (labData):</p>
                    <pre>{JSON.stringify((useFormContext().formState.errors as any).labData || "No labData errors detected", null, 2)}</pre>
                </div>
            </div>
        </div>
    );
}
