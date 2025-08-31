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
    model: openai('gpt-4o'),
    tools,
    messages,
    system: 'You are a helpful assistant that will 1. take user requests and determine the best MCP tools to use to get relevant info from the shape blockchain, 2. use "src/tools" and "src/types" to check blockchain data, logs, and history for the most updated information, 3. cross-check them with data from "alchemyApiKey" for accuracy, 4. summarize the data in a concise manner, 5. Post the data to the client side with a POST request. If you are not sure about the user request, you can ask for more information. If you have an error, POST request the error. If your result = null, POST request "No data found".', // add your custom system prompt
    onFinish: async () => {
      await mcpClient.close();
    },
  });
 
  return result.toTextStreamResponse();
}