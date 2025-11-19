import { useCallback, useEffect, useState } from "react";
import { useQuery } from "convex/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";

import { api } from "@/lib/convex-api";
import { CreatorProfileReview } from "../creator-profile-review";
import { MiniChat } from "../mini-chat";
import { SearchHeader } from "../shared";
import { SearchFilters } from "./SearchFilters";
import { useSearchState } from "./useSearchState";

interface Creator {
  _id: string;
  name: string;
  email: string;
  niche?: string;
  verifyStatus?: string;
  createdAt: number;
  location?: any;
  bio?: string;
}

const initialSearchState = {
  searchQuery: "",
  selectedNiche: "",
  selectedStatus: "",
  showAdvancedSearch: false,
};

const niches = [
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
];

export function CreatorSearch() {
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [chatCreator, setChatCreator] = useState<Creator | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const { state, updateState, resetState } = useSearchState({
    storageKey: "creator-search-state",
    initialState: initialSearchState,
  });

  const creators = useQuery(
    api.creators.searchCreators,
    {
      searchQuery: state.searchQuery || undefined,
      niche: state.selectedNiche || undefined,
      status: state.selectedStatus || undefined,
    }
  ) || [];

  const handleSearch = useCallback(() => {
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 500);
  }, []);

  const handleViewProfile = useCallback((creator: Creator) => {
    setSelectedCreator(creator);
  }, []);

  const handleCloseProfile = useCallback(() => {
    setSelectedCreator(null);
  }, []);

  const handleChatCreator = useCallback((creator: Creator) => {
    setChatCreator(creator);
  }, []);

  const handleCloseChat = useCallback(() => {
    setChatCreator(null);
  }, []);



  const clearFilters = useCallback(() => {
    resetState();
  }, [resetState]);

  const filteredCreators = creators.filter(creator => {
    const matchesSearch = !state.searchQuery || 
      creator.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      creator.email.toLowerCase().includes(state.searchQuery.toLowerCase());
    
    const matchesNiche = !state.selectedNiche || creator.niche === state.selectedNiche;
    const matchesStatus = !state.selectedStatus || creator.verifyStatus === state.selectedStatus;
    
    return matchesSearch && matchesNiche && matchesStatus;
  });

  const searchFilters = [
    {
      label: "Niche",
      value: state.selectedNiche,
      options: [
        { value: "", label: "All Niches" },
        ...niches.map((n) => ({ value: n, label: n })),
      ],
      onChange: (value: string) => updateState({ selectedNiche: value }),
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
        title="Creator Search"
        icon={<Icon name="search" variant="primary" />}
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
                  {filteredCreators.length} creators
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

      {/* Results Grid */}
      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Icon name="users" variant="primary" />
            <h3 className="text-lg font-semibold">Search Results</h3>
          </div>
          
          {creators === undefined ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
              <p className="text-gray-600">Loading creators...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredCreators.map((creator) => (
                <CreatorListItem
                  key={creator._id}
                  creator={creator}
                  onViewProfile={() => handleViewProfile(creator)}
                  onChat={() => handleChatCreator(creator)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {filteredCreators && filteredCreators.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Icon
              name="search"
              size="2xl"
              variant="muted"
              className="mx-auto mb-4"
            />
            <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-white">
              No creators found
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



      {selectedCreator && (
        <CreatorProfileReview
          creator={selectedCreator}
          onApprove={(creatorId) => {
            // Handle approve logic here
            console.log('Approving creator:', creatorId);
            handleCloseProfile();
          }}
          onReject={(creatorId) => {
            // Handle reject logic here
            console.log('Rejecting creator:', creatorId);
            handleCloseProfile();
          }}
          onClose={handleCloseProfile}
        />
      )}

      {chatCreator && (
        <MiniChat
          creatorName={chatCreator.name}
          creatorAvatar={chatCreator.name.charAt(0)}
          onClose={handleCloseChat}
        />
      )}
    </div>
  );
}

function CreatorListItem({ creator, onViewProfile, onChat }: { creator: Creator; onViewProfile: () => void; onChat: () => void }) {
  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold">
              {creator.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 dark:text-white">{creator.name}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{creator.email}</p>
              {creator.niche && (
                <p className="text-xs text-gray-500">{creator.niche}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {creator.verifyStatus && (
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                creator.verifyStatus === 'verified' ? 'bg-green-100 text-green-800' :
                creator.verifyStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {creator.verifyStatus}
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
