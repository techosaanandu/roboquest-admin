// Basic Enums
export type UserRole = "student" | "admin" | "authority" | "super_admin";

// Placeholder interfaces for complex types not provided
export interface ActiveMission {
  id: string;
  title: string;
  progress: number;
}

export interface CourseProgress {
  courseId: string;
  progress: number;
  completedModuleIds: string[];
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
}

export interface SocialLinks {
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  instagram?: string;
}

export interface AdminAnalytics {
  totalUsers: number;
  activeUsers: number;
}

export interface UtilsConfig {
  maintenanceMode: boolean;
}

export interface SecurityAudit {
  lastAuditDate: Date;
  score: number;
}

export interface SystemHealth {
  status: "healthy" | "degraded" | "down";
  uptime: number;
}

export interface AuthorityStats {
  classesManaged: number;
  totalStudents: number;
}

export interface ManagedClass {
  classId: string;
  className: string;
  studentCount: number;
}

export interface School {
  name: string;
  code: string;
}

// User Entity
export interface User {
  id: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  profilePicture?: string;
  password?: string; // typically not needed active in frontend types but good for structure matching
  role: UserRole;
  createdAt: Date | number; // Allowing number for easy Date.now() mocks
  updatedAt?: Date | number;
  lastLoginTime?: Date | number;
}

// Student Entity
export interface Student extends User {
  admissionNumber: string;
  levelTitle?: string;
  points?: number;
  level?: number;
  badgeIds?: string[];
  unlockedComponentIds?: string[];
  streakDays?: number;
  contributionGraph?: Record<string, number>;
  bio?: string;
  school?: School;
  socialLinks?: SocialLinks;
  enrolledCourses?: CourseProgress[];
  activeMissions?: ActiveMission[];
  completedMissionIds?: string[];
  inventory?: InventoryItem[];
  isActive?: boolean;
  class?: number;
  division?: string;
}

// Admin Entity
export interface Admin extends User {
  email: string;
  phone?: string;
  isActive?: boolean;
  systemHealth?: SystemHealth;
  adminAnalytics?: AdminAnalytics;
  securityAudit?: SecurityAudit;
  utilsConfig?: UtilsConfig;
  isSuperAdmin: boolean;
  managedModuleIds: string[];
  notificationPreferences: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
}

// Authority Entity
export interface Authority extends User {
  email: string;
  isActive?: boolean;
  phone?: string;
  school?: School;
  assignedClasses: ManagedClass[];
  analytics?: any;
  authorityStats?: AuthorityStats;
}

// Course Entity
export * from "./course";
export * from "./lab-component";
