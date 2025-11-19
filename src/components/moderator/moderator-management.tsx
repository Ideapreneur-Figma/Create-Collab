import { useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { Plus, UserPlus } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { api } from "../../../convex/_generated/api";

export function ModeratorManagement() {
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    role: "moderator",
  });

  const moderatorRole = useQuery(
    api.moderators.getModeratorRole,
    user?.primaryEmailAddress?.emailAddress
      ? { email: user.primaryEmailAddress.emailAddress }
      : "skip"
  );

  const moderators = useQuery(api.moderators.getAllModerators);
  const createModerator = useMutation(api.moderators.createModerator);

  if (moderatorRole !== "admin") {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">🚫</div>
          <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Only admin moderators can access this section.
          </p>
        </div>
      </div>
    );
  }

  const handleCreateModerator = async () => {
    try {
      await createModerator(formData);
      setFormData({ email: "", name: "", role: "moderator" });
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error creating moderator:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Moderator Management
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Manage moderator accounts and permissions
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4" />
              Add Moderator
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Moderator</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="moderator@example.com"
                />
              </div>
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Moderator Name"
                />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateModerator} className="w-full">
                <UserPlus className="mr-2 h-4 w-4" />
                Create Moderator
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {moderators === undefined ? (
          <div className="py-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">Loading moderators...</p>
          </div>
        ) : moderators.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-gray-600">No moderators found</p>
          </div>
        ) : (
          moderators.map((moderator) => (
            <Card
              key={moderator._id}
              className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-700"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-r from-purple-400 to-pink-500 text-white">
                        {moderator.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {moderator.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        {moderator.email}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {moderator.role}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            moderator.isActive
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                          }`}
                        >
                          {moderator.isActive ? "active" : "inactive"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Created:{" "}
                        {new Date(moderator.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
