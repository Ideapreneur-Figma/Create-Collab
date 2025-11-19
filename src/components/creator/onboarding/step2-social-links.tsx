"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "convex/react";
import { Camera, Facebook, Instagram, X, Youtube } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Textarea } from "@/components/ui/textarea";

import {
  type CreatorStep2Data,
  creatorStep2Schema,
} from "@/features/creator/schemas";

import { api } from "../../../../convex/_generated/api";

interface Step2Props {
  initialData?: Partial<CreatorStep2Data>;
  onNext: (data: CreatorStep2Data) => Promise<void> | void;
  onBack: () => void;
}

const socialPlatforms = [
  {
    key: "instagram",
    name: "Instagram",
    color: "from-pink-500 to-purple-600",
    icon: Instagram,
  },
  {
    key: "facebook",
    name: "Facebook",
    color: "from-blue-600 to-blue-700",
    icon: Facebook,
  },
  {
    key: "tiktok",
    name: "TikTok",
    color: "from-gray-800 to-gray-900",
    icon: () => (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.2 8.2 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z" />
      </svg>
    ),
  },
  {
    key: "youtube",
    name: "YouTube",
    color: "from-red-500 to-red-600",
    icon: Youtube,
  },
] as const;

export default function Step2SocialLinks({
  initialData,
  onNext,
  onBack,
}: Step2Props) {
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CreatorStep2Data>({
    resolver: zodResolver(creatorStep2Schema),
    defaultValues: {
      bio: initialData?.bio || "",
      socialPlatforms: initialData?.socialPlatforms || {
        instagram: false,
        facebook: false,
        tiktok: false,
        youtube: false,
      },
    },
  });

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      form.reset({
        bio: initialData.bio || "",
        socialPlatforms: initialData.socialPlatforms || {
          instagram: false,
          facebook: false,
          tiktok: false,
          youtube: false,
        },
      });
    }
  }, [initialData, form]);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileId, setUploadedFileId] = useState<string | null>(null);

  // Get profile picture from Clerk OAuth or uploaded file
  const getProfilePictureUrl = () => {
    if (previewUrl) return previewUrl;
    if (user?.imageUrl) return user.imageUrl;
    return null;
  };

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const watchedSocialPlatforms = form.watch("socialPlatforms");
  const watchedBio = form.watch("bio");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Upload to Convex
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      setUploadedFileId(storageId);
    } catch (error) {
      console.error("File upload failed:", error);
      // Reset preview on error
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setPreviewUrl(null);
    setUploadedFileId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const saveCurrentData = (values: CreatorStep2Data) => {
    const existingData = JSON.parse(
      localStorage.getItem("creatorOnboardingData") || "{}"
    );
    const updatedData = {
      ...existingData,
      ...values,
      profilePictureFileId: uploadedFileId,
    };
    localStorage.setItem("creatorOnboardingData", JSON.stringify(updatedData));
  };

  const handleBack = () => {
    const currentValues = form.getValues();
    saveCurrentData(currentValues);
    onBack();
  };

  async function onSubmit(values: CreatorStep2Data) {
    setIsLoading(true);
    try {
      // Include uploaded file ID in the submission if available
      const submissionData = {
        ...values,
        profilePictureFileId: uploadedFileId,
      };
      // Add small delay to show loading animation during localStorage operation
      await new Promise((resolve) => setTimeout(resolve, 300));
      saveCurrentData(submissionData);
      await onNext(submissionData as CreatorStep2Data);
    } catch (error) {
      console.error("Error saving data:", error);
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="animate-in fade-in-50 space-y-4 duration-300">
          {/* Profile Picture Section */}
          <div className="space-y-3 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                {getProfilePictureUrl() ? (
                  <div className="h-20 w-20 overflow-hidden rounded-full border-4 border-emerald-200 shadow-lg">
                    <Image
                      src={getProfilePictureUrl()!}
                      alt="Profile"
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-dashed border-gray-300 bg-gray-50">
                    <Camera className="h-8 w-8 text-gray-400" />
                  </div>
                )}

                {/* Upload Button */}
                <Label
                  htmlFor="profilePicture"
                  className="absolute -right-1 -bottom-1 cursor-pointer rounded-full bg-emerald-500 p-1.5 shadow-lg transition-colors hover:bg-emerald-600 disabled:opacity-50"
                >
                  {isUploading ? (
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <Camera className="h-3 w-3 text-white" />
                  )}
                </Label>

                {/* Delete Button */}
                {getProfilePictureUrl() && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute -top-1 -left-1 cursor-pointer rounded-full bg-red-500 p-1.5 shadow-lg transition-colors hover:bg-red-600"
                    disabled={isLoading}
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                )}
              </div>
              <div>
                <Label className="text-base font-semibold">
                  Profile Picture
                </Label>
                <p className="text-muted-foreground text-xs">
                  {getProfilePictureUrl()
                    ? "Click camera to change or X to remove"
                    : "Upload a professional photo"}
                </p>
              </div>
            </div>
            <Input
              ref={fileInputRef}
              id="profilePicture"
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={isUploading || isLoading}
              className="hidden"
            />
          </div>

          {/* Bio Section */}
          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio *</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell us about yourself, your content style, and what makes you unique as a creator..."
                    className="min-h-[120px] resize-none"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <p className="text-muted-foreground text-xs">
                  {field.value.length}/1000 characters (minimum 10 characters
                  required)
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Social Platforms Section */}
          <FormField
            control={form.control}
            name="socialPlatforms"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Social Media Platforms *</FormLabel>
                <p className="text-muted-foreground text-sm">
                  Select at least one platform where you create content
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {socialPlatforms.map((platform) => {
                    const IconComponent = platform.icon;
                    const isSelected =
                      watchedSocialPlatforms[
                        platform.key as keyof typeof watchedSocialPlatforms
                      ];

                    return (
                      <Card
                        key={platform.key}
                        className={`transition-all duration-200 ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50 shadow-md"
                            : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                        }`}
                      >
                        <CardContent className="flex items-center space-x-3 p-4">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r ${platform.color}`}
                          >
                            <IconComponent className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium">{platform.name}</h3>
                            <p className="text-muted-foreground text-xs">
                              {isSelected ? "Connected" : "Not connected"}
                            </p>
                          </div>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) => {
                              const currentPlatforms =
                                form.getValues("socialPlatforms");
                              form.setValue(
                                "socialPlatforms",
                                {
                                  ...currentPlatforms,
                                  [platform.key]: checked,
                                },
                                { shouldValidate: true }
                              );
                            }}
                            disabled={isLoading}
                          />
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Connected Platforms Summary */}
          {Object.values(watchedSocialPlatforms).some(Boolean) && (
            <div className="animate-in fade-in-50 rounded-lg bg-emerald-50 p-3 duration-300">
              <h4 className="font-medium text-emerald-800">
                Connected Platforms
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {socialPlatforms
                  .filter(
                    (platform) =>
                      watchedSocialPlatforms[
                        platform.key as keyof typeof watchedSocialPlatforms
                      ]
                  )
                  .map((platform) => (
                    <span
                      key={platform.key}
                      className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700"
                    >
                      {platform.name}
                    </span>
                  ))}
              </div>
            </div>
          )}

          {/* Validation Messages */}
          {(watchedBio.length < 10 ||
            !Object.values(watchedSocialPlatforms).some(Boolean)) && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
              <h4 className="mb-2 text-sm font-medium text-amber-800">
                Complete these requirements:
              </h4>
              <ul className="space-y-1 text-sm text-amber-700">
                {watchedBio.length < 10 && (
                  <li>
                    • Bio must be at least 10 characters ({watchedBio.length}
                    /10)
                  </li>
                )}
                {!Object.values(watchedSocialPlatforms).some(Boolean) && (
                  <li>• Select at least one social media platform</li>
                )}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={isLoading}
            >
              Back
            </Button>
            <Button
              type="submit"
              disabled={
                !form.formState.isValid ||
                watchedBio.length < 10 ||
                !Object.values(watchedSocialPlatforms).some(Boolean) ||
                isLoading
              }
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </div>
              ) : (
                "Next Step"
              )}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
