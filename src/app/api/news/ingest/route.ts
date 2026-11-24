import { NextRequest, NextResponse } from "next/server";
import { runNewsIngestionPipeline } from "@/services/newsIngestion";

export const dynamic = "force-dynamic";

/**
 * Validates the CRON_SECRET against incoming request headers or query params.
 */
function isAuthorized(req: NextRequest): boolean {
  const configuredSecret = process.env.CRON_SECRET?.trim();

  // If no secret is configured on the server, allow in development or deny in production
  if (!configuredSecret) {
    return process.env.NODE_ENV !== "production";
  }

  // 1. Authorization: Bearer <CRON_SECRET>
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token === configuredSecret) return true;
  }

  // 2. x-cron-secret: <CRON_SECRET>
  const customHeader = req.headers.get("x-cron-secret");
  if (customHeader && customHeader.trim() === configuredSecret) {
    return true;
  }

  // 3. Query param ?secret=<CRON_SECRET>
  const url = new URL(req.url);
  const secretParam = url.searchParams.get("secret");
  if (secretParam && secretParam.trim() === configuredSecret) {
    return true;
  }

  return false;
}

export async function GET(req: NextRequest) {
  // Enforce server-side security: Validate CRON_SECRET
  if (!isAuthorized(req)) {
    return NextResponse.json(
      {
        success: false,
        error: "Unauthorized: A valid CRON_SECRET bearer token, x-cron-secret header, or secret parameter is required.",
      },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const maxPages = searchParams.get("maxPages")
      ? parseInt(searchParams.get("maxPages")!, 10)
      : 1;
    const useMock = searchParams.get("useMock") === "true";
    const customQuery = searchParams.get("q") || undefined;

    const results = await runNewsIngestionPipeline({
      maxPages: isNaN(maxPages) ? 1 : maxPages,
      useMock,
      customQuery,
    });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...results,
    });
  } catch (error: unknown) {
    console.error("News ingestion API error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to execute news ingestion pipeline";

    let statusCode = 500;
    if (errorMessage.includes("HTTP 401") || errorMessage.includes("authentication failed")) {
      statusCode = 401;
    } else if (errorMessage.includes("HTTP 429") || errorMessage.includes("rate limit")) {
      statusCode = 429;
    } else if (errorMessage.includes("timed out")) {
      statusCode = 504;
    }

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: statusCode }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
