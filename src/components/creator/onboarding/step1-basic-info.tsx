"use client";

import { useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CreatorType = "Content Creator" | "Social Media Influencer" | "";
type PricingType = "fixed" | "range";
type DurationType = "15sec" | "30sec" | "60sec" | "1-5min" | "5min+";

interface PricingTier {
  type: PricingType;
  amount?: number;
  min?: number;
  max?: number;
}

interface FormData {
  name: string;
  creatorType: CreatorType;
  niche: string;
  subNiches: string[];
  pricing: Record<DurationType, PricingTier>;
}

interface ValidationError {
  field: string;
  message: string;
}

// Zod schema for form validation
const formSchema = z.object({
  name: z
    .string()
    .min(1, "Full name required")
    .refine((val) => val.trim().split(/\s+/).length >= 1, {
      message: "Full name required",
    }),
  creatorType: z.enum(["Content Creator", "Social Media Influencer"], {
    errorMap: () => ({ message: "Creator type required" }),
  }),
  niche: z.string().min(1, "Niche selection required"),
  subNiches: z
    .array(z.string())
    .min(1, "At least one sub-niche required")
    .max(5, "Maximum 5 sub-niches allowed"),
  pricing: z.record(
    z.string(),
    z.object({
      type: z.enum(["fixed", "range"]),
      amount: z.number().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
    })
  ),
});

type FormValues = z.infer<typeof formSchema>;

interface Step1Props {
  initialData?: Partial<FormData>;
  onNext: (data: FormData) => Promise<void> | void;
  onFinishLater: () => void;
  isNavigating?: boolean;
}

const CREATOR_TYPES = ["Content Creator", "Social Media Influencer"] as const;

const NICHE_OPTIONS = [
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

const SUB_NICHE_OPTIONS = {
  Technology: [
    "Software Development",
    "Mobile Apps",
    "Web Development",
    "AI & Machine Learning",
    "Gadget Reviews",
    "Tech News",
    "Gaming Hardware",
    "Cybersecurity",
  ],
  Fashion: [
    "Clothing",
    "Accessories",
    "Footwear",
    "Beauty & Cosmetics",
    "Sustainable Fashion",
    "Street Style",
    "Luxury Fashion",
    "Vintage Fashion",
  ],
  "Food & Beverage": [
    "Restaurants",
    "Food Delivery",
    "Cooking",
    "Baking",
    "Healthy Eating",
    "Food Reviews",
    "Wine & Spirits",
    "Vegan/Vegetarian",
  ],
  "Health & Fitness": [
    "Workout Routines",
    "Nutrition",
    "Mental Health",
    "Yoga & Meditation",
    "Sports Training",
    "Weight Loss",
    "Supplements",
    "Wellness",
  ],
  "Travel & Tourism": [
    "Adventure Travel",
    "Budget Travel",
    "Luxury Travel",
    "Cultural Experiences",
    "Food Tourism",
    "Solo Travel",
    "Family Travel",
    "Travel Photography",
  ],
  Education: [
    "Online Courses",
    "Language Learning",
    "Skill Development",
    "Academic Tutoring",
    "Professional Training",
    "Educational Technology",
    "Study Tips",
    "Career Guidance",
  ],
  Entertainment: [
    "Movies & TV",
    "Music",
    "Comedy",
    "Celebrity News",
    "Pop Culture",
    "Streaming Content",
    "Live Events",
    "Theater & Arts",
  ],
  Gaming: [
    "Video Game Reviews",
    "Gaming Tutorials",
    "Esports",
    "Mobile Gaming",
    "Retro Gaming",
    "Gaming Hardware",
    "Game Development",
    "Streaming",
  ],
  "Beauty & Cosmetics": [
    "Makeup Tutorials",
    "Skincare",
    "Hair Care",
    "Product Reviews",
    "Beauty Tips",
    "Nail Art",
    "Men's Grooming",
    "Natural Beauty",
  ],
  Lifestyle: [
    "Home Decor",
    "Personal Development",
    "Productivity",
    "Minimalism",
    "Relationships",
    "Parenting",
    "Pet Care",
    "Hobbies",
  ],
  Business: [
    "Entrepreneurship",
    "Marketing",
    "Finance",
    "Leadership",
    "Startups",
    "E-commerce",
    "Real Estate",
    "Investing",
  ],
  "Art & Design": [
    "Digital Art",
    "Traditional Art",
    "Graphic Design",
    "Interior Design",
    "Architecture",
    "Crafts & DIY",
    "Photography",
    "Animation",
  ],
  Music: [
    "Music Production",
    "Instrument Tutorials",
    "Music Reviews",
    "Live Performances",
    "Music Theory",
    "Songwriting",
    "Audio Engineering",
    "Music Business",
  ],
  Sports: [
    "Football",
    "Basketball",
    "Soccer",
    "Tennis",
    "Baseball",
    "Fitness Training",
    "Extreme Sports",
    "Sports Analysis",
  ],
  Photography: [
    "Portrait Photography",
    "Landscape Photography",
    "Wedding Photography",
    "Product Photography",
    "Street Photography",
    "Photo Editing",
    "Camera Reviews",
    "Photography Tips",
  ],
  Other: [
    "Personal Vlogs",
    "Reviews & Unboxing",
    "Tutorials",
    "News & Commentary",
    "Interviews",
    "Documentary",
    "Educational Content",
    "Entertainment",
  ],
} as const;

export default function Step1BasicInfo({
  initialData,
  onNext,
  onFinishLater,
  isNavigating = false,
}: Step1Props) {
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    []
  );
  const [showPricing, setShowPricing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      name: initialData?.name || "",
      creatorType: initialData?.creatorType || undefined,
      niche: initialData?.niche || "",
      subNiches: initialData?.subNiches || [],
      pricing: initialData?.pricing || {
        "15sec": { type: "fixed" },
        "30sec": { type: "fixed" },
        "60sec": { type: "fixed" },
        "1-5min": { type: "fixed" },
        "5min+": { type: "fixed" },
      },
    },
  });

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name || "",
        creatorType: initialData.creatorType || undefined,
        niche: initialData.niche || "",
        subNiches: initialData.subNiches || [],
        pricing: initialData.pricing || {
          "15sec": { type: "fixed" },
          "30sec": { type: "fixed" },
          "60sec": { type: "fixed" },
          "1-5min": { type: "fixed" },
          "5min+": { type: "fixed" },
        },
      });
      setCurrentNiche(initialData.niche || "");
      setShowPricing((initialData.subNiches || []).length > 0);
    }
  }, [initialData, form]);

  const watchedNiche = form.watch("niche");
  const watchedSubNiches = form.watch("subNiches");
  const [currentNiche, setCurrentNiche] = useState(watchedNiche);

  const subcategories = currentNiche
    ? SUB_NICHE_OPTIONS[currentNiche as keyof typeof SUB_NICHE_OPTIONS] || []
    : [];

  // Force re-render when niche changes
  useEffect(() => {
    setCurrentNiche(watchedNiche);
  }, [watchedNiche]);

  // Monitor sub-niche changes to show pricing section
  useEffect(() => {
    const shouldShow = watchedSubNiches.length > 0;
    setShowPricing(shouldShow);

    // Initialize pricing with fixed type when pricing section becomes visible
    if (shouldShow) {
      const currentPricing = form.getValues("pricing");
      const updatedPricing = { ...currentPricing };
      let needsUpdate = false;

      durations.forEach((duration) => {
        if (!updatedPricing[duration] || !updatedPricing[duration].type) {
          updatedPricing[duration] = { type: "fixed" };
          needsUpdate = true;
        }
      });

      if (needsUpdate) {
        form.setValue("pricing", updatedPricing);
      }
    }
  }, [watchedSubNiches, form]);

  const durations = ["15sec", "30sec", "60sec", "1-5min", "5min+"] as const;

  // Simplified sub-niche toggle function
  const toggleSubNiche = (
    subNiche: string,
    currentSubNiches: string[],
    onChange: (value: string[]) => void
  ) => {
    const isSelected = currentSubNiches.includes(subNiche);

    let newSubNiches: string[];
    if (isSelected) {
      // Remove if already selected
      newSubNiches = currentSubNiches.filter((s) => s !== subNiche);
    } else if (currentSubNiches.length < 5) {
      // Add if not at max limit
      newSubNiches = [...currentSubNiches, subNiche];
    } else {
      // Don't change if at max limit
      return;
    }

    // Update the form field
    onChange(newSubNiches);

    // Trigger form validation to clear errors
    form.trigger("subNiches");

    // Immediately update pricing section visibility
    setShowPricing(newSubNiches.length > 0);
  };

  // Pricing validation logic (optional)
  const validatePricing = (
    pricing: Record<DurationType, PricingTier>
  ): ValidationError[] => {
    const errors: ValidationError[] = [];
    const durations: DurationType[] = [
      "15sec",
      "30sec",
      "60sec",
      "1-5min",
      "5min+",
    ];

    // Only validate if user has entered pricing data
    const hasPricingData = durations.some((duration) => {
      const tier = pricing[duration];
      return tier && tier.type === "fixed"
        ? tier.amount && tier.amount > 0
        : tier && ((tier.min && tier.min > 0) || (tier.max && tier.max > 0));
    });

    if (!hasPricingData) return errors; // Skip validation if no pricing entered

    for (let i = 1; i < durations.length; i++) {
      const currentDuration = durations[i];
      const previousDuration = durations[i - 1];

      const current = pricing[currentDuration];
      const previous = pricing[previousDuration];

      // Get effective prices for comparison
      const getCurrentPrice = (tier: PricingTier | undefined) => {
        if (!tier) return { min: 0, max: 0 };
        if (tier.type === "fixed")
          return { min: tier.amount || 0, max: tier.amount || 0 };
        return { min: tier.min || 0, max: tier.max || 0 };
      };

      const currentPrices = getCurrentPrice(current);
      const previousPrices = getCurrentPrice(previous);

      // Only validate if both tiers have values
      if (
        (currentPrices.min > 0 || currentPrices.max > 0) &&
        (previousPrices.min > 0 || previousPrices.max > 0)
      ) {
        // Validation: Current tier minimum should be >= previous tier maximum
        if (currentPrices.min < previousPrices.max) {
          const currentLabel = currentDuration;
          const previousLabel = previousDuration;

          if (current.type === "fixed") {
            errors.push({
              field: `pricing.${currentDuration}`,
              message: `${currentLabel} fixed price ($${currentPrices.min}) cannot be less than ${previousLabel} ${previous.type === "fixed" ? "fixed price" : "max price"} ($${previousPrices.max})`,
            });
          } else {
            errors.push({
              field: `pricing.${currentDuration}`,
              message: `${currentLabel} min price ($${currentPrices.min}) cannot be less than ${previousLabel} ${previous.type === "fixed" ? "fixed price" : "max price"} ($${previousPrices.max})`,
            });
          }
        }
      }

      // Validation: For range pricing, min should be < max
      if (
        current &&
        current.type === "range" &&
        current.min &&
        current.max &&
        current.min >= current.max
      ) {
        errors.push({
          field: `pricing.${currentDuration}`,
          message: `${currentDuration} min price must be less than max price`,
        });
      }
    }

    return errors;
  };

  const updatePricing = (
    duration: DurationType,
    updates: Partial<PricingTier>
  ) => {
    const currentPricing = form.getValues("pricing");
    const newPricing = {
      ...currentPricing,
      [duration]: { ...currentPricing[duration], ...updates },
    };

    form.setValue("pricing", newPricing, { shouldValidate: true });

    // Validate pricing after update
    const errors = validatePricing(newPricing);
    setValidationErrors(errors);
  };

  const saveCurrentData = (values: FormValues) => {
    const existingData = JSON.parse(
      localStorage.getItem("creatorOnboardingData") || "{}"
    );
    const updatedData = { ...existingData, ...values };
    localStorage.setItem("creatorOnboardingData", JSON.stringify(updatedData));
  };

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      // Final validation before submit
      const errors = validatePricing(values.pricing);
      setValidationErrors(errors);

      if (errors.length === 0) {
        // Add small delay to show loading animation during localStorage operation
        await new Promise((resolve) => setTimeout(resolve, 300));
        saveCurrentData(values);
        await onNext(values as FormData);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setIsLoading(false);
    }
  };

  const handleFinishLater = () => {
    const currentValues = form.getValues();
    saveCurrentData(currentValues);
    onFinishLater();
  };

  // Helper function to get error for a specific field
  const getFieldError = (field: string): string | undefined => {
    return validationErrors.find((error) => error.field === field)?.message;
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="animate-in fade-in-50 space-y-4 duration-300"
      >
        {/* Name Input */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name *</FormLabel>
              <FormControl>
                <Input placeholder="Enter your full name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Creator Type Selection */}
        <FormField
          control={form.control}
          name="creatorType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Creator Type *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select creator type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {CREATOR_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Niche Selection */}
        <FormField
          control={form.control}
          name="niche"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Your Niche *</FormLabel>
              <FormControl>
                <div className="grid grid-cols-2 gap-2">
                  {NICHE_OPTIONS.map((niche) => (
                    <Button
                      key={niche}
                      type="button"
                      variant={field.value === niche ? "default" : "outline"}
                      className="h-auto justify-start py-2 text-sm"
                      onClick={() => {
                        field.onChange(niche);
                        setCurrentNiche(niche);
                        form.setValue("subNiches", [], {
                          shouldValidate: true,
                          shouldDirty: true,
                        }); // Reset sub-niches when niche changes
                      }}
                      disabled={isLoading}
                    >
                      {niche}
                    </Button>
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Sub-niche Selection */}
        {currentNiche && subcategories.length > 0 && (
          <FormField
            control={form.control}
            name="subNiches"
            render={({ field }) => (
              <FormItem>
                <FormLabel
                  className={field.value.length > 0 ? "text-foreground" : ""}
                >
                  Select Sub-niches ({field.value.length}/5) *
                </FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      {subcategories.map((subNiche) => (
                        <Button
                          key={subNiche}
                          type="button"
                          variant={
                            field.value.includes(subNiche)
                              ? "default"
                              : "outline"
                          }
                          className={`h-auto justify-start py-2 text-sm transition-all ${
                            field.value.includes(subNiche)
                              ? "bg-emerald-500 text-white hover:bg-emerald-600"
                              : "hover:bg-accent"
                          }`}
                          onClick={() =>
                            toggleSubNiche(
                              subNiche,
                              field.value,
                              field.onChange
                            )
                          }
                          disabled={
                            (!field.value.includes(subNiche) &&
                              field.value.length >= 5) ||
                            isLoading
                          }
                        >
                          {field.value.includes(subNiche) && "✓ "}
                          {subNiche}
                        </Button>
                      ))}
                    </div>
                    {field.value.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {field.value.map((subNiche) => (
                          <Badge key={subNiche} variant="secondary">
                            {subNiche}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </FormControl>
                {field.value.length === 0 &&
                  form.formState.errors.subNiches && <FormMessage />}
              </FormItem>
            )}
          />
        )}

        {/* Pricing Section - Only show when sub-niches are selected */}
        {showPricing && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Set Your Pricing (Optional)</Label>
              <p className="text-muted-foreground text-sm">
                Set your rates for different video durations. You can skip this
                and set pricing later.
              </p>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
                <h4 className="mb-1 text-sm font-medium text-blue-800">
                  💡 Pricing Guidelines:
                </h4>
                <ul className="space-y-1 text-xs text-blue-700">
                  <li>
                    • Each tier's minimum price should be ≥ previous tier's
                    maximum price
                  </li>
                  <li>
                    • For range pricing: min price must be less than max price
                  </li>
                  <li>
                    • Example: 15sec: $10-20, 30sec: $20-30, 60sec: $30-50
                  </li>
                </ul>
              </div>
            </div>
            {durations.map((duration) => (
              <Card key={duration} className="p-4">
                <div className="space-y-3">
                  <h4 className="font-medium">{duration} Video</h4>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={
                        form.getValues(`pricing.${duration}.type`) === "fixed"
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        updatePricing(duration, {
                          type: "fixed",
                          min: undefined,
                          max: undefined,
                        })
                      }
                      disabled={isLoading}
                    >
                      Fixed Price
                    </Button>
                    <Button
                      type="button"
                      variant={
                        form.getValues(`pricing.${duration}.type`) === "range"
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        updatePricing(duration, {
                          type: "range",
                          amount: undefined,
                        })
                      }
                      disabled={isLoading}
                    >
                      Price Range
                    </Button>
                  </div>

                  {form.getValues(`pricing.${duration}.type`) === "fixed" && (
                    <div className="space-y-2">
                      <FormLabel>Amount ($)</FormLabel>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter fixed price"
                        value={
                          form.getValues(`pricing.${duration}.amount`) || ""
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (
                            value === "" ||
                            (!isNaN(parseFloat(value)) &&
                              parseFloat(value) >= 0)
                          ) {
                            updatePricing(duration, {
                              amount: value ? parseFloat(value) : undefined,
                            });
                          }
                        }}
                        disabled={isLoading}
                      />
                    </div>
                  )}

                  {form.getValues(`pricing.${duration}.type`) === "range" && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <FormLabel>Min ($)</FormLabel>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Min price"
                          value={
                            form.getValues(`pricing.${duration}.min`) || ""
                          }
                          onChange={(e) => {
                            const value = e.target.value;
                            if (
                              value === "" ||
                              (!isNaN(parseFloat(value)) &&
                                parseFloat(value) >= 0)
                            ) {
                              updatePricing(duration, {
                                min: value ? parseFloat(value) : undefined,
                              });
                            }
                          }}
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <FormLabel>Max ($)</FormLabel>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Max price"
                          value={
                            form.getValues(`pricing.${duration}.max`) || ""
                          }
                          onChange={(e) => {
                            const value = e.target.value;
                            if (
                              value === "" ||
                              (!isNaN(parseFloat(value)) &&
                                parseFloat(value) >= 0)
                            ) {
                              updatePricing(duration, {
                                max: value ? parseFloat(value) : undefined,
                              });
                            }
                          }}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Display validation errors for this duration */}
                {getFieldError(`pricing.${duration}`) && (
                  <div className="mt-2 text-sm text-red-600">
                    {getFieldError(`pricing.${duration}`)}
                  </div>
                )}
              </Card>
            ))}

            {/* General pricing validation errors */}
            {validationErrors.length > 0 && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3">
                <h4 className="mb-2 text-sm font-medium text-red-800">
                  Pricing Validation Errors:
                </h4>
                <ul className="space-y-1 text-sm text-red-700">
                  {validationErrors.map((error, index) => (
                    <li key={index}>• {error.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleFinishLater}
            disabled={isLoading || isNavigating}
          >
            Finish Later
          </Button>
          <Button
            type="submit"
            disabled={isLoading || isNavigating}
          >
            {isLoading || isNavigating ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing...
              </div>
            ) : (
              "Next Step"
            )}
          </Button>
        </div>

        {(!form.formState.isValid || validationErrors.length > 0) && (
          <div className="space-y-1 text-center">
            <p className="text-muted-foreground text-sm">
              Please complete all required fields to continue:
            </p>
            <ul className="text-muted-foreground space-y-1 text-xs">
              {form.formState.errors.name && (
                <li>• {form.formState.errors.name.message}</li>
              )}
              {form.formState.errors.creatorType && (
                <li>• {form.formState.errors.creatorType.message}</li>
              )}
              {form.formState.errors.niche && (
                <li>• {form.formState.errors.niche.message}</li>
              )}
              {form.formState.errors.subNiches && (
                <li>• {form.formState.errors.subNiches.message}</li>
              )}
              {validationErrors.length > 0 && (
                <li>• Fix pricing validation errors above</li>
              )}
            </ul>
          </div>
        )}
      </form>
    </Form>
  );
}
