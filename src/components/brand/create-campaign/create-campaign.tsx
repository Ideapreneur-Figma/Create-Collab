"use client";

import React from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { Calendar, DollarSign, Plus, Target, Users, X } from "lucide-react";
import { useForm } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  type CampaignFormData,
  campaignSchema,
} from "@/features/campaign/schemas";

import { api } from "../../../../convex/_generated/api";

interface CreateCampaignProps {
  brandId: string;
  onClose: () => void;
  onCampaignCreated?: () => void;
}

export function CreateCampaign({
  brandId,
  onClose,
  onCampaignCreated,
}: CreateCampaignProps) {
  const brandData = useQuery(api.brands.getBrandById, {
    brandId: brandId as any,
  });
  const createCampaign = useMutation(api.campaigns.createCampaign);

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      budget: "",
      pricePerCreator: "",
      totalSlots: "",
      validTillDate: "",
      campaignAcceptanceUntil: "",
      videoDeliveryUntil: "",
      rewardTypes: [] as string[],
      requirements: [""],
      deliverables: [""],
    },
  });

  const categories = [
    "Fashion",
    "Technology",
    "Food & Beverage",
    "Beauty & Skincare",
    "Health & Fitness",
    "Travel",
    "Lifestyle",
    "Gaming",
    "Education",
    "Business",
  ];

  const [requirements, setRequirements] = React.useState([""]);
  const [deliverables, setDeliverables] = React.useState([""]);

  const addArrayItem = (field: "requirements" | "deliverables") => {
    if (field === "requirements") {
      setRequirements([...requirements, ""]);
    } else {
      setDeliverables([...deliverables, ""]);
    }
  };

  const removeArrayItem = (
    field: "requirements" | "deliverables",
    index: number
  ) => {
    if (field === "requirements") {
      setRequirements(requirements.filter((_, i) => i !== index));
    } else {
      setDeliverables(deliverables.filter((_, i) => i !== index));
    }
  };

  // Auto-calculate budget fields
  const budget = form.watch("budget");
  const pricePerCreator = form.watch("pricePerCreator");
  const totalSlots = form.watch("totalSlots");

  const filledFields = [budget, pricePerCreator, totalSlots].filter(
    Boolean
  ).length;

  const handleBudgetChange = (field: string, value: string) => {
    form.setValue(field as any, value);

    const currentBudget = field === "budget" ? value : budget;
    const currentPrice = field === "pricePerCreator" ? value : pricePerCreator;
    const currentSlots = field === "totalSlots" ? value : totalSlots;

    const budgetNum = currentBudget ? parseInt(currentBudget) : 0;
    const priceNum = currentPrice ? parseInt(currentPrice) : 0;
    const slotsNum = currentSlots ? parseInt(currentSlots) : 0;

    // Calculate missing field when 2 are filled
    if (budgetNum > 0 && priceNum > 0 && field !== "totalSlots") {
      const calculatedSlots = Math.floor(budgetNum / priceNum);
      form.setValue("totalSlots", calculatedSlots.toString());
    } else if (budgetNum > 0 && slotsNum > 0 && field !== "pricePerCreator") {
      const calculatedPrice = Math.floor(budgetNum / slotsNum);
      form.setValue("pricePerCreator", calculatedPrice.toString());
    } else if (priceNum > 0 && slotsNum > 0 && field !== "budget") {
      const calculatedBudget = priceNum * slotsNum;
      form.setValue("budget", calculatedBudget.toString());
    }
  };

  const onSubmit = async (data: CampaignFormData) => {
    if (!brandData) return;

    try {
      // Get actual form values for arrays
      const formRequirements = requirements
        .map((_, index) => form.getValues(`requirements.${index}`))
        .filter((req) => req?.trim());
      const formDeliverables = deliverables
        .map((_, index) => form.getValues(`deliverables.${index}`))
        .filter((del) => del?.trim());

      await createCampaign({
        title: data.title,
        description: data.description,
        brandId: brandId as any,
        brandName: brandData.companyName,
        brandLogo: brandData.companyName.substring(0, 2).toUpperCase(),
        price: parseInt(data.pricePerCreator),
        currency: "NPR",
        validTillDate: data.validTillDate,
        campaignAcceptanceUntil: data.campaignAcceptanceUntil,
        videoDeliveryUntil: data.videoDeliveryUntil,
        rewardTypes: data.rewardTypes as any,
        totalSlots: parseInt(data.totalSlots),
        category: data.category,
        requirements: formRequirements,
        deliverables: formDeliverables,
      });

      if (onCampaignCreated) {
        onCampaignCreated();
      }
      onClose();
    } catch (error) {
      console.error("Error creating campaign:", error);
    }
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-b from-black/10 via-black/20 to-black/30 p-4 pt-8 backdrop-blur-sm duration-300">
      <div className="animate-in slide-in-from-top-4 relative max-h-[90vh] w-full max-w-4xl scale-100 transform overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 dark:border-slate-600 dark:bg-slate-800">
        <div className="relative z-10">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 text-white">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Create New Campaign
                  </h2>
                  <p className="text-gray-600 dark:text-slate-300">
                    Set up your campaign to find the perfect creators
                  </p>
                  {brandData && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Brand: {brandData.companyName}
                    </p>
                  )}
                </div>
              </div>
              <Button variant="outline" onClick={onClose}>
                <X className="h-4 w-4" />
                Close
              </Button>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Basic Information */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          Basic Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField
                          control={form.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Campaign Title</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter campaign title"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Describe your campaign goals and expectations"
                                  rows={6}
                                  maxLength={5000}
                                  {...field}
                                />
                              </FormControl>
                              <div className="text-right text-xs text-gray-500">
                                {field.value?.length || 0}/5000 characters
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {categories.map((category) => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>

                    {/* Budget & Pricing */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5" />
                          Budget & Pricing
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField
                          control={form.control}
                          name="budget"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Budget (NPR)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="100000"
                                  value={field.value}
                                  onChange={(e) =>
                                    handleBudgetChange("budget", e.target.value)
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="pricePerCreator"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price per Creator (NPR)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="5000"
                                  value={field.value}
                                  onChange={(e) =>
                                    handleBudgetChange(
                                      "pricePerCreator",
                                      e.target.value
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="totalSlots"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Creator Slots</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="10"
                                  value={field.value}
                                  onChange={(e) =>
                                    handleBudgetChange(
                                      "totalSlots",
                                      e.target.value
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="validTillDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Valid Till Date</FormLabel>
                              <FormControl>
                                <DatePicker
                                  date={
                                    field.value
                                      ? new Date(field.value + "T00:00:00")
                                      : undefined
                                  }
                                  onDateChange={(date) => {
                                    if (date) {
                                      const year = date.getFullYear();
                                      const month = String(
                                        date.getMonth() + 1
                                      ).padStart(2, "0");
                                      const day = String(
                                        date.getDate()
                                      ).padStart(2, "0");
                                      field.onChange(`${year}-${month}-${day}`);
                                    } else {
                                      field.onChange("");
                                    }
                                  }}
                                  placeholder="Select campaign end date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="campaignAcceptanceUntil"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Campaign Acceptance Until</FormLabel>
                              <FormControl>
                                <DatePicker
                                  date={
                                    field.value
                                      ? new Date(field.value + "T00:00:00")
                                      : undefined
                                  }
                                  onDateChange={(date) => {
                                    if (date) {
                                      const year = date.getFullYear();
                                      const month = String(
                                        date.getMonth() + 1
                                      ).padStart(2, "0");
                                      const day = String(
                                        date.getDate()
                                      ).padStart(2, "0");
                                      field.onChange(`${year}-${month}-${day}`);
                                    } else {
                                      field.onChange("");
                                    }
                                  }}
                                  placeholder="Select acceptance deadline"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="videoDeliveryUntil"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Video Delivery Until</FormLabel>
                              <FormControl>
                                <DatePicker
                                  date={
                                    field.value
                                      ? new Date(field.value + "T00:00:00")
                                      : undefined
                                  }
                                  onDateChange={(date) => {
                                    if (date) {
                                      const year = date.getFullYear();
                                      const month = String(
                                        date.getMonth() + 1
                                      ).padStart(2, "0");
                                      const day = String(
                                        date.getDate()
                                      ).padStart(2, "0");
                                      field.onChange(`${year}-${month}-${day}`);
                                    } else {
                                      field.onChange("");
                                    }
                                  }}
                                  placeholder="Select delivery deadline"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="rewardTypes"
                          render={() => (
                            <FormItem>
                              <FormLabel>Reward Types</FormLabel>
                              <div className="space-y-2">
                                {["cash", "product", "coupon"].map((type) => (
                                  <FormField
                                    key={type}
                                    control={form.control}
                                    name="rewardTypes"
                                    render={({ field }) => {
                                      return (
                                        <FormItem
                                          key={type}
                                          className="flex flex-row items-start space-y-0 space-x-3"
                                        >
                                          <FormControl>
                                            <input
                                              type="checkbox"
                                              checked={field.value?.includes(
                                                type as any
                                              )}
                                              onChange={(checked) => {
                                                return checked.target.checked
                                                  ? field.onChange([
                                                      ...field.value,
                                                      type,
                                                    ])
                                                  : field.onChange(
                                                      field.value?.filter(
                                                        (value: string) =>
                                                          value !== type
                                                      )
                                                    );
                                              }}
                                              className="h-4 w-4 rounded border-gray-300"
                                            />
                                          </FormControl>
                                          <FormLabel className="text-sm font-normal capitalize">
                                            {type}
                                          </FormLabel>
                                        </FormItem>
                                      );
                                    }}
                                  />
                                ))}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Requirements */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Creator Requirements
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {requirements.map((_, index) => (
                          <div key={index} className="flex gap-2">
                            <FormField
                              control={form.control}
                              name={`requirements.${index}` as const}
                              render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., Minimum 10K followers"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            {requirements.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  removeArrayItem("requirements", index)
                                }
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addArrayItem("requirements")}
                          className="w-full"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Requirement
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Deliverables */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Deliverables
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {deliverables.map((_, index) => (
                          <div key={index} className="flex gap-2">
                            <FormField
                              control={form.control}
                              name={`deliverables.${index}` as const}
                              render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., 1 Instagram Reel"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            {deliverables.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  removeArrayItem("deliverables", index)
                                }
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addArrayItem("deliverables")}
                          className="w-full"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Deliverable
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Preview */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Campaign Preview</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {form.watch("title") && (
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {form.watch("title")}
                              </h4>
                            </div>
                          )}
                          {form.watch("category") && (
                            <Badge variant="outline">
                              {form.watch("category")}
                            </Badge>
                          )}
                          {form.watch("pricePerCreator") && (
                            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                              NPR{" "}
                              {parseInt(
                                form.watch("pricePerCreator") || "0"
                              ).toLocaleString()}
                            </div>
                          )}
                          {form.watch("totalSlots") && (
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {form.watch("totalSlots")} creator slots available
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-4 border-t pt-6">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700"
                    disabled={form.formState.isSubmitting}
                  >
                    {form.formState.isSubmitting
                      ? "Creating..."
                      : "Create Campaign"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
