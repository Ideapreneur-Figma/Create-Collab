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

import { type CompleteBrandData } from "@/features/brand/schemas";

interface BrandStep3Props {
  onNext: () => Promise<void> | void;
  onBack: () => void;
}

export default function BrandStep3Documents({
  onNext,
  onBack,
}: BrandStep3Props) {
  const form = useFormContext<CompleteBrandData>();
  const [isLoading, setIsLoading] = useState(false);

  const [taxType, setTaxType] = useState<"pan" | "vat">(
    form.getValues("documents.panNumber")
      ? "pan"
      : form.getValues("documents.vatNumber")
        ? "vat"
        : "pan"
  );

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      // Validate only the step 3 fields (documents are optional, so just proceed)
      // Add small delay to show loading animation during localStorage operation
      await new Promise((resolve) => setTimeout(resolve, 300));
      await onNext();
    } catch (error) {
      console.error("Error validating step 3:", error);
      setIsLoading(false);
    }
  };

  const handleTaxTypeChange = (type: "pan" | "vat") => {
    setTaxType(type);
    // Clear the other tax field when switching
    if (type === "pan") {
      form.setValue("documents.vatNumber", "");
    } else {
      form.setValue("documents.panNumber", "");
    }
  };

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <div className="text-center">
        <Label className="text-lg font-medium">Business Documents</Label>
        <p className="text-muted-foreground mt-1 text-sm">
          Provide your business registration and tax documents
        </p>
      </div>

      <div className="space-y-6">
        <div className="grid gap-4">
          {/* Tax Number Selection */}
          <Card className="p-4">
            <CardContent className="space-y-4 p-0">
              <div>
                <Label className="text-sm font-medium">Tax Registration</Label>
                <p className="text-muted-foreground mt-1 text-xs">
                  Choose either PAN or VAT registration (optional)
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={taxType === "pan" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTaxTypeChange("pan")}
                  className="flex-1"
                  disabled={isLoading}
                >
                  PAN Number
                </Button>
                <Button
                  type="button"
                  variant={taxType === "vat" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTaxTypeChange("vat")}
                  className="flex-1"
                  disabled={isLoading}
                >
                  VAT Number
                </Button>
              </div>

              {taxType === "pan" ? (
                <FormField
                  control={form.control}
                  name="documents.panNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>PAN Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="ABCDE1234F"
                          maxLength={10}
                          className="font-mono"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.value.toUpperCase())
                          }
                        />
                      </FormControl>
                      <p className="text-muted-foreground text-xs">
                        Permanent Account Number for tax purposes
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="documents.vatNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>VAT Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="VAT123456789"
                          maxLength={15}
                          className="font-mono"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.value.toUpperCase())
                          }
                        />
                      </FormControl>
                      <p className="text-muted-foreground text-xs">
                        Value Added Tax registration number
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          {/* Company Registration */}
          <Card className="p-4">
            <CardContent className="space-y-3 p-0">
              <FormField
                control={form.control}
                name="documents.companyRegistration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Registration</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="REG123456789"
                        maxLength={20}
                        className="font-mono"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      Official company registration number (optional)
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Business Registration Number - Optional */}
          <Card className="p-4">
            <CardContent className="space-y-3 p-0">
              <FormField
                control={form.control}
                name="documents.registrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Registration Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="COMP001/2024"
                        maxLength={20}
                        className="font-mono"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      Additional business registration (optional)
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>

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
                  Document Verification
                </h4>
                <p className="mt-1 text-xs text-blue-700">
                  All document fields are optional. Provide any relevant
                  business registration numbers.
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
