import { Packer } from "docx";
import { QuestionType } from "../types.js";
import markdownDocx from "markdown-docx";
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
        // try {
        //   const debugFileName = `debug_exam_${Date.now()}.md`;
        //   const debugFilePath = path.resolve(process.cwd(), debugFileName);
        //   await fs.writeFile(debugFilePath, markdown, "utf-8");
        //   console.log(`[Debug] Markdown saved to: ${debugFilePath}`);
        // } catch (error) {
        //   console.error("Failed to save debug markdown:", error);
        // }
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
            // Ensure math delimiters have spaces around them for better parsing
            let content = this.ensureMathDelimitersSpaces(q.content);
            // Move points to a new line if content ends with block math to avoid breaking it
            let pointsText = q.points ? ` *(${q.points}分)*` : "";
            // Check if content ends with block math $$...$$
            // Using a simple check. Regex might be better but this is a heuristic.
            if (content.trim().endsWith("$$")) {
                content += "\n" + pointsText;
            }
            else {
                content += pointsText;
            }
            sectionMd += `**${index + 1}.** ${content}\n\n`;
            // Options or Space based on type
            if (q.type === QuestionType.SINGLE_CHOICE ||
                q.type === QuestionType.MULTIPLE_CHOICE) {
                if (q.options) {
                    q.options.forEach((opt, optIndex) => {
                        const label = String.fromCharCode(65 + optIndex); // A, B, C...
                        // Remove existing label if present
                        let cleanOpt = opt.replace(/^[A-Za-z]\s*[.、．\)]?\s*/, "").trim();
                        // Ensure math delimiters have spaces in options too
                        cleanOpt = this.ensureMathDelimitersSpaces(cleanOpt);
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
            // Add answer if provided
            if (q.answer) {
                const answerContent = this.ensureMathDelimitersSpaces(q.answer);
                sectionMd += `**答案：** ${answerContent}\n\n`;
            }
            sectionMd += `\n`; // Spacer between questions
        });
        return sectionMd;
    }
    static normalizeLatex(text) {
        return text.replace(/\\\\vec/g, "\\vec");
    }
    static ensureMathDelimitersSpaces(text) {
        // 0. Normalize LaTeX commands (e.g. \\vec -> \vec)
        let processed = this.normalizeLatex(text);
        // 1. Replace $$ with a placeholder to protect them
        const BLOCK_MATH_PLACEHOLDER = "___BLOCK_MATH_DD___";
        // Use split/join for replacing all occurrences safely
        processed = text.split("$$").join(BLOCK_MATH_PLACEHOLDER);
        // 2. Handle single $
        // Add space before $ if not present (and not at start)
        processed = processed.replace(/([^\s])\$/g, "$1 $");
        // Add space after $ if not present (and not at end)
        processed = processed.replace(/\$([^\s])/g, "$ $1");
        // 3. Restore $$ from placeholder
        processed = processed.split(BLOCK_MATH_PLACEHOLDER).join("$$");
        // 4. Handle double $$
        // Add space before $$ if not present
        processed = processed.replace(/([^\s])\$\$/g, "$1 $$$$");
        // Add space after $$ if not present
        processed = processed.replace(/\$\$([^\s])/g, "$$$$ $1");
        return processed;
    }
}
