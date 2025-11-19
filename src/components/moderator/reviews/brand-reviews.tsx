"use client";

import { useCallback, useState } from "react";
import { useMutation, useQuery } from "convex/react";
// import { toast } from "sonner";

import { api } from "../../../../convex/_generated/api";
import { BrandProfileReview } from "../brand-profile-review";
import { ReviewCard } from "../shared/ReviewCard";

interface BrandAdmin {
  userId: string;
  name?: string;
  email?: string;
  role: string;
  phone: string;
  isPrimary: boolean;
}

interface Brand {
  _id: string;
  clerkId: string;
  companyName: string;
  industry: string;
  email: string;
  phone: string;
  website?: string;
  description?: string;
  founded?: string;
  employees?: string;
  revenue?: string;
  verifyStatus: "pending" | "verified" | "rejected";
  socialMedia: {
    facebook: { connected: boolean; accountName?: string };
    instagram: { connected: boolean; accountName?: string };
    twitter: { connected: boolean; accountName?: string };
    linkedin: { connected: boolean; accountName?: string };
  };
  location: {
    address: string;
    city: string;
    country: string;
    province: string;
  };
  documents: {
    panNumber?: string;
    vatNumber?: string;
    companyRegistration?: string;
    registrationNumber?: string;
  };
  adminUsers: BrandAdmin[];
  logo?: string;
  createdAt: number;
  updatedAt: number;
  isOnboardingComplete: boolean;
}

export function BrandReviews() {
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch pending brands
  const pendingBrands = useQuery(api.brands.getPendingBrands);
  
  // Mutations for approval/rejection
  const approveBrand = useMutation(api.brands.approveBrand);
  const rejectBrand = useMutation(api.brands.rejectBrand);

  const handleApproval = useCallback(
    async (brandId: string, action: "approve" | "reject") => {
      if (isProcessing) return;
      
      setIsProcessing(true);
      try {
        if (action === "approve") {
          await approveBrand({ brandId: brandId as any });
          console.log("Brand approved successfully!");
        } else {
          await rejectBrand({ brandId: brandId as any });
          console.log("Brand rejected successfully!");
        }
        setSelectedBrand(null);
      } catch (error) {
        console.error("Error processing brand:", error);
        console.error(`Failed to ${action} brand. Please try again.`);
      } finally {
        setIsProcessing(false);
      }
    },
    [approveBrand, rejectBrand, isProcessing]
  );

  const handleReviewClick = useCallback((brand: Brand) => {
    setSelectedBrand(brand);
  }, []);

  const handleCloseReview = useCallback(() => {
    setSelectedBrand(null);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Brand Reviews
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Review and approve brand profile submissions
        </p>
      </div>

      <div className="grid gap-6">
        {pendingBrands === undefined ? (
          <div className="text-center py-8">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white"></div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Loading brands...</p>
          </div>
        ) : pendingBrands.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">No pending brand reviews</p>
          </div>
        ) : (
          pendingBrands.map((brand) => (
            <ReviewCard
              key={brand._id}
              id={brand._id}
              name={brand.companyName}
              avatar={brand.companyName.charAt(0)}
              primaryInfo={`${brand.industry} • ${brand.employees || 'N/A'} employees • ${brand.revenue || 'N/A'}`}
              secondaryInfo={`${brand.email} • ${brand.phone}`}
              email={`${brand.location.city}, ${brand.location.province}, ${brand.location.country}`}
              additionalInfo={`Submitted ${new Date(brand.createdAt).toLocaleDateString()}`}
              onReview={() => handleReviewClick(brand)}
              onApprove={() => handleApproval(brand._id, "approve")}
              onReject={() => handleApproval(brand._id, "reject")}
              avatarGradient="from-green-400 to-blue-500"
              disabled={isProcessing}
            />
          ))
        )}
      </div>

      {selectedBrand && (
        <BrandProfileReview
          brand={selectedBrand}
          onApprove={(brandId) => handleApproval(brandId, "approve")}
          onReject={(brandId) => handleApproval(brandId, "reject")}
          onClose={handleCloseReview}
        />
      )}
    </div>
  );
}
