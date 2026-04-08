import { LabComponent } from "./lab-component";

export type LessonContentType = "video" | "text" | "quiz" | "file";

export interface CircuitConnection {
  fromComponentId: string;
  toComponentId: string;
  pinFrom: string;
  pinTo: string;
  color?: string;
}

export interface VirtualLab {
  labId: string;
  correctConnections: CircuitConnection[];
  requiredComponents: LabComponent[];
  allocatedTimeSeconds: number;
  initialBoardLayout?: any;
  successThreshold: number;
}

export interface CourseLesson {
  lessonId: string;
  title: string;
  lessonOrder: number;
  lessonDescription: string;
  lessonImage?: string;
  lessonVideo?: string;
  contentType: LessonContentType;
  textContent?: string;
  videoUrl?: string;
  durationSeconds: number;
  isPreview: boolean;
  resourceUrls: string[];
}

export interface CourseContent {
  sectionTitle: string;
  sectionDescription: string;
  sectionImage: string;
  sectionVideo: string;
  sectionDuration: number;
  sectionOrder: number;
  lessons: CourseLesson[];
}

export interface CourseMetadata {
  level: "beginner" | "intermediate" | "advanced" | "all";
  language: string;
  category: string;
  tags: string[];
  requirements: string[];
  outcomes: string[];
}

export interface CoursePricing {
  price: number;
  currency: string;
  discountPrice?: number;
  isFree: boolean;
}

export interface CourseReview {
  userId: string;
  userName: string;
  rating: number;
  comment?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CourseType = "curriculum" | "premium" | "open_free";

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  trailerVideoUrl?: string;
  instructorName: string;
  instructorDescription?: string;
  type: CourseType;
  gradeLevel?: number;
  metadata: CourseMetadata;
  pricing: CoursePricing;
  contentStructure: CourseContent[];
  averageRating: number;
  totalRatingsCount: number;
  reviews: CourseReview[];
  enrolledUserIds: string[];
  completedUserIds: string[];
  totalEnrollments: number;
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  labData?: VirtualLab;
}
