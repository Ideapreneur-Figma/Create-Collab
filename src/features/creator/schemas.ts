import { z } from "zod";

// Step 1: Basic Information Schema
export const creatorStep1Schema = z.object({
  name: z
    .string()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(100, { message: "Name must not exceed 100 characters" }),
  creatorType: z
    .enum(["Content Creator", "Social Media Influencer"])
    .refine((val) => val !== undefined, {
      message: "Please select a creator type",
    }),
  niche: z
    .string()
    .min(1, { message: "Please select a niche" }),
  subNiches: z
    .array(z.string())
    .min(1, { message: "Please select at least one sub-niche" })
    .max(5, { message: "You can select up to 5 sub-niches" }),
  pricing: z.object({
    sec15: z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().min(0).optional(),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    }).refine((data) => {
      if (data.type === "fixed") {
        return data.amount !== undefined && data.amount > 0;
      } else {
        return data.min !== undefined && data.max !== undefined && 
               data.min > 0 && data.max > 0 && data.max > data.min;
      }
    }, { message: "For fixed pricing, enter an amount. For range pricing, enter both min and max values with max > min." }),
    sec30: z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().min(0).optional(),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    }).refine((data) => {
      if (data.type === "fixed") {
        return data.amount !== undefined && data.amount > 0;
      } else {
        return data.min !== undefined && data.max !== undefined && 
               data.min > 0 && data.max > 0 && data.max > data.min;
      }
    }, { message: "For fixed pricing, enter an amount. For range pricing, enter both min and max values with max > min." }),
    sec60: z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().min(0).optional(),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    }).refine((data) => {
      if (data.type === "fixed") {
        return data.amount !== undefined && data.amount > 0;
      } else {
        return data.min !== undefined && data.max !== undefined && 
               data.min > 0 && data.max > 0 && data.max > data.min;
      }
    }, { message: "For fixed pricing, enter an amount. For range pricing, enter both min and max values with max > min." }),
    min1to5: z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().min(0).optional(),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    }).refine((data) => {
      if (data.type === "fixed") {
        return data.amount !== undefined && data.amount > 0;
      } else {
        return data.min !== undefined && data.max !== undefined && 
               data.min > 0 && data.max > 0 && data.max > data.min;
      }
    }, { message: "For fixed pricing, enter an amount. For range pricing, enter both min and max values with max > min." }),
    min5plus: z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().min(0).optional(),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    }).refine((data) => {
      if (data.type === "fixed") {
        return data.amount !== undefined && data.amount > 0;
      } else {
        return data.min !== undefined && data.max !== undefined && 
               data.min > 0 && data.max > 0 && data.max > data.min;
      }
    }, { message: "For fixed pricing, enter an amount. For range pricing, enter both min and max values with max > min." }),
  }).refine((pricing) => {
    // Cross-tier validation: ensure pricing tiers are logical
    const tiers = [
      { name: "15sec", data: pricing.sec15 },
      { name: "30sec", data: pricing.sec30 },
      { name: "60sec", data: pricing.sec60 },
      { name: "1-5min", data: pricing.min1to5 },
      { name: "5min+", data: pricing.min5plus },
    ];

    for (let i = 0; i < tiers.length - 1; i++) {
      const current = tiers[i];
      const next = tiers[i + 1];

      // Get the minimum price for current tier
      const currentMin = current.data.type === "fixed" 
        ? current.data.amount || 0
        : current.data.min || 0;

      // Get the maximum price for next tier  
      const nextMax = next.data.type === "fixed"
        ? next.data.amount || 0
        : next.data.max || 0;

      // Skip validation if either tier has no pricing set
      if (currentMin === 0 || nextMax === 0) continue;

      // Next tier's minimum should be >= current tier's maximum
      const nextMin = next.data.type === "fixed"
        ? next.data.amount || 0
        : next.data.min || 0;

      const currentMax = current.data.type === "fixed"
        ? current.data.amount || 0
        : current.data.max || 0;

      if (nextMin < currentMax) {
        return false;
      }
    }
    return true;
  }, { 
    message: "Pricing should increase with video duration. Each tier's minimum price should be at least the previous tier's maximum price.",
    path: ["pricing"]
  }),
});

// Step 2: Social Links & Bio Schema
export const creatorStep2Schema = z.object({
  bio: z
    .string()
    .min(10, { message: "Bio must be at least 10 characters" })
    .max(1000, { message: "Bio must not exceed 1000 characters" }),
  socialPlatforms: z.object({
    instagram: z.boolean(),
    facebook: z.boolean(),
    tiktok: z.boolean(),
    youtube: z.boolean(),
  }).refine((data) => {
    return Object.values(data).some(value => value === true);
  }, { message: "Please select at least one social platform" }),
});

// Step 3: Verification & Legal Info Schema
export const creatorStep3Schema = z.object({
  panCard: z
    .string()
    .length(9, { message: "PAN card number must be exactly 9 digits" })
    .regex(/^[0-9]{9}$/, { message: "PAN card number must contain only digits" }),
  phoneNumber: z
    .string()
    .length(10, { message: "Phone number must be exactly 10 digits" })
    .regex(/^[0-9]{10}$/, { message: "Phone number must contain only digits" }),
  legalName: z
    .string()
    .min(2, { message: "Legal name must be at least 2 characters" })
    .max(100, { message: "Legal name must not exceed 100 characters" }),
  country: z
    .string()
    .min(2, { message: "Please select a country" }),
  province: z
    .string()
    .min(2, { message: "Please select a province/state" }),
  district: z
    .string()
    .min(2, { message: "Please select a district" }),
  city: z
    .string()
    .min(2, { message: "Please select a city" }),
  street: z
    .string()
    .min(5, { message: "Street address must be at least 5 characters" })
    .max(200, { message: "Street address must not exceed 200 characters" }),
  zipCode: z
    .string()
    .min(3, { message: "ZIP code must be at least 3 characters" })
    .max(10, { message: "ZIP code must not exceed 10 characters" }),
  paymentId: z
    .string()
    .optional()
    .refine((val) => !val || (val.length === 10 && /^[0-9]{10}$/.test(val)), {
      message: "Wallet ID must be exactly 10 digits"
    }),
  nationalId: z
    .instanceof(File)
    .refine((file) => {
      return file && file.size <= 5 * 1024 * 1024; // 5MB
    }, { message: "National ID document must be less than 5MB" })
    .refine((file) => {
      return file && ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type);
    }, { message: "National ID must be a JPEG, PNG, WebP, or PDF file" }),
  panCardDocument: z
    .instanceof(File)
    .refine((file) => {
      return file && file.size <= 5 * 1024 * 1024; // 5MB
    }, { message: "PAN Card document must be less than 5MB" })
    .refine((file) => {
      return file && ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type);
    }, { message: "PAN Card must be a JPEG, PNG, WebP, or PDF file" }),
  nationalIdFileId: z.string().optional(),
  panCardDocumentFileId: z.string().optional(),
});

// Complete creator schema
export const completeCreatorSchema = creatorStep1Schema
  .merge(creatorStep2Schema)
  .merge(creatorStep3Schema);

// Type exports
export type CreatorStep1Data = z.infer<typeof creatorStep1Schema>;
export type CreatorStep2Data = z.infer<typeof creatorStep2Schema>;
export type CreatorStep3Data = z.infer<typeof creatorStep3Schema>;
export type CompleteCreatorData = z.infer<typeof completeCreatorSchema>;

// Constants for form options
export const CREATOR_TYPES = [
  "Content Creator",
  "Social Media Influencer",
] as const;

export const NICHE_OPTIONS = [
  "Technology",
  "Fashion",
  "Food & Beverage", 
  "Health & Fitness",
  "Travel & Tourism",
  "Education",
  "Entertainment",
  "Gaming",
  "Beauty & Cosmetics",
  "Lifestyle",
  "Business",
  "Art & Design",
  "Music",
  "Sports",
  "Photography",
  "Other",
] as const;

export const SUB_NICHE_OPTIONS = {
  Technology: [
    "Software Development",
    "Mobile Apps",
    "Web Development",
    "AI & Machine Learning",
    "Gadget Reviews",
    "Tech News",
  ],
  Fashion: [
    "Clothing",
    "Accessories", 
    "Footwear",
    "Beauty & Cosmetics",
    "Sustainable Fashion",
    "Street Style",
  ],
  "Food & Beverage": [
    "Restaurants",
    "Food Delivery",
    "Cooking",
    "Baking",
    "Healthy Eating",
    "Food Reviews",
  ],
  "Health & Fitness": [
    "Gym & Fitness",
    "Yoga",
    "Nutrition",
    "Mental Health",
    "Weight Loss",
    "Wellness",
  ],
  "Travel & Tourism": [
    "Hotels",
    "Airlines",
    "Adventure Travel",
    "Cultural Tourism",
    "Budget Travel",
    "Luxury Travel",
  ],
  Education: [
    "Online Courses",
    "Language Learning",
    "Skill Development",
    "Academic Tutoring",
    "Professional Development",
    "Educational Technology",
  ],
  Entertainment: [
    "Movies & TV",
    "Comedy",
    "Music",
    "Celebrity News",
    "Pop Culture",
    "Events",
  ],
  Gaming: [
    "Video Games",
    "Mobile Gaming",
    "Esports",
    "Game Reviews",
    "Gaming Hardware",
    "Streaming",
  ],
  "Beauty & Cosmetics": [
    "Makeup",
    "Skincare",
    "Hair Care",
    "Beauty Products",
    "Beauty Tutorials",
    "Beauty Reviews",
  ],
  Lifestyle: [
    "Home & Garden",
    "Parenting",
    "Relationships",
    "Personal Development",
    "Productivity",
    "Minimalism",
  ],
  Business: [
    "Entrepreneurship",
    "Marketing",
    "Finance",
    "Leadership",
    "Startups",
    "Business Strategy",
  ],
  "Art & Design": [
    "Graphic Design",
    "Digital Art",
    "Traditional Art",
    "Interior Design",
    "Architecture",
    "Crafts",
  ],
  Music: [
    "Music Production",
    "Instruments",
    "Music Reviews",
    "Live Performances",
    "Music Education",
    "Audio Equipment",
  ],
  Sports: [
    "Football",
    "Basketball",
    "Soccer",
    "Tennis",
    "Fitness Training",
    "Sports News",
  ],
  Photography: [
    "Portrait Photography",
    "Landscape Photography",
    "Wedding Photography",
    "Street Photography",
    "Product Photography",
    "Photography Equipment",
  ],
  Other: [
    "General Content",
    "Mixed Topics",
    "Experimental",
    "Niche Specific",
  ],
} as const;