import { completeWithGateway, streamWithGateway } from "@/lib/chat/gateway";
import { handleChatPost } from "@/lib/chat/handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function POST(request: Request) {
  return handleChatPost(request, completeWithGateway, streamWithGateway);
}
