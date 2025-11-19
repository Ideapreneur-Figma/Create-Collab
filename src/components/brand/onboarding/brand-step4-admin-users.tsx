"use client";

import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { type CompleteBrandData } from "@/features/brand/schemas";

interface BrandStep4Props {
  onSubmit: () => void;
  onBack: () => void;
}

export default function BrandStep4AdminUsers({
  onSubmit,
  onBack,
}: BrandStep4Props) {
  const { user } = useUser();
  const form = useFormContext<CompleteBrandData>();
  const [isLoading, setIsLoading] = useState(false);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "adminUsers",
  });

  // Auto-populate the first user with Clerk auth details
  useEffect(() => {
    if (user && fields.length === 0) {
      append({
        userId: user.id,
        name:
          user.fullName ||
          `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
          "",
        email: user.primaryEmailAddress?.emailAddress || "",
        role: "",
        phone: "",
        isPrimary: true,
      });
    }
  }, [user, fields.length, append]);

  const commonRoles = [
    "CEO",
    "Founder",
    "Managing Director",
    "Marketing Director",
    "Creative Director",
    "Operations Manager",
    "Brand Manager",
    "CMO",
  ];

  const onFormSubmit = async () => {
    setIsLoading(true);
    try {
      // Validate admin users fields
      const adminUsersValid = await form.trigger("adminUsers");

      if (adminUsersValid) {
        // Add small delay to show loading animation during localStorage operation
        await new Promise((resolve) => setTimeout(resolve, 300));
        // onSubmit is already wrapped with handleSubmit from parent, so call it directly
        await onSubmit();
      }
    } catch (error) {
      console.error("Error validating step 4:", error);
      setIsLoading(false);
    }
  };

  const addAdminUser = () => {
    append({
      userId: "",
      name: "",
      email: "",
      role: "",
      phone: "",
      isPrimary: false,
    });
  };

  const removeAdminUser = (index: number) => {
    if (fields.length > 1 && index !== 0) {
      remove(index);
    }
  };

  const setPrimaryUser = (index: number) => {
    fields.forEach((_, i) => {
      form.setValue(`adminUsers.${i}.isPrimary`, i === index);
    });
  };

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <div className="text-center">
        <Label className="text-lg font-medium">Admin Users</Label>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage team members who will have access to your brand account
        </p>
      </div>

      {/* Info about pre-populated user */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-500">
              <svg
                className="h-3 w-3 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-800">
                Account Owner Pre-filled
              </h4>
              <p className="mt-1 text-xs text-blue-700">
                We&apos;ve pre-filled your details as the primary admin. You can
                edit these details or add additional team members.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div className="space-y-4">
          {fields.map((field, index) => {
            const adminUser = form.watch(`adminUsers.${index}`);
            return (
              <Card
                key={field.id}
                className={`p-4 ${index === 0 ? "border-emerald-200 bg-emerald-50" : ""}`}
              >
                <CardContent className="space-y-4 p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-medium">
                        {index === 0
                          ? "Account Owner"
                          : `Admin User ${index + 1}`}
                      </Label>
                      {adminUser?.isPrimary && (
                        <Badge variant="default" className="text-xs">
                          Primary
                        </Badge>
                      )}
                      {index === 0 && (
                        <Badge
                          variant="outline"
                          className="border-emerald-300 bg-emerald-100 text-xs"
                        >
                          You
                        </Badge>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {!adminUser?.isPrimary && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setPrimaryUser(index)}
                          className="h-6 px-2 py-1 text-xs"
                          disabled={isLoading}
                        >
                          Set Primary
                        </Button>
                      )}
                      {fields.length > 1 && index !== 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeAdminUser(index)}
                          className="h-6 px-2 py-1 text-xs text-red-600 hover:text-red-700"
                          disabled={isLoading}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name={`adminUsers.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter full name"
                              className={`h-8 text-sm`}
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`adminUsers.${index}.email`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Enter email address"
                              className={`h-8 text-sm ${index === 0 ? "bg-gray-50" : ""}`}
                              disabled={index === 0 || isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`adminUsers.${index}.role`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="CEO"
                              className="h-8 text-sm"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`adminUsers.${index}.phone`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="+977-9841234567"
                              className="h-8 text-sm"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {commonRoles.map((role) => (
                      <Badge
                        key={role}
                        variant="outline"
                        className={`cursor-pointer text-xs hover:bg-emerald-100 ${isLoading ? "pointer-events-none opacity-50" : ""}`}
                        onClick={() =>
                          !isLoading &&
                          form.setValue(`adminUsers.${index}.role`, role)
                        }
                      >
                        {role}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={addAdminUser}
          className="w-full"
          disabled={isLoading}
        >
          + Add Another Admin User
        </Button>

        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-green-500">
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-medium text-green-800">
                  Ready to Submit
                </h4>
                <p className="mt-1 text-xs text-green-700">
                  Your brand profile is complete! After submission, our team
                  will review your application within 24-48 hours.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onBack}
            disabled={isLoading}
          >
            Back
          </Button>
          <Button
            type="button"
            className="flex-1"
            onClick={onFormSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Submitting...
              </div>
            ) : (
              "Finish"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
