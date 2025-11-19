import { useCallback, useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { api } from "../../../../convex/_generated/api";
import { CreatorProfileReview } from "../creator-profile-review";
import { ReviewCard } from "../shared";

// Component to fetch and display creator avatar
function CreatorReviewCard({ creator, onReview, onApprove, onReject }: {
  creator: any;
  onReview: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  // Fetch creator's profile picture
  const profilePictureUrl = useQuery(
    api.creators.getCreatorProfilePicture,
    { creatorId: creator.clerkId }
  );
  
  // Get Clerk user data for fallback avatar
  const clerkUser = useQuery(
    api.users.getUserByClerkIdForModerator,
    { clerkId: creator.clerkId }
  );
  
  const avatarUrl = profilePictureUrl || clerkUser?.avatar;
  
  return (
    <ReviewCard
      key={creator._id}
      id={creator._id}
      name={creator.name}
      avatar={avatarUrl}
      primaryInfo={`${creator.niche} • ${creator.creatorType}`}
      secondaryInfo={`Submitted ${new Date(creator.createdAt).toLocaleDateString()}`}
      email={creator.email}
      onReview={onReview}
      onApprove={onApprove}
      onReject={onReject}
    />
  );
}

export function CreatorReviews() {
  const [selectedCreator, setSelectedCreator] = useState<any>(null);

  const pendingCreators = useQuery(api.creators.getPendingCreators);

  const approveCreatorMutation = useMutation(api.creators.approveCreator);
  const rejectCreatorMutation = useMutation(api.creators.rejectCreator);

  const handleApproval = useCallback(
    async (creatorId: string, action: "approve" | "reject") => {
      try {
        if (action === "approve") {
          await approveCreatorMutation({ creatorId: creatorId as any });
        } else {
          await rejectCreatorMutation({ creatorId: creatorId as any });
        }
        console.log(`Creator ${creatorId} ${action}d`);
        setSelectedCreator(null);
      } catch (error) {
        console.error(`Failed to ${action} creator:`, error);
      }
    },
    [approveCreatorMutation, rejectCreatorMutation]
  );

  const handleReviewClick = useCallback((creator: any) => {
    setSelectedCreator(creator);
  }, []);

  const handleCloseReview = useCallback(() => {
    setSelectedCreator(null);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Creator Reviews
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Review and approve creator profile submissions
        </p>
      </div>

      <div className="grid gap-6">
        {pendingCreators === undefined ? (
          <div className="py-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">Loading pending creators...</p>
          </div>
        ) : pendingCreators.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-gray-600">No pending creator reviews</p>
          </div>
        ) : (
          pendingCreators.map((creator) => (
            <CreatorReviewCard
              key={creator._id}
              creator={creator}
              onReview={() => handleReviewClick(creator)}
              onApprove={() => handleApproval(creator._id, "approve")}
              onReject={() => handleApproval(creator._id, "reject")}
            />
          ))
        )}
      </div>

      {selectedCreator && (
        <CreatorProfileReview
          creator={selectedCreator}
          onApprove={(creatorId) => handleApproval(creatorId, "approve")}
          onReject={(creatorId) => handleApproval(creatorId, "reject")}
          onClose={handleCloseReview}
        />
      )}
    </div>
  );
}
