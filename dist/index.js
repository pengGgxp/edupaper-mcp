#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { DocxGenerator } from "./services/docxGenerator.js";
import { QuestionType } from "./types.js";
import { Uploader } from "./services/uploader.js";
const server = new McpServer({
    name: "edupaper-mcp",
    version: "1.0.5",
});
// Define Question Schema for Zod validation
const QuestionSchema = z.object({
    type: z.nativeEnum(QuestionType),
    content: z
        .string()
        .describe("Question content in Markdown format. Support LaTeX math formulas (inline $...$ or block $$...$$)."),
    options: z.array(z.string()).optional(),
    answer: z
        .string()
        .describe("The answer to the question, which will be displayed below the question.")
        .optional(),
    points: z.number().optional(),
});
server.tool("generate_exam_paper", {
    title: z.string().describe("The title of the exam paper"),
    questions: z
        .array(QuestionSchema)
        .describe("Specific questions to include in the exam paper."),
}, async ({ title, questions }) => {
    try {
        const finalQuestions = questions;
        const buffer = await DocxGenerator.generate(title, finalQuestions);
        const fileName = `${title.replace(/\s+/g, "_")}_${Date.now()}.docx`;
        const result = await Uploader.uploadToTmpLink(buffer, fileName);
        return {
            content: [
                {
                    type: "text",
                    text: `Successfully generated exam paper: "${title}"\n\nDownload Link: ${result.downloadLink}\nFile Size: ${result.size} bytes\n\n(Note: This link is valid for 7 days)`,
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: "text",
                    text: `Error generating exam paper: ${error.message}`,
                },
            ],
            isError: true,
        };
    }
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("EduPaper MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
