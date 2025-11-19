"use client";

import { useState } from "react";

import { useFormContext } from "react-hook-form";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { type CompleteBrandData } from "@/features/brand/schemas";

interface BrandStep2Props {
  onNext: () => Promise<void> | void;
  onBack: () => void;
}

const socialPlatforms = [
  {
    key: "facebook",
    name: "Facebook",
    color: "from-blue-600 to-blue-700",
    icon: "📘",
    description: "Connect your Facebook Business Page",
  },
  {
    key: "instagram",
    name: "Instagram",
    color: "from-pink-500 to-purple-600",
    icon: "📷",
    description: "Connect your Instagram Business Account",
  },
  {
    key: "twitter",
    name: "Twitter/X",
    color: "from-gray-800 to-gray-900",
    icon: "🐦",
    description: "Connect your Twitter Business Account",
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    color: "from-blue-700 to-blue-800",
    icon: "💼",
    description: "Connect your LinkedIn Company Page",
  },
] as const;

function BrandStep2SocialMedia({ onNext, onBack }: BrandStep2Props) {
  const form = useFormContext<CompleteBrandData>();
  const [isLoading, setIsLoading] = useState(false);

  const [socialConnections, setSocialConnections] = useState({
    facebook: {
      connected: form.getValues("socialMedia.facebook.connected"),
      accountName: form.getValues("socialMedia.facebook.accountName"),
    },
    instagram: {
      connected: form.getValues("socialMedia.instagram.connected"),
      accountName: form.getValues("socialMedia.instagram.accountName"),
    },
    twitter: {
      connected: form.getValues("socialMedia.twitter.connected"),
      accountName: form.getValues("socialMedia.twitter.accountName"),
    },
    linkedin: {
      connected: form.getValues("socialMedia.linkedin.connected"),
      accountName: form.getValues("socialMedia.linkedin.accountName"),
    },
  });

  const location = form.watch("location");

  const locationData = {
    Nepal: {
      "Koshi Province": ["Jhapa", "Ilam", "Panchthar"],
      "Bagmati Province": ["Kathmandu", "Lalitpur", "Bhaktapur"],
      "Gandaki Province": ["Kaski", "Syangja", "Parbat"],
    },
    India: {
      Maharashtra: ["Mumbai", "Pune", "Nagpur"],
      Delhi: ["New Delhi", "North Delhi", "South Delhi"],
    },
  };

  const countries = Object.keys(locationData);
  const provinces =
    location.country === "Nepal"
      ? Object.keys(locationData.Nepal)
      : location.country === "India"
        ? Object.keys(locationData.India)
        : [];

  const cities =
    location.country === "Nepal" && location.province
      ? locationData.Nepal[
          location.province as keyof typeof locationData.Nepal
        ] || []
      : location.country === "India" && location.province
        ? locationData.India[
            location.province as keyof typeof locationData.India
          ] || []
        : [];

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      // Validate only the step 2 fields
      const step2Fields = [
        "location.country",
        "location.province",
        "location.city",
        "location.address",
      ] as const;

      const isValid = await form.trigger(step2Fields);

      if (isValid) {
        // Add small delay to show loading animation during localStorage operation
        await new Promise((resolve) => setTimeout(resolve, 300));
        await onNext();
      }
    } catch (error) {
      console.error("Error validating step 2:", error);
      setIsLoading(false);
    }
  };

  const handleSocialConnect = (platform: keyof typeof socialConnections) => {
    const mockAccountNames = {
      facebook: "@YourBrandPage",
      instagram: "@yourbrand",
      twitter: "@YourBrand",
      linkedin: "Your Company",
    };

    const isCurrentlyConnected = socialConnections[platform].connected;
    const newConnectionState = !isCurrentlyConnected;
    const newAccountName = newConnectionState ? mockAccountNames[platform] : "";

    // Update local state
    setSocialConnections((prev) => ({
      ...prev,
      [platform]: {
        connected: newConnectionState,
        accountName: newAccountName,
      },
    }));

    // Update form values
    form.setValue(`socialMedia.${platform}.connected`, newConnectionState);
    form.setValue(`socialMedia.${platform}.accountName`, newAccountName);
  };

  const updateLocation = (field: keyof typeof location, value: string) => {
    // Update form value
    form.setValue(`location.${field}`, value);

    // Reset dependent fields when country or province changes
    if (field === "country") {
      form.setValue("location.province", "");
      form.setValue("location.city", "");
    } else if (field === "province") {
      form.setValue("location.city", "");
    }
  };

  const connectedCount = Object.values(socialConnections).filter(
    (platform) => platform.connected
  ).length;

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <div className="space-y-6">
        {/* Social Media Section */}
        <div className="space-y-4">
          <div className="text-center">
            <Label className="text-base font-medium">
              Connect Social Media
            </Label>
            <p className="text-muted-foreground mt-1 text-sm">
              Connect your brand&apos;s social media accounts via OAuth
              (optional)
            </p>
          </div>

          <div className="grid gap-3">
            {socialPlatforms.map((platform) => {
              const isConnected = socialConnections[platform.key].connected;
              const accountName = socialConnections[platform.key].accountName;

              return (
                <Card
                  key={platform.key}
                  className={`transition-all duration-200 hover:shadow-md ${isConnected ? "border-green-200 bg-green-50" : ""}`}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 rounded-full bg-gradient-to-r ${platform.color} flex items-center justify-center text-lg text-white`}
                      >
                        {platform.icon}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium">{platform.name}</h3>
                        <p className="text-muted-foreground text-xs">
                          {isConnected
                            ? `Connected as ${accountName}`
                            : platform.description}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant={isConnected ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSocialConnect(platform.key)}
                      className={`text-xs ${isConnected ? "bg-green-600 hover:bg-green-700" : ""}`}
                      disabled={isLoading}
                    >
                      {isConnected ? "Connected" : "Connect"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {connectedCount > 0 && (
            <div className="rounded-md border border-green-200 bg-green-50 p-3 text-center">
              <p className="text-sm font-medium text-green-700">
                Great! You&apos;ve connected {connectedCount} social media
                account
                {connectedCount > 1 ? "s" : ""}
              </p>
            </div>
          )}
        </div>

        {/* Location Section */}
        <div className="space-y-4">
          <Label className="text-base font-medium">Business Location *</Label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="location.country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      updateLocation("country", value);
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {location.country && (
              <FormField
                control={form.control}
                name="location.province"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {location.country === "Nepal" ? "Province" : "State"} *
                    </FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        updateLocation("province", value);
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={`Select ${location.country === "Nepal" ? "province" : "state"}`}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {provinces.map((province) => (
                          <SelectItem key={province} value={province}>
                            {province}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {location.province && (
              <FormField
                control={form.control}
                name="location.city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City *</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        updateLocation("city", value);
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="location.address"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Street Address *</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Business Street" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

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
            onClick={onSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing...
              </div>
            ) : (
              "Next"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default BrandStep2SocialMedia;
