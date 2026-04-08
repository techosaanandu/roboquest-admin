import { z } from "zod";

export const labComponentSchema = z.object({
  id: z.string().min(1, "Component ID is required"),
  name: z.string().min(1, "Component name is required"),
  sourceUrl: z.string().min(1, "SVG file upload is required"),
  targetWidth: z.number(),
  targetHeight: z.number(),
  svgViewBoxWidth: z.number(),
  svgViewBoxHeight: z.number(),
  defaultScale: z.number(),
});

export type LabComponentFormData = z.infer<typeof labComponentSchema>;
