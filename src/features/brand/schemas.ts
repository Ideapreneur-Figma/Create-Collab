import { z } from "zod";

// Step 1: Basic Information Schema
export const brandStep1Schema = z.object({
  companyName: z
    .string()
    .min(2, { message: "Company name must be at least 2 characters" })
    .max(100, { message: "Company name must not exceed 100 characters" }),
  industry: z
    .string()
    .min(1, { message: "Please select an industry" }),
  email: z
    .string()
    .email({ message: "Please enter a valid email address" }),
  phone: z
    .string()
    .min(10, { message: "Please enter a valid phone number" })
    .regex(/^[\+]?[0-9\-\s\(\)]+$/, { message: "Please enter a valid phone number format" }),
  website: z
    .string()
    .optional()
    .refine((val) => !val || val === "" || z.string().url().safeParse(val).success, {
      message: "Please enter a valid URL",
    }),
  description: z
    .string()
    .min(10, { message: "Description must be at least 10 characters" })
    .max(1000, { message: "Description must not exceed 1000 characters" }),
  founded: z
    .string()
    .regex(/^\d{4}$/, { message: "Please enter a valid year (e.g., 2020)" })
    .refine((val) => {
      const year = parseInt(val);
      const currentYear = new Date().getFullYear();
      return year >= 1800 && year <= currentYear;
    }, { message: "Please enter a valid year between 1800 and current year" }),
  employees: z
    .string()
    .min(1, { message: "Please select company size" }),
  revenue: z
    .string()
    .min(1, { message: "Please select revenue range" }),
});

// Step 2: Social Media & Location Schema
export const brandStep2Schema = z.object({
  socialMedia: z.object({
    facebook: z.object({
      connected: z.boolean(),
      accountName: z.string().optional(),
    }),
    instagram: z.object({
      connected: z.boolean(),
      accountName: z.string().optional(),
    }),
    twitter: z.object({
      connected: z.boolean(),
      accountName: z.string().optional(),
    }),
    linkedin: z.object({
      connected: z.boolean(),
      accountName: z.string().optional(),
    }),
  }),
  location: z.object({
    address: z
      .string()
      .min(5, { message: "Address must be at least 5 characters" })
      .max(200, { message: "Address must not exceed 200 characters" }),
    city: z
      .string()
      .min(2, { message: "City must be at least 2 characters" })
      .max(50, { message: "City must not exceed 50 characters" }),
    country: z
      .string()
      .min(2, { message: "Country must be at least 2 characters" })
      .max(50, { message: "Country must not exceed 50 characters" }),
    province: z
      .string()
      .min(2, { message: "Province/State must be at least 2 characters" })
      .max(50, { message: "Province/State must not exceed 50 characters" }),
  }),
});

// Step 3: Documents Schema
export const brandStep3Schema = z.object({
  documents: z.object({
    panNumber: z
      .string()
      .optional()
      .refine((val) => !val || val.length >= 10, {
        message: "PAN number must be at least 10 characters if provided",
      }),
    vatNumber: z
      .string()
      .optional()
      .refine((val) => !val || val.length >= 9, {
        message: "VAT number must be at least 9 characters if provided",
      }),
    companyRegistration: z
      .string()
      .optional()
      .refine((val) => !val || val.length >= 5, {
        message: "Company registration must be at least 5 characters if provided",
      }),
    registrationNumber: z
      .string()
      .optional()
      .refine((val) => !val || val.length >= 5, {
        message: "Registration number must be at least 5 characters if provided",
      }),
  }),
});

// Step 4: Admin Users Schema
export const brandStep4Schema = z.object({
  adminUsers: z
    .array(
      z.object({
        userId: z.string().min(1, { message: "User ID is required" }),
        name: z
          .string()
          .min(2, { message: "Name must be at least 2 characters" })
          .max(100, { message: "Name must not exceed 100 characters" }),
        email: z
          .string()
          .email({ message: "Please enter a valid email address" }),
        role: z
          .string()
          .min(2, { message: "Role must be at least 2 characters" })
          .max(50, { message: "Role must not exceed 50 characters" }),
        phone: z
          .string()
          .min(10, { message: "Please enter a valid phone number" })
          .regex(/^[\+]?[0-9\-\s\(\)]+$/, { message: "Please enter a valid phone number format" }),
        isPrimary: z.boolean(),
      })
    )
    .min(1, { message: "At least one admin user is required" })
    .refine((users) => users.filter(user => user.isPrimary).length === 1, {
      message: "Exactly one admin user must be marked as primary",
    }),
});

// Complete Brand Schema
export const completeBrandSchema = brandStep1Schema
  .merge(brandStep2Schema)
  .merge(brandStep3Schema)
  .merge(brandStep4Schema);

// Type exports
export type BrandStep1Data = z.infer<typeof brandStep1Schema>;
export type BrandStep2Data = z.infer<typeof brandStep2Schema>;
export type BrandStep3Data = z.infer<typeof brandStep3Schema>;
export type BrandStep4Data = z.infer<typeof brandStep4Schema>;
export type CompleteBrandData = z.infer<typeof completeBrandSchema>;

// Industry options for the form
export const INDUSTRY_OPTIONS = [
  "Technology",
  "Fashion",
  "Food & Beverage",
  "Health & Fitness",
  "Travel & Tourism",
  "Education",
  "Entertainment",
  "Finance",
  "Automotive",
  "Real Estate",
  "E-commerce",
  "Healthcare",
  "Manufacturing",
  "Consulting",
  "Other",
] as const;

// Employee size options
export const EMPLOYEE_SIZE_OPTIONS = [
  "1-10",
  "11-50",
  "51-100",
  "101-250",
  "251-500",
  "501-1000",
  "1000+",
] as const;

// Revenue range options
export const REVENUE_RANGE_OPTIONS = [
  "Under $100K",
  "$100K - $500K",
  "$500K - $1M",
  "$1M - $5M",
  "$5M - $10M",
  "$10M - $50M",
  "$50M+",
] as const;
