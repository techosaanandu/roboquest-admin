import { z } from "zod";
import { labComponentSchema } from "../lab-components/lab-component-schema";

export const circuitConnectionSchema = z.object({
  fromComponentId: z.string().min(1, "From Component ID is required"),
  toComponentId: z.string().min(1, "To Component ID is required"),
  pinFrom: z.string().min(1, "Pin From is required"),
  pinTo: z.string().min(1, "Pin To is required"),
  color: z.string().optional(),
});

export const virtualLabSchema = z.object({
  labId: z.string().min(1, "Lab ID is required"),
  correctConnections: z.array(circuitConnectionSchema),
  requiredComponents: z.array(labComponentSchema),
  allocatedTimeSeconds: z.number().min(30, "Time must be at least 30 seconds"),
  initialBoardLayout: z.preprocess((val) => {
    if (typeof val === "string" && val.trim() !== "") {
      try {
        return JSON.parse(val);
      } catch (e) {
        return val; // Validation will catch it if we add refinement, or it stays as string
      }
    }
    return val;
  }, z.any().optional()),
  successThreshold: z
    .number()
    .min(0)
    .max(100, "Threshold must be between 0 and 100"),
});

export const lessonSchema = z.object({
  lessonId: z.string().optional(),
  title: z.string().min(1, "Lesson title is required"),
  lessonOrder: z.number(),
  lessonDescription: z.string().min(1, "Lesson description is required"),
  lessonImage: z.string().optional(),
  lessonVideo: z.string().optional(),
  contentType: z.enum(["video", "text", "quiz", "file"]),
  textContent: z.string().optional(),
  videoUrl: z.string().optional(),
  durationSeconds: z.number().min(0, "Duration must be positive"),
  isPreview: z.boolean(),
  resourceUrls: z.array(z.string()),
});

export const contentSchema = z.object({
  sectionTitle: z.string().min(1, "Section title is required"),
  sectionDescription: z.string().min(1, "Section description is required"),
  sectionImage: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.string().url().optional(),
  ),
  sectionVideo: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.string().url().optional(),
  ),
  sectionDuration: z.number(),
  sectionOrder: z.number(),
  lessons: z.array(lessonSchema),
});

export const metadataSchema = z.object({
  level: z.enum(["beginner", "intermediate", "advanced", "all"]).optional(),
  language: z.string().min(1, "Language is required"),
  category: z.string().min(1, "Category is required"),
  tags: z.array(z.string()),
  requirements: z.array(z.string()),
  outcomes: z.array(z.string()),
});

export const pricingSchema = z.object({
  price: z.preprocess(
    (val) => (val === "" || val === undefined ? 0 : Number(val)),
    z.number().min(0, "Price must be positive"),
  ),
  currency: z.string(),
  discountPrice: z
    .preprocess(
      (val) =>
        val === "" || val === undefined || val === null
          ? undefined
          : Number(val),
      z.number().optional(),
    )
    .optional(),
  isFree: z.boolean(),
});

export const courseSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z
      .string()
      .min(10, "Description must be at least 10 characters"),
    thumbnailUrl: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z.string().url().optional(),
    ),
    trailerVideoUrl: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z.string().url().optional(),
    ),
    instructorName: z.string().min(1, "Instructor name is required"),
    instructorDescription: z.string().optional(),
    type: z.enum(["curriculum", "premium", "open_free"]),
    gradeLevel: z.preprocess(
      (val) =>
        val === "" || val === undefined || val === null
          ? undefined
          : Number(val),
      z.number().min(1).max(12).optional(),
    ),
    metadata: metadataSchema,
    pricing: pricingSchema,
    contentStructure: z.array(contentSchema),
    isPublished: z.boolean(),
    labData: virtualLabSchema.optional(),
  })
  .refine(
    (data) => {
      if (data.type === "curriculum") {
        return data.gradeLevel !== undefined;
      }
      return true;
    },
    {
      message: "Grade level is required for curriculum",
      path: ["gradeLevel"],
    },
  )
  .refine(
    (data) => {
      if (data.type === "premium") {
        return data.pricing.price > 0;
      }
      return true;
    },
    {
      message: "Price must be greater than 0 for premium courses",
      path: ["pricing", "price"],
    },
  );

export type CourseFormData = z.infer<typeof courseSchema>;
