import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, } from "docx";
import { QuestionType } from "../types.js";
export class DocxGenerator {
    static async generate(title, questions) {
        const children = [];
        // Title
        children.push(new Paragraph({
            text: title,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
        }));
        // Group questions by type for better structure
        const groupedQuestions = this.groupQuestionsByType(questions);
        // Render Sections
        this.addSection(children, "一、名词解释", groupedQuestions[QuestionType.NOUN_EXPLANATION]);
        this.addSection(children, "二、单选题", groupedQuestions[QuestionType.SINGLE_CHOICE]);
        this.addSection(children, "三、多选题", groupedQuestions[QuestionType.MULTIPLE_CHOICE]);
        this.addSection(children, "四、判断题", groupedQuestions[QuestionType.TRUE_FALSE]);
        this.addSection(children, "五、填空题", groupedQuestions[QuestionType.FILL_IN_BLANK]);
        this.addSection(children, "六、简答题", groupedQuestions[QuestionType.SHORT_ANSWER]);
        const doc = new Document({
            sections: [
                {
                    properties: {},
                    children: children,
                },
            ],
        });
        return await Packer.toBuffer(doc);
    }
    static groupQuestionsByType(questions) {
        const groups = {
            [QuestionType.NOUN_EXPLANATION]: [],
            [QuestionType.SINGLE_CHOICE]: [],
            [QuestionType.MULTIPLE_CHOICE]: [],
            [QuestionType.TRUE_FALSE]: [],
            [QuestionType.FILL_IN_BLANK]: [],
            [QuestionType.SHORT_ANSWER]: [],
        };
        questions.forEach((q) => {
            if (groups[q.type]) {
                groups[q.type].push(q);
            }
        });
        return groups;
    }
    static addSection(docChildren, sectionTitle, questions) {
        if (!questions || questions.length === 0)
            return;
        // Section Title
        docChildren.push(new Paragraph({
            text: sectionTitle,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
        }));
        questions.forEach((q, index) => {
            // Question Text
            docChildren.push(new Paragraph({
                children: [
                    new TextRun({
                        text: `${index + 1}. ${q.content}`,
                        bold: true,
                        size: 24, // 12pt
                    }),
                    new TextRun({
                        text: q.points ? ` (${q.points}分)` : "",
                        size: 20,
                        italics: true,
                    }),
                ],
                spacing: { before: 100, after: 100 },
            }));
            // Options or Space based on type
            if (q.type === QuestionType.SINGLE_CHOICE ||
                q.type === QuestionType.MULTIPLE_CHOICE) {
                if (q.options) {
                    q.options.forEach((opt, optIndex) => {
                        const label = String.fromCharCode(65 + optIndex); // A, B, C...
                        docChildren.push(new Paragraph({
                            text: `    ${label}. ${opt}`,
                            spacing: { after: 50 },
                        }));
                    });
                }
            }
            else if (q.type === QuestionType.TRUE_FALSE) {
                docChildren.push(new Paragraph({
                    text: "    (   ) 正确    (   ) 错误",
                    spacing: { after: 50 },
                }));
            }
            else if (q.type === QuestionType.SHORT_ANSWER ||
                q.type === QuestionType.NOUN_EXPLANATION) {
                // Add blank lines for answer
                docChildren.push(new Paragraph({ text: "" }));
                docChildren.push(new Paragraph({ text: "" }));
                docChildren.push(new Paragraph({ text: "" }));
                docChildren.push(new Paragraph({
                    text: "__________________________________________________________________________",
                    spacing: { after: 100 },
                }));
            }
            else if (q.type === QuestionType.FILL_IN_BLANK) {
                // Usually the blank is inside the text, but we can add a line if needed.
                // Assuming the question content already contains blanks like "____".
            }
            docChildren.push(new Paragraph({ text: "" })); // Spacer
        });
    }
}
