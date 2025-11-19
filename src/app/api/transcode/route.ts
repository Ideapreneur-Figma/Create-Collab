import { NextRequest, NextResponse } from "next/server";

import { exec } from "child_process";

export async function POST(request: NextRequest) {
  try {
    const { videoId, storageId } = await request.json();

    if (!videoId || !storageId) {
      return NextResponse.json(
        { error: "Video ID and storage ID are required" },
        { status: 400 }
      );
    }

    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

    if (!convexUrl) {
      return NextResponse.json(
        { error: "Convex URL not configured" },
        { status: 500 }
      );
    }

    // Run transcoder container with volume mount
    const dockerCmd = `docker run --rm -v "${process.cwd()}/transcoded:/tmp/transcoded" -e VIDEO_ID="${videoId}" -e STORAGE_ID="${storageId}" -e CONVEX_URL="${convexUrl}" video-transcoder`;

    console.log("Starting transcoder with command:", dockerCmd);

    // Run in background and log output
    exec(dockerCmd, (error, stdout, stderr) => {
      if (error) {
        console.error(`[Transcoder] Docker exec error: ${error.message}`);
        console.error("[Transcoder] Docker stderr:", stderr);
        return;
      }
      console.log("[Transcoder] Docker stdout:", stdout);
      if (stderr) {
        console.warn("[Transcoder] Docker stderr:", stderr);
      }
      console.log("[Transcoder] Script finished.");
    });

    return NextResponse.json({ success: true, message: "Transcoding started" });
  } catch (error) {
    console.error("Transcoding API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
