import { z } from "zod";

export const campaignSchema = z.object({
  title: z
    .string()
    .min(1, "Campaign title is required")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(5000, "Description must be less than 5000 characters"),
  category: z.string().min(1, "Category is required"),
  budget: z
    .string()
    .min(1, "Budget is required")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Budget must be a positive number"
    ),
  pricePerCreator: z
    .string()
    .min(1, "Price per creator is required")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Price must be a positive number"
    ),
  totalSlots: z
    .string()
    .min(1, "Total slots is required")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Total slots must be a positive number"
    ),
  validTillDate: z.string().min(1, "Valid till date is required"),
  campaignAcceptanceUntil: z
    .string()
    .min(1, "Campaign acceptance date is required"),
  videoDeliveryUntil: z.string().min(1, "Video delivery date is required"),
  rewardTypes: z
    .array(z.enum(["cash", "product", "coupon"]))
    .min(1, "At least one reward type is required"),
  requirements: z
    .array(z.string().min(1, "Requirement cannot be empty"))
    .min(1, "At least one requirement is needed"),
  deliverables: z
    .array(z.string().min(1, "Deliverable cannot be empty"))
    .min(1, "At least one deliverable is needed"),
});

export type CampaignFormData = z.infer<typeof campaignSchema>;
