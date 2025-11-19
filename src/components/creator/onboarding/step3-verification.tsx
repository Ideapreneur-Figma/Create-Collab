"use client";

import { useMemo, useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "convex/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

import {
  creatorStep3Schema,
  type CreatorStep3Data,
} from "@/features/creator/schemas";
import { api } from "../../../../convex/_generated/api";

interface Step3Props {
  initialData?: Partial<CreatorStep3Data & { nationalIdFileId?: string; panCardDocumentFileId?: string }>;
  onSubmit: (data: CreatorStep3Data) => Promise<void> | void;
  onBack: () => void;
}

export default function Step3Verification({
  initialData,
  onSubmit,
  onBack,
}: Step3Props) {
  const [isLoading, setIsLoading] = useState(false);
  
  const form = useForm<CreatorStep3Data>({
    resolver: zodResolver(creatorStep3Schema),
    defaultValues: {
      panCard: initialData?.panCard || "",
      phoneNumber: initialData?.phoneNumber || "",
      legalName: initialData?.legalName || "",
      country: initialData?.country || "",
      province: initialData?.province || "",
      district: initialData?.district || "",
      city: initialData?.city || "",
      street: initialData?.street || "",
      zipCode: initialData?.zipCode || "",
      paymentId: initialData?.paymentId || "",
      nationalId: initialData?.nationalId || undefined,
      panCardDocument: initialData?.panCardDocument || undefined,
    },
  });

  const [uploadingFiles, setUploadingFiles] = useState<{
    nationalId: boolean;
    panCardDocument: boolean;
  }>({ nationalId: false, panCardDocument: false });
  const [uploadedFileIds, setUploadedFileIds] = useState<{
    nationalId?: string;
    panCardDocument?: string;
  }>({});

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      form.reset({
        panCard: initialData.panCard || "",
        phoneNumber: initialData.phoneNumber || "",
        legalName: initialData.legalName || "",
        country: initialData.country || "",
        province: initialData.province || "",
        district: initialData.district || "",
        city: initialData.city || "",
        street: initialData.street || "",
        zipCode: initialData.zipCode || "",
        paymentId: initialData.paymentId || "",
        nationalId: initialData.nationalId || undefined,
        panCardDocument: initialData.panCardDocument || undefined,
      });
      
      // Set uploaded file IDs if they exist
      if (initialData.nationalIdFileId || initialData.panCardDocumentFileId) {
        setUploadedFileIds({
          nationalId: initialData.nationalIdFileId,
          panCardDocument: initialData.panCardDocumentFileId,
        });
      }
    }
  }, [initialData, form]);

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const locationData = useMemo(() => ({
    Nepal: {
      "Koshi Province": {
        "Jhapa": ["Mechinagar Municipality", "Birtamod Municipality", "Damak Municipality", "Arjundhara Municipality"],
        "Ilam": ["Ilam Municipality", "Mai Municipality", "Deumai Municipality", "Suryodaya Municipality"],
        "Panchthar": ["Phidim Municipality", "Hilihang Rural Municipality", "Kummayak Rural Municipality", "Yangwarak Rural Municipality"]
      },
      "Bagmati Province": {
        "Kathmandu": ["Kathmandu Metropolitan City", "Kirtipur Municipality", "Madhyapur Thimi Municipality", "Budhanilkantha Municipality"],
        "Lalitpur": ["Lalitpur Metropolitan City", "Mahalaxmi Municipality", "Godawari Municipality", "Bagmati Rural Municipality"],
        "Bhaktapur": ["Bhaktapur Municipality", "Changunarayan Municipality", "Suryabinayak Municipality", "Madhyapur Thimi Municipality"]
      },
      "Gandaki Province": {
        "Kaski": ["Pokhara Metropolitan City", "Annapurna Rural Municipality", "Machhapuchchhre Rural Municipality", "Rupa Rural Municipality"],
        "Syangja": ["Putalibazar Municipality", "Waling Municipality", "Chapakot Municipality", "Galyang Municipality"],
        "Parbat": ["Kushma Municipality", "Phalewas Municipality", "Jaljala Rural Municipality", "Mahashila Rural Municipality"]
      }
    },
    India: {
      Maharashtra: {
        "Mumbai": ["Mumbai City Municipal Corporation", "Bandra-Kurla Complex", "Andheri Municipality", "Borivali Municipality"],
        "Pune": ["Pune Municipal Corporation", "Pimpri-Chinchwad Municipal Corporation", "Baramati Municipality", "Maval Municipality"],
        "Nagpur": ["Nagpur Municipal Corporation", "Kamptee Municipal Council", "Hingna Municipality", "Parseoni Municipality"]
      },
      Delhi: {
        "New Delhi": ["New Delhi Municipal Council", "Connaught Place Municipal Corporation", "India Gate Municipal Area", "Karol Bagh Municipal Corporation"],
        "North Delhi": ["Civil Lines Municipal Corporation", "Model Town Municipal Corporation", "Rohini Municipal Corporation", "Narela Municipal Committee"],
        "South Delhi": ["Lajpat Nagar Municipal Corporation", "Greater Kailash Municipal Corporation", "Saket Municipal Corporation", "Vasant Kunj Municipal Corporation"]
      }
    },
  }), []);

  const watchedCountry = form.watch("country");
  const watchedProvince = form.watch("province");
  const watchedDistrict = form.watch("district");

  const { countries, provinces, districts } = useMemo(() => {
    const countries = Object.keys(locationData);
    
    const provinces = watchedCountry === "Nepal" 
      ? Object.keys(locationData.Nepal)
      : watchedCountry === "India"
        ? Object.keys(locationData.India)
        : [];
    
    const districts = watchedCountry === "Nepal" && watchedProvince
      ? Object.keys(locationData.Nepal[watchedProvince as keyof typeof locationData.Nepal] || {})
      : watchedCountry === "India" && watchedProvince
        ? Object.keys(locationData.India[watchedProvince as keyof typeof locationData.India] || {})
        : [];

    return { countries, provinces, districts };
  }, [locationData, watchedCountry, watchedProvince]);

  const handleCountryChange = (country: string) => {
    form.setValue("country", country);
    form.setValue("province", "");
    form.setValue("district", "");
    form.setValue("city", "");
  };

  const handleProvinceChange = (province: string) => {
    form.setValue("province", province);
    form.setValue("district", "");
    form.setValue("city", "");
  };

  const handleDistrictChange = (district: string) => {
    form.setValue("district", district);
    form.setValue("city", "");
  };

  const municipalities = useMemo(() => {
    if (watchedCountry === "Nepal" && watchedProvince && watchedDistrict) {
      const provinceData = locationData.Nepal[watchedProvince as keyof typeof locationData.Nepal];
      return (provinceData as Record<string, string[]>)?.[watchedDistrict] || [];
    }
    if (watchedCountry === "India" && watchedProvince && watchedDistrict) {
      const provinceData = locationData.India[watchedProvince as keyof typeof locationData.India];
      return (provinceData as Record<string, string[]>)?.[watchedDistrict] || [];
    }
    return [];
  }, [locationData, watchedCountry, watchedProvince, watchedDistrict]);

  const validateAndUploadFile = async (file: File, fieldName: "nationalId" | "panCardDocument") => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

    if (file.size > maxSize) {
      form.setError(fieldName, { message: "File size must be less than 5MB" });
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      form.setError(fieldName, { message: "File must be JPEG, PNG, WebP, or PDF" });
      return;
    }

    form.clearErrors(fieldName);
    form.setValue(fieldName, file);

    // Upload to Convex
    setUploadingFiles(prev => ({ ...prev, [fieldName]: true }));
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      setUploadedFileIds(prev => ({ ...prev, [fieldName]: storageId }));
    } catch (error) {
      console.error(`${fieldName} upload failed:`, error);
      form.setError(fieldName, { message: "File upload failed. Please try again." });
    } finally {
      setUploadingFiles(prev => ({ ...prev, [fieldName]: false }));
    }
  };

  const handleNationalIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndUploadFile(file, "nationalId");
    }
  };

  const handlePanCardUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndUploadFile(file, "panCardDocument");
    }
  };

  const saveCurrentData = () => {
    const currentValues = form.getValues();
    const existingData = JSON.parse(localStorage.getItem("creatorOnboardingData") || "{}");
    const updatedData = {
      ...existingData,
      ...currentValues,
      nationalIdFileId: uploadedFileIds.nationalId,
      panCardDocumentFileId: uploadedFileIds.panCardDocument,
    };
    localStorage.setItem("creatorOnboardingData", JSON.stringify(updatedData));
  };

  const handleBack = () => {
    saveCurrentData();
    onBack();
  };

  async function handleSubmit(values: CreatorStep3Data) {
    setIsLoading(true);
    try {
      const submissionData = {
        ...values,
        nationalIdFileId: uploadedFileIds.nationalId,
        panCardDocumentFileId: uploadedFileIds.panCardDocument,
      };
      // Add small delay to show loading animation during localStorage operation
      await new Promise(resolve => setTimeout(resolve, 300));
      saveCurrentData();
      await onSubmit(submissionData as CreatorStep3Data);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="animate-in fade-in-50 space-y-6 duration-300">
          <div className="text-center">
            <Label className="text-lg">Verification & Tax Information</Label>
            <p className="text-muted-foreground mt-1 text-sm">
              Complete your profile for verification eligibility
            </p>
          </div>

          {/* Legal Information */}
          <Card>
            <CardContent className="space-y-4 p-6">
              <h3 className="font-semibold">Legal Information</h3>
              
              <FormField
                control={form.control}
                name="legalName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Legal Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full legal name" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="panCard"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PAN Card Number *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="123456789" 
                        {...field}
                        maxLength={9}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="9812345678" 
                        {...field}
                        maxLength={10}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card>
            <CardContent className="space-y-4 p-6">
              <h3 className="font-semibold">Address Information</h3>
              
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country *</FormLabel>
                      <Select onValueChange={handleCountryChange} value={field.value} disabled={isLoading}>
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

                <FormField
                  control={form.control}
                  name="province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State/Province *</FormLabel>
                      <Select 
                        onValueChange={handleProvinceChange} 
                        value={field.value}
                        disabled={!watchedCountry || isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select state/province" />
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
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>District *</FormLabel>
                      <Select 
                        onValueChange={handleDistrictChange} 
                        value={field.value}
                        disabled={!watchedProvince || isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select district" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {districts.map((district) => (
                            <SelectItem key={district} value={district}>
                              {district}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Municipality *</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!watchedDistrict || isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select municipality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {municipalities.map((municipality: string) => (
                            <SelectItem key={municipality} value={municipality}>
                              {municipality}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="street"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your street address" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ZIP/Postal Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter ZIP code" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Payment Information */}
          <Card>
            <CardContent className="space-y-4 p-6">
              <h3 className="font-semibold">Payment Information</h3>
              
              <FormField
                control={form.control}
                name="paymentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Khalti/Esewa Wallet ID</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="9812345678" 
                        {...field}
                        maxLength={10}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Document Uploads */}
          <Card>
            <CardContent className="space-y-4 p-6">
              <h3 className="font-semibold">Document Verification</h3>
              
              <FormField
                control={form.control}
                name="nationalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>National ID/Citizenship Upload *</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleNationalIdUpload}
                        disabled={uploadingFiles.nationalId || isLoading}
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      {uploadingFiles.nationalId ? "Uploading..." : 
                       uploadedFileIds.nationalId ? "✓ File uploaded successfully" :
                       "Max file size: 5MB. Supported formats: JPEG, PNG, WebP, PDF"}
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="panCardDocument"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PAN Card Upload *</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handlePanCardUpload}
                        disabled={uploadingFiles.panCardDocument || isLoading}
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      {uploadingFiles.panCardDocument ? "Uploading..." : 
                       uploadedFileIds.panCardDocument ? "✓ File uploaded successfully" :
                       "Max file size: 5MB. Supported formats: JPEG, PNG, WebP, PDF"}
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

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
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Submitting...
                </div>
              ) : "Complete Onboarding"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}