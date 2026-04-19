import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { prisma } from "../lib/prisma";

/**
 * Shared logic for registering MCP tools.
 * This can be consumed by both stdio and SSE transports.
 */
export function registerMcpTools(server: Server) {
  // 1. Define available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "list_projects",
          description: "Lists all active projects in the ContextBase knowledge base.",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
        {
          name: "get_project_docs",
          description: "Lists all document titles and IDs within a specific project.",
          inputSchema: {
            type: "object",
            properties: {
              projectId: { type: "string", description: "The UUID of the project" },
            },
            required: ["projectId"],
          },
        },
        {
          name: "read_document",
          description: "Returns the full Markdown content of a specific document.",
          inputSchema: {
            type: "object",
            properties: {
              documentId: { type: "string", description: "The UUID of the document" },
            },
            required: ["documentId"],
          },
        },
        {
          name: "search_docs",
          description: "Searches for documents across all projects by title or content.",
          inputSchema: {
            type: "object",
            properties: {
              query: { type: "string", description: "Search term" },
            },
            required: ["query"],
          },
        },
      ],
    };
  });

  // 2. Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "list_projects": {
          const projects = await prisma.project.findMany({
            where: { status: "ACTIVE" },
            orderBy: { updatedAt: "desc" },
            select: { id: true, name: true, updatedAt: true },
          });
          return {
            content: [{ type: "text", text: JSON.stringify(projects, null, 2) }],
          };
        }

        case "get_project_docs": {
          const { projectId } = z.object({ projectId: z.string() }).parse(args);
          const docs = await prisma.document.findMany({
            where: { projectId },
            orderBy: { title: "asc" },
            select: { id: true, title: true, updatedAt: true },
          });
          return {
            content: [{ type: "text", text: JSON.stringify(docs, null, 2) }],
          };
        }

        case "read_document": {
          const { documentId } = z.object({ documentId: z.string() }).parse(args);
          const doc = await prisma.document.findUnique({
            where: { id: documentId },
            select: { title: true, content: true },
          });
          if (!doc) {
            return {
              isError: true,
              content: [{ type: "text", text: `Document with ID ${documentId} not found.` }],
            };
          }
          return {
            content: [
              { type: "text", text: `# ${doc.title}\n\n${doc.content}` },
            ],
          };
        }

        case "search_docs": {
          const { query } = z.object({ query: z.string() }).parse(args);
          const docs = await prisma.document.findMany({
            where: {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { content: { contains: query, mode: "insensitive" } },
              ],
            },
            take: 10,
            select: { id: true, title: true, projectId: true },
          });
          return {
            content: [{ type: "text", text: JSON.stringify(docs, null, 2) }],
          };
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        isError: true,
        content: [{ 
          type: "text", 
          text: error instanceof Error ? error.message : String(error) 
        }],
      };
    }
  });
}
