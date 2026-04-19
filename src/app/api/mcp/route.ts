import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { registerMcpTools } from "@/mcp/mcp-logic";
import { NextRequest, NextResponse } from "next/server";

// Keep track of active transports in memory. 
// NOTE: This only works in long-running Node.js environments (like Docker).
// In edge/serverless environments, this would require a distributed state (like Redis).
const activeTransports = new Map<string, SSEServerTransport>();

const server = new Server(
  {
    name: "contextbase-mcp-server-web",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

registerMcpTools(server);

/**
 * MCP SSE Transport Endpoint
 * 
 * GET: Initializes the SSE stream for an agent.
 * POST: Receives messages from the agent.
 */
export async function GET(req: NextRequest) {
  const sessionId = crypto.randomUUID();
  const transport = new SSEServerTransport(`/api/mcp?sessionId=${sessionId}`, {
    // We'll manage the response ourselves to ensure compatibility with App Router
  });

  activeTransports.set(sessionId, transport);

  const responseHeaders = {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
  };

  const stream = new ReadableStream({
    async start(controller) {
      transport.send = async (message) => {
        const data = `data: ${JSON.stringify(message)}\n\n`;
        controller.enqueue(new TextEncoder().encode(data));
      };

      await server.connect(transport);

      req.signal.addEventListener("abort", () => {
        activeTransports.delete(sessionId);
        controller.close();
      });
    },
    cancel() {
      activeTransports.delete(sessionId);
    }
  });

  return new NextResponse(stream, { headers: responseHeaders });
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  const apiKey = req.headers.get("X-MCP-API-KEY");

  // Security check
  if (process.env.MCP_API_KEY && apiKey !== process.env.MCP_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!sessionId || !activeTransports.has(sessionId)) {
    return NextResponse.json({ error: "Unknown session" }, { status: 400 });
  }

  const transport = activeTransports.get(sessionId)!;
  try {
    const body = await req.json();
    await transport.handlePostMessage(req as any, {} as any, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("MCP POST error:", error);
    return NextResponse.json({ error: "Malformed request" }, { status: 400 });
  }
}
