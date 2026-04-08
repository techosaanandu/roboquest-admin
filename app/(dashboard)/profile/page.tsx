"use client";

import { useAuth } from "@/contexts/auth-context";
import { useState, useEffect, useRef } from "react";
import {
    User,
    Mail,
    Shield,
    Camera,
    Save,
    ArrowLeft,
    CheckCircle2,
    Calendar,
    Activity,
    Loader2
} from "lucide-react";
import Link from "next/link";

import { adminApi } from "@/lib/api";
import { uploadToFirebase } from "@/lib/upload";

export default function ProfilePage() {
    const { user, userData } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        firstName: "",
        middleName: "",
        lastName: "",
        email: "",
        phone: "",
        profilePicture: "",
    });
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return;

            try {
                setIsLoading(true);
                const token = await user.getIdToken();
                const profile = await adminApi.getMe(token);

                setFormData({
                    firstName: profile.firstName || "",
                    middleName: profile.middleName || "",
                    lastName: profile.lastName || "",
                    email: profile.email || user.email || "",
                    phone: profile.phone || "",
                    profilePicture: profile.profilePicture || userData?.profilePicture || "",
                });
            } catch (err: any) {
                console.error("Error fetching profile:", err);
                setError(err.message || "Failed to load profile data");

                // Fallback to auth context data if API fails
                if (userData) {
                    setFormData({
                        firstName: userData.firstName || "",
                        middleName: (userData as any).middleName || "",
                        lastName: userData.lastName || "",
                        email: user.email || "",
                        phone: (userData as any).phone || "",
                        profilePicture: userData.profilePicture || "",
                    });
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, [user, userData]);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setIsUploadingImage(true);
            setError(null);

            // Upload to Firebase
            const downloadURL = await uploadToFirebase(file, `profiles/${user?.uid}`);

            setFormData(prev => ({ ...prev, profilePicture: downloadURL }));
            setSuccessMessage("Image uploaded! Don't forget to save changes.");
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err: any) {
            console.error("Error uploading image:", err);
            setError("Failed to upload image. Please try again.");
        } finally {
            setIsUploadingImage(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            setIsSaving(true);
            setError(null);
            const token = await user.getIdToken();

            // Only send fields that can be edited (excluding email which is read-only)
            const { email, ...updateData } = formData;

            await adminApi.updateMe(updateData, token);

            setSuccessMessage("Profile updated successfully!");
            setIsEditing(false);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err: any) {
            console.error("Error updating profile:", err);
            setError(err.message || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-[60vh] w-full items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 font-bold animate-pulse">Loading your profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
            />

            {/* Breadcrumbs / Back Link */}
            <div className="flex items-center justify-between">
                <Link
                    href="/dashboard"
                    className="group flex items-center gap-2 text-gray-400 hover:text-gray-900 transition-colors font-bold text-sm"
                >
                    <div className="h-8 w-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center transition-transform group-hover:-translate-x-1 shadow-sm">
                        <ArrowLeft size={16} />
                    </div>
                    Back to Dashboard
                </Link>
                {successMessage && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl border border-green-100 animate-in fade-in slide-in-from-top-4">
                        <CheckCircle2 size={16} />
                        <span className="text-sm font-bold">{successMessage}</span>
                    </div>
                )}
                {error && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-4">
                        <Shield className="rotate-180" size={16} />
                        <span className="text-sm font-bold">{error}</span>
                    </div>
                )}
            </div>

            {/* Profile Header Card */}
            <div className="relative overflow-hidden rounded-[32px] bg-white border border-gray-100 p-8 shadow-xl shadow-gray-200/50">
                <div className="absolute top-0 right-0 h-32 w-32 bg-linear-to-bl from-blue-50 to-transparent -mr-8 -mt-8 rounded-full" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                        <div className="h-32 w-32 rounded-3xl bg-linear-to-br from-blue-600 to-indigo-700 p-1 shadow-lg overflow-hidden">
                            <div className="h-full w-full rounded-[22px] bg-white overflow-hidden flex items-center justify-center relative">
                                {formData.profilePicture ? (
                                    <img src={formData.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                                ) : (
                                    <span className="text-4xl font-black text-blue-600 uppercase">
                                        {formData.firstName?.[0]}{formData.lastName?.[0]}
                                    </span>
                                )}

                                {isUploadingImage && (
                                    <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm">
                                        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploadingImage}
                            className="absolute -bottom-2 -right-2 p-3 bg-gray-900 text-white rounded-2xl shadow-xl hover:bg-blue-600 transition-all hover:scale-110 border-4 border-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Camera size={18} />
                        </button>
                    </div>

                    <div className="text-center md:text-left space-y-2">
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                            {formData.firstName} {formData.middleName ? formData.middleName + ' ' : ''}{formData.lastName}
                        </h1>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-wider border border-blue-100">
                                <Shield size={12} />
                                {userData?.role?.replace('_', ' ')}
                            </span>
                        </div>
                    </div>

                    <div className="md:ml-auto">
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-sm hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Profile Content Tabs Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white">
                {/* Left Column: Info */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                        <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                            <User className="text-blue-600" size={20} />
                            Personal Information
                        </h3>

                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 border-none rounded-[18px] focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-bold outline-none disabled:opacity-70"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">Middle Name</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.middleName}
                                        onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 border-none rounded-[18px] focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-bold outline-none disabled:opacity-70"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 border-none rounded-[18px] focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-bold outline-none disabled:opacity-70"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address (Read-only)</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                        <input
                                            type="email"
                                            readOnly
                                            value={formData.email}
                                            className="w-full pl-12 pr-5 py-4 bg-gray-100 border-none rounded-[18px] text-gray-500 font-bold outline-none opacity-80 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 border-none rounded-[18px] focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-bold outline-none disabled:opacity-70"
                                    />
                                </div>
                            </div>

                            {isEditing && (
                                <div className="flex items-center gap-4 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSaving ? (
                                            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Save size={18} />
                                        )}
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="px-8 py-4 bg-gray-100 text-gray-600 rounded-2xl font-black text-sm hover:bg-gray-200 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>

                {/* Right Column: Activity */}
                <div className="space-y-6">

                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                        <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-3">
                            <Activity className="text-amber-500" size={20} />
                            Last Logins
                        </h3>
                        <div className="space-y-4">
                            {[
                                { date: "Today, 10:45 AM", device: "Desktop • Chrome", status: "Current" },
                                { date: "Yesterday, 08:30 PM", device: "Desktop • Safari", status: "Completed" },
                            ].map((login, i) => (
                                <div key={i} className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-bold text-gray-700">{login.device}</p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{login.date}</p>
                                    </div>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${i === 0 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                        {login.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
