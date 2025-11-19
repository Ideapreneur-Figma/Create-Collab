"use client";

import { useState } from "react";
import {
  Building,
  CheckCircle,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  X,
  XCircle,
  FileText,
  CreditCard,
  DollarSign,
  Tag,
  UserCheck,
  TrendingUp,
  Calendar,
  Star,
} from "lucide-react";
import { useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";

import { api } from "../../../convex/_generated/api";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { MiniChat } from "./mini-chat";
import { ThemeToggle } from "./theme-toggle";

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

interface BrandProfileReviewProps {
  brand: Brand;
  onApprove: (brandId: string) => void;
  onReject: (brandId: string) => void;
  onClose: () => void;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
  verified: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
} as const;

const getStatusColor = (status: string) =>
  statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";

export function BrandProfileReview({
  brand,
  onApprove,
  onReject,
  onClose,
}: BrandProfileReviewProps) {
  const [showChat, setShowChat] = useState(false);
  const { user } = useUser();
  
  // Fetch brand's logo
  const brandLogo = useQuery(
    api.brands.getBrandLogo,
    { brandId: brand.clerkId }
  );
  
  // Get Clerk user data for fallback avatar
  const clerkUser = useQuery(
    api.users.getUserByClerkIdForModerator,
    { clerkId: brand.clerkId }
  );
  
  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    let filledFields = 0;
    const totalFields = 15;
    
    // Basic info (8 fields)
    if (brand.companyName?.trim()) filledFields++;
    if (brand.email?.trim()) filledFields++;
    if (brand.phone?.trim()) filledFields++;
    if (brand.industry?.trim()) filledFields++;
    if (brand.website?.trim()) filledFields++;
    if (brand.description?.trim()) filledFields++;
    if (brand.founded?.trim()) filledFields++;
    if (brand.employees?.trim()) filledFields++;
    
    // Location (4 fields)
    if (brand.location?.address?.trim()) filledFields++;
    if (brand.location?.city?.trim()) filledFields++;
    if (brand.location?.country?.trim()) filledFields++;
    if (brand.location?.province?.trim()) filledFields++;
    
    // Documents (3 fields)
    if (brand.documents?.panNumber?.trim()) filledFields++;
    if (brand.documents?.vatNumber?.trim()) filledFields++;
    if (brand.documents?.registrationNumber?.trim()) filledFields++;
    
    const percentage = Math.round((filledFields / totalFields) * 100);
    
    return {
      percentage,
      status: percentage >= 90 ? 'Complete' : percentage >= 70 ? 'Good' : percentage >= 50 ? 'Fair' : 'Incomplete',
      color: percentage >= 90 
        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
        : percentage >= 70
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
        : percentage >= 50
        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
        : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
    };
  };
  
  const profileCompletion = calculateProfileCompletion();

  const toggleChat = () => {
    setShowChat(!showChat);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-b from-black/10 via-black/20 to-black/30 p-4 pt-8 backdrop-blur-sm duration-300">
      <div className="animate-in slide-in-from-top-4 relative max-h-[90vh] w-full max-w-7xl scale-100 transform overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 hover:scale-[1.02] dark:border-slate-600 dark:bg-slate-800">
        {/* 3D Depth Effect */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white via-gray-50 to-gray-100 opacity-30 dark:from-slate-800 dark:via-slate-700 dark:to-slate-600"></div>
        <div className="relative z-10">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-lg font-semibold text-white">
                  🏢
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Brand Profile Review: {brand.companyName}
                  </h2>
                  <p className="text-gray-600 dark:text-slate-300">
                    {brand.industry} • {brand.employees || 'N/A'} employees
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative z-30">
                  <ThemeToggle />
                </div>
                <Badge className={getStatusColor(brand.verifyStatus)}>
                  {brand.verifyStatus.charAt(0).toUpperCase() + brand.verifyStatus.slice(1)}
                </Badge>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex items-center gap-2 rounded-xl border-gray-300 bg-gray-100 px-4 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-200 dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                  Close
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Main Content - Left Column */}
              <div className="space-y-6 lg:col-span-2">
                {/* Brand Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Building className="h-5 w-5" />
                      Brand Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-6">
                      {/* Logo and Basic Info */}
                      <div className="flex flex-col items-center gap-3">
                        <Avatar className="h-24 w-24">
                          {brandLogo ? (
                            <AvatarImage src={brandLogo} alt={brand.companyName} />
                          ) : clerkUser?.avatar ? (
                            <AvatarImage src={clerkUser.avatar} alt={brand.companyName} />
                          ) : null}
                          <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-2xl font-bold text-white">
                            {brand.companyName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      {/* Brand Details */}
                      <div className="flex-1 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                            {brand.companyName}
                          </h3>
                          <p className="text-gray-600 dark:text-slate-300">
                            {brand.email}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-700 dark:text-slate-300">
                            {brand.description || 'No description provided'}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                            <div>
                              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                                Phone
                              </label>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {brand.phone}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                            <div>
                              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                                Website
                              </label>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {brand.website || 'Not provided'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                          <span className="text-sm text-gray-600 dark:text-slate-400">
                            {brand.location.address}, {brand.location.city}, {brand.location.province}, {brand.location.country}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                              Industry
                            </label>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {brand.industry}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                              Founded
                            </label>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {brand.founded || 'Not provided'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Company Documents */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <FileText className="h-5 w-5" />
                      Company Documents
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          PAN Number
                        </label>
                        <p className="font-mono text-gray-900 dark:text-white">
                          {brand.documents.panNumber || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          VAT Number
                        </label>
                        <p className="font-mono text-gray-900 dark:text-white">
                          {brand.documents.vatNumber || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          Company Registration
                        </label>
                        <p className="font-mono text-gray-900 dark:text-white">
                          {brand.documents.companyRegistration || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          Registration Number
                        </label>
                        <p className="font-mono text-gray-900 dark:text-white">
                          {brand.documents.registrationNumber || 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Brand Admin Users */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Users className="h-5 w-5" />
                      Brand Admin Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {brand.adminUsers.map((admin, index) => (
                        <div
                          key={admin.userId || index}
                          className="flex items-center gap-3 rounded-lg border p-3 dark:border-slate-600"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                              {admin.name?.charAt(0).toUpperCase() || 'A'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {admin.name || 'Admin User'}
                              </h4>
                              {admin.isPrimary && (
                                <Badge variant="secondary" className="text-xs">
                                  Primary
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {admin.role}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {admin.email || 'No email provided'}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {admin.phone}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Social Media Platforms */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Globe className="h-5 w-5" />
                      Social Media Platforms
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(brand.socialMedia).map(([platform, data]) => (
                        <div
                          key={platform}
                          className={`rounded-lg border p-3 text-center ${
                            data.connected 
                              ? 'border-green-300 bg-green-50 dark:border-green-600 dark:bg-green-900/20' 
                              : 'border-gray-200 bg-gray-50 dark:border-slate-600 dark:bg-slate-700'
                          }`}
                        >
                          <div className="mb-1 text-lg">
                            {platform === 'facebook' && '📘'}
                            {platform === 'instagram' && '📷'}
                            {platform === 'twitter' && '🐦'}
                            {platform === 'linkedin' && '💼'}
                          </div>
                          <div className="text-xs font-medium capitalize text-gray-900 dark:text-white">
                            {platform}
                          </div>
                          <div className={`text-xs ${
                            data.connected ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-slate-400'
                          }`}>
                            {data.connected ? 'Connected' : 'Not Connected'}
                          </div>
                          {data.accountName && (
                            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                              @{data.accountName}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Profile Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Profile Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Completion
                      </span>
                      <Badge className={profileCompletion.color}>
                        {profileCompletion.status} ({profileCompletion.percentage}%)
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Verification
                      </span>
                      <Badge
                        className={brand.verifyStatus === 'verified' ? 'bg-green-600' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'}
                      >
                        {brand.verifyStatus}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Created
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {new Date(brand.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Company Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Company Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Employees
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {brand.employees || 'Not specified'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Revenue
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {brand.revenue || 'Not specified'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Admin Users
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {brand.adminUsers.length}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                      <span className="text-sm text-gray-900 dark:text-white">
                        {brand.phone}
                      </span>
                    </div>
                    {brand.website && (
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {brand.website}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                      <span className="text-sm text-gray-900 dark:text-white">
                        {brand.location.city}, {brand.location.country}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {brand.verifyStatus === "pending" && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Button
                          onClick={() => {
                            try {
                              onApprove(brand._id);
                            } catch {
                              // Handle approval error silently
                            }
                          }}
                          variant="emerald"
                          className="w-full"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve Brand
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => {
                            try {
                              onReject(brand._id);
                            } catch {
                              // Handle rejection error silently
                            }
                          }}
                          className="w-full"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject Brand
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Button */}
      <Button
        className="fixed right-6 bottom-6 h-16 w-16 rounded-full bg-emerald-500 p-0 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-emerald-600"
        onClick={toggleChat}
      >
        <MessageCircle className="h-8 w-8 text-white" />
      </Button>

      {/* Mini Chat Component */}
      {showChat && (
        <MiniChat
          creatorName={brand.companyName}
          creatorAvatar={brand.companyName.charAt(0)}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}
