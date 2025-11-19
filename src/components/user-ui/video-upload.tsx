"use client";

import { useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { Upload, Video, X } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { api } from "@/lib/convex-api";

import { Id } from "../../../convex/_generated/dataModel";

interface VideoUploadProps {
  onUploadComplete?: () => void;
  campaignId?: string;
  campaignName?: string;
  type?: "public" | "campaign";
}

export function VideoUpload({
  onUploadComplete,
  campaignId,
  campaignName,
  type = "public",
}: VideoUploadProps) {
  const { user } = useUser();
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateUploadUrl = useMutation(api.videoFeeds.generateUploadUrl);
  const createVideoFeed = useMutation(api.videoFeeds.createVideoFeed);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type.startsWith("video/")) {
      setFile(selectedFile);
    }
  };

  const getDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        const duration = video.duration;
        const minutes = Math.floor(duration / 60);
        const seconds = Math.floor(duration % 60);
        resolve(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const uploadToConvex = async (file: File) => {
    const uploadUrl = await generateUploadUrl();

    const result = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });

    const { storageId } = await result.json();
    return storageId;
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleUpload = async () => {
    if (!file || !title || !category || !user) return;

    setUploading(true);
    setProgress(10);

    try {
      // Get video duration
      const duration = await getDuration(file);
      setProgress(20);

      // Upload video
      const videoFileId = await uploadToConvex(file);
      setProgress(40);

      // Upload thumbnail if provided
      let thumbnailFileId = undefined;
      let thumbnailUrl = undefined;
      if (thumbnail) {
        thumbnailFileId = await uploadToConvex(thumbnail);
        thumbnailUrl = thumbnailFileId;
        setProgress(60);
      }

      // Get public URL
      const videoUrl = `${process.env.NEXT_PUBLIC_CONVEX_URL}/api/storage/${videoFileId}`;

      // Create video record
      const videoData: any = {
        title,
        description,
        videoFileId,
        thumbnailFileId,
        videoUrl,
        thumbnailUrl,
        duration,
        creatorId: user.id,
        creatorName: user.fullName || user.firstName || user.lastName || user.username || user.emailAddresses?.[0]?.emailAddress?.split('@')[0] || "Unknown",
        creatorAvatar:
          user.firstName?.charAt(0) + user.lastName?.charAt(0) || "U",
        aspectRatio: "9:16",
        category,
        campaignId: campaignId ? (campaignId as Id<"campaigns">) : undefined,
        campaignName,
        type,
      };

      // Only include tags if there are any
      if (tags.length > 0) {
        videoData.tags = tags;
      }

      const videoId = await createVideoFeed(videoData);

      // Trigger transcoding
      fetch("/api/transcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, storageId: videoFileId }),
      }).catch(console.error);

      setProgress(100);

      // Reset form
      setFile(null);
      setTitle("");
      setDescription("");
      setCategory("");

      onUploadComplete?.();
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          {type === "campaign" ? "Upload Campaign Video" : "Upload Video"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File Upload */}
        <div className="space-y-2">
          <Label>Video File *</Label>
          <div className="border-muted-foreground/25 rounded-lg border-2 border-dashed p-6 text-center">
            {file ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Video className="h-10 w-10 text-emerald-600" />
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate font-medium text-gray-900 dark:text-white">
                      {file.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div>
                <Upload className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
                <p className="text-muted-foreground mb-2 text-sm">
                  Click to upload or drag and drop
                </p>
                <Input
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="video-upload"
                />
                <Label
                  htmlFor="video-upload"
                  className="ring-offset-background focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 cursor-pointer items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                >
                  Choose Video File
                </Label>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Supported formats: MP4, MOV, AVI (Max: 100MB)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Thumbnail Upload */}
        <div className="space-y-2">
          <Label>Thumbnail (Optional)</Label>
          <div className="border-muted-foreground/25 rounded-lg border-2 border-dashed p-6 text-center">
            {thumbnail ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={URL.createObjectURL(thumbnail)}
                    alt="Thumbnail preview"
                    width={64}
                    height={64}
                    className="rounded object-cover"
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {thumbnail.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {formatFileSize(thumbnail.size)}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setThumbnail(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div>
                <div className="mb-2 text-4xl">🖼️</div>
                <p className="text-muted-foreground mb-2 text-sm">
                  Upload a custom thumbnail
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file.type.startsWith("image/")) {
                      setThumbnail(file);
                    }
                  }}
                  className="hidden"
                  id="thumbnail-upload"
                />
                <Label
                  htmlFor="thumbnail-upload"
                  className="ring-offset-background focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 cursor-pointer items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                >
                  Choose Image
                </Label>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter video title"
            maxLength={100}
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {title.length}/100 characters
          </p>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter video description"
            rows={4}
            maxLength={500}
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {description.length}/500 characters
          </p>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Category *</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Fashion">Fashion</SelectItem>
              <SelectItem value="Beauty">Beauty</SelectItem>
              <SelectItem value="Tech">Tech</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Lifestyle">Lifestyle</SelectItem>
              <SelectItem value="Travel">Travel</SelectItem>
              <SelectItem value="Gaming">Gaming</SelectItem>
              <SelectItem value="Education">Education</SelectItem>
              <SelectItem value="Music">Music</SelectItem>
              <SelectItem value="Comedy">Comedy</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="mb-2 flex gap-2">
            <Input
              placeholder="Add a tag"
              value={currentTag}
              onChange={(e) => setCurrentTag(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
              className="flex-1"
            />
            <Button onClick={handleAddTag} size="sm" disabled={!currentTag.trim()}>
              Add
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  #{tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Upload Guidelines */}
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
          <CardContent className="p-4">
            <h4 className="mb-2 font-medium text-blue-900 dark:text-blue-100">
              {type === "campaign" ? "Campaign Upload Guidelines" : "Upload Guidelines"}
            </h4>
            <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
              <li>• Videos will be reviewed before going live</li>
              <li>• Ensure content follows {type === "campaign" ? "campaign requirements and " : ""}community guidelines</li>
              <li>• High-quality videos get better engagement</li>
              <li>• Add relevant tags to help users discover your content</li>
              {type === "campaign" && (
                <li>• Your submission will be reviewed by the brand</li>
              )}
            </ul>
          </CardContent>
        </Card>

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <Label>Upload Progress</Label>
            <Progress value={progress} />
          </div>
        )}

        {/* Upload Button */}
        <div className="flex gap-3">
          <Button
            onClick={handleUpload}
            disabled={!file || !title || !category || uploading}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
          >
            {uploading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                {type === "campaign" ? "Submit Campaign Video" : "Upload Video"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
