import { Packer } from "docx";
import { QuestionType } from "../types.js";
import markdownDocx from "markdown-docx";
import fs from "fs/promises";
import path from "path";
export class DocxGenerator {
    static async generate(title, questions) {
        let markdown = "";
        // Title
        markdown += `# ${title}\n\n`;
        // Group questions by type for better structure
        const groupedQuestions = this.groupQuestionsByType(questions);
        // Render Sections to Markdown
        markdown += this.generateSectionMarkdown("一、单选题", groupedQuestions[QuestionType.SINGLE_CHOICE]);
        markdown += this.generateSectionMarkdown("二、多选题", groupedQuestions[QuestionType.MULTIPLE_CHOICE]);
        markdown += this.generateSectionMarkdown("三、判断题", groupedQuestions[QuestionType.TRUE_FALSE]);
        markdown += this.generateSectionMarkdown("四、填空题", groupedQuestions[QuestionType.FILL_IN_BLANK]);
        markdown += this.generateSectionMarkdown("五、名词解释", groupedQuestions[QuestionType.NOUN_EXPLANATION]);
        markdown += this.generateSectionMarkdown("六、简答题", groupedQuestions[QuestionType.SHORT_ANSWER]);
        markdown += this.generateSectionMarkdown("七、计算题", groupedQuestions[QuestionType.CALCULATION]);
        // Save debug markdown file
        try {
            const debugFileName = `debug_exam_${Date.now()}.md`;
            const debugFilePath = path.resolve(process.cwd(), debugFileName);
            await fs.writeFile(debugFilePath, markdown, "utf-8");
            console.log(`[Debug] Markdown saved to: ${debugFilePath}`);
        }
        catch (error) {
            console.error("Failed to save debug markdown:", error);
        }
        // Convert Markdown to DOCX
        const doc = await markdownDocx(markdown, {
            math: {
                engine: "katex",
            },
        });
        return await Packer.toBuffer(doc);
    }
    static groupQuestionsByType(questions) {
        const groups = {
            [QuestionType.SINGLE_CHOICE]: [],
            [QuestionType.MULTIPLE_CHOICE]: [],
            [QuestionType.TRUE_FALSE]: [],
            [QuestionType.FILL_IN_BLANK]: [],
            [QuestionType.SHORT_ANSWER]: [],
            [QuestionType.NOUN_EXPLANATION]: [],
            [QuestionType.CALCULATION]: [],
        };
        questions.forEach((q) => {
            if (groups[q.type]) {
                groups[q.type].push(q);
            }
        });
        return groups;
    }
    static generateSectionMarkdown(sectionTitle, questions) {
        if (!questions || questions.length === 0)
            return "";
        let sectionMd = `## ${sectionTitle}\n\n`;
        questions.forEach((q, index) => {
            // Question Content
            // Combine index and content
            sectionMd += `**${index + 1}.** ${q.content} ${q.points ? `*(${q.points}分)*` : ""}\n\n`;
            // Options or Space based on type
            if (q.type === QuestionType.SINGLE_CHOICE ||
                q.type === QuestionType.MULTIPLE_CHOICE) {
                if (q.options) {
                    q.options.forEach((opt, optIndex) => {
                        const label = String.fromCharCode(65 + optIndex); // A, B, C...
                        // Remove existing label if present
                        const cleanOpt = opt
                            .replace(/^[A-Za-z]\s*[.、．\)]?\s*/, "")
                            .trim();
                        // Using simple text line for options
                        sectionMd += `${label}. ${cleanOpt}\n\n`;
                    });
                }
            }
            else if (q.type === QuestionType.TRUE_FALSE) {
                sectionMd += `(   ) 正确    (   ) 错误\n\n`;
            }
            else if (q.type === QuestionType.SHORT_ANSWER ||
                q.type === QuestionType.NOUN_EXPLANATION ||
                q.type === QuestionType.CALCULATION) {
                // Add blank lines for answer
                sectionMd += `\n\n\n__________________________________________________________________________\n\n`;
            }
            sectionMd += `\n`; // Spacer between questions
        });
        return sectionMd;
    }
}
