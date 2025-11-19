"use client";

import { useMutation } from "convex/react";

import { Button } from "@/components/ui/button";

import { api } from "../../convex/_generated/api";

export function AddModeratorButton() {
  const addModerator = useMutation(api.moderators.addDemoModerator);

  const handleAddModerator = async () => {
    try {
      const result = await addModerator({});
      if (result.success) {
        alert("Demo moderator added successfully!");
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("Error adding moderator: " + error);
    }
  };

  return (
    <Button
      onClick={handleAddModerator}
      className="bg-blue-600 hover:bg-blue-700"
    >
      Add Demo Moderator to Database
    </Button>
  );
}
