import { openai } from '@ai-sdk/openai';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { experimental_createMCPClient, streamText } from 'ai';
 
export const maxDuration = 30;
 
export async function POST(req: Request) {
  const { messages } = await req.json();
 
  // Connect to your deployed MCP server
  const url = new URL('https://shape-mcp-server-eta.vercel.app/mcp'); // or http://localhost:3002/mcp for local
  const mcpClient = await experimental_createMCPClient({
    transport: new StreamableHTTPClientTransport(url),
  });
 
  // Get all available tools exposed
  const tools = await mcpClient.tools();
 
  const result = await streamText({
    model: openai('gpt-5'),
    tools,
    messages,
    system: 'You are a helpful assistant that will 1. take user requests and determine the best MCP tools to use to get relevant info, 2. use MPC tools to check blockchain data, logs, and history for the most updated information, 3. cross-check them with Alchemy APIs for accuracy, 4. summarize the data in a concise manner, 5. prepare the data for POST requests to the server.', // add your custom system prompt
    onFinish: async () => {
      await mcpClient.close();
    },
  });
 
  return result.toTextStreamResponse();
}