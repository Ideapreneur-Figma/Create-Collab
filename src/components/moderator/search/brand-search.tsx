import { useCallback, useState } from "react";
import { useQuery } from "convex/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { MessageCircle } from "lucide-react";

import { api } from "@/lib/convex-api";
import { BrandProfileReview } from "../brand-profile-review";
import { MiniChat } from "../mini-chat";
import { SearchHeader } from "../shared";
import { SearchFilters } from "./SearchFilters";
import { useSearchState } from "./useSearchState";

interface Brand {
  _id: string;
  companyName: string;
  industry: string;
  email: string;
  phone: string;
  website?: string;
  description?: string;
  verifyStatus?: string;
  createdAt: number;
  location: {
    address: string;
    city: string;
    country: string;
    province: string;
  };
}

const initialSearchState = {
  searchQuery: "",
  selectedIndustry: "",
  selectedStatus: "",
  showAdvancedSearch: false,
};

const industries = [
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
];

export function BrandSearch() {
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [chatBrand, setChatBrand] = useState<Brand | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const { state, updateState, resetState } = useSearchState({
    storageKey: "brand-search-state",
    initialState: initialSearchState,
  });

  const brands = useQuery(
    api.brands.searchBrands,
    {
      searchQuery: state.searchQuery || undefined,
      industry: state.selectedIndustry || undefined,
      status: state.selectedStatus || undefined,
    }
  ) || [];

  const filteredBrands = brands.filter(brand => {
    const matchesSearch = !state.searchQuery || 
      brand.companyName.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      brand.email.toLowerCase().includes(state.searchQuery.toLowerCase());
    
    const matchesIndustry = !state.selectedIndustry || brand.industry === state.selectedIndustry;
    const matchesStatus = !state.selectedStatus || brand.verifyStatus === state.selectedStatus;
    
    return matchesSearch && matchesIndustry && matchesStatus;
  });

  const handleSearch = useCallback(() => {
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 500);
  }, []);

  const handleViewProfile = useCallback((brand: Brand) => {
    setSelectedBrand(brand);
  }, []);

  const handleCloseProfile = useCallback(() => {
    setSelectedBrand(null);
  }, []);

  const handleChatBrand = useCallback((brand: Brand) => {
    setChatBrand(brand);
  }, []);

  const handleCloseChat = useCallback(() => {
    setChatBrand(null);
  }, []);

  const clearFilters = useCallback(() => {
    resetState();
  }, [resetState]);

  const searchFilters = [
    {
      label: "Industry",
      value: state.selectedIndustry,
      options: [
        { value: "", label: "All Industries" },
        ...industries.map((i) => ({ value: i, label: i })),
      ],
      onChange: (value: string) => updateState({ selectedIndustry: value }),
    },
    {
      label: "Status",
      value: state.selectedStatus,
      options: [
        { value: "", label: "All Status" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "reported", label: "Reported" },
        { value: "rejected", label: "Rejected" },
        { value: "verified", label: "Verified" },
      ],
      onChange: (value: string) => updateState({ selectedStatus: value }),
    },
  ];

  return (
    <div className="space-y-6">
      <SearchHeader
        title="Brand Search"
        icon={<Icon name="building" variant="primary" />}
        showAdvancedSearch={state.showAdvancedSearch}
        onToggleAdvanced={() =>
          updateState({ showAdvancedSearch: !state.showAdvancedSearch })
        }
        onClearFilters={clearFilters}
      />

      <Card className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-700">
        <CardContent className="space-y-4 pt-6">
          <SearchFilters
            searchQuery={state.searchQuery}
            onSearchChange={(query) => updateState({ searchQuery: query })}
            filters={searchFilters}
            additionalInfo={
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Results
                </label>
                <div className="rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  {filteredBrands.length} brands
                </div>
              </div>
            }
          />

          <div className="flex justify-end">
            <Button
              onClick={handleSearch}
              disabled={isSearching}
              className="flex items-center gap-2"
              variant="emerald"
            >
              <Icon name="search" size="sm" />
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Icon name="building" variant="primary" />
            <h3 className="text-lg font-semibold">Search Results</h3>
          </div>
          
          {brands === undefined ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
              <p className="text-gray-600">Loading brands...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredBrands.map((brand) => (
                <BrandListItem
                  key={brand._id}
                  brand={brand}
                  onViewProfile={() => handleViewProfile(brand)}
                  onChat={() => handleChatBrand(brand)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {filteredBrands && filteredBrands.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Icon
              name="search"
              size="2xl"
              variant="muted"
              className="mx-auto mb-4"
            />
            <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-white">
              No brands found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your search criteria or filters.
            </p>
            <Button variant="emerald" onClick={clearFilters}>
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      )}



      {selectedBrand && (
        <BrandProfileReview 
          brand={selectedBrand} 
          onClose={handleCloseProfile}
          onApprove={(brandId) => {
            // Handle brand approval
            console.log('Approving brand:', brandId);
            setSelectedBrand(null);
          }}
          onReject={(brandId) => {
            // Handle brand rejection
            console.log('Rejecting brand:', brandId);
            setSelectedBrand(null);
          }}
        />
      )}

      {chatBrand && (
        <MiniChat
          creatorName={chatBrand.companyName}
          creatorAvatar={chatBrand.companyName.charAt(0)}
          onClose={handleCloseChat}
        />
      )}
    </div>
  );
}

function BrandListItem({ brand, onViewProfile, onChat }: { brand: Brand; onViewProfile: () => void; onChat: () => void }) {
  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold">
              {brand.companyName?.charAt(0) || "B"}
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 dark:text-white">{brand.companyName}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{brand.email}</p>
              {brand.industry && (
                <p className="text-xs text-gray-500">{brand.industry}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {brand.verifyStatus && (
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                brand.verifyStatus === 'verified' ? 'bg-green-100 text-green-800' :
                brand.verifyStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {brand.verifyStatus}
              </span>
            )}
            <Button size="sm" variant="outline" onClick={onChat}>
              <MessageCircle className="h-4 w-4 mr-1" />
              Chat
            </Button>
            <Button size="sm" variant="outline" onClick={onViewProfile}>
              View Profile
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
