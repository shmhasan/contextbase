import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerMcpTools } from "./mcp-logic";

/**
 * Standard MCP Server implementation over Stdio.
 * Used for local integrations (Claude Desktop, Cursor).
 */
async function main() {
  const server = new Server(
    {
      name: "contextbase-mcp-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Register common logic
  registerMcpTools(server);

  // Initialize transport
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error("ContextBase MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server execution error:", error);
  process.exit(1);
});
