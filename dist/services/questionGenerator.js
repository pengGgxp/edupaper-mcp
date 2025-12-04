import { QuestionType } from '../types.js';
export class QuestionGenerator {
    static generateMockQuestions(topic, difficulty, counts) {
        const questions = [];
        // Defaults
        const safeCounts = {
            [QuestionType.SINGLE_CHOICE]: counts?.[QuestionType.SINGLE_CHOICE] ?? 2,
            [QuestionType.MULTIPLE_CHOICE]: counts?.[QuestionType.MULTIPLE_CHOICE] ?? 1,
            [QuestionType.TRUE_FALSE]: counts?.[QuestionType.TRUE_FALSE] ?? 2,
            [QuestionType.FILL_IN_BLANK]: counts?.[QuestionType.FILL_IN_BLANK] ?? 1,
            [QuestionType.SHORT_ANSWER]: counts?.[QuestionType.SHORT_ANSWER] ?? 1,
        };
        // Single Choice
        for (let i = 0; i < safeCounts[QuestionType.SINGLE_CHOICE]; i++) {
            questions.push({
                type: QuestionType.SINGLE_CHOICE,
                content: `关于${topic}的第 ${i + 1} 个基础问题 (单选)`,
                options: [`${topic}选项A`, `${topic}选项B`, `${topic}选项C`, `${topic}选项D`],
                points: 5
            });
        }
        // Multi Choice
        for (let i = 0; i < safeCounts[QuestionType.MULTIPLE_CHOICE]; i++) {
            questions.push({
                type: QuestionType.MULTIPLE_CHOICE,
                content: `关于${topic}的第 ${i + 1} 个复杂问题 (多选)`,
                options: [`${topic}特性1`, `${topic}特性2`, `${topic}错误特性`, `${topic}无关特性`],
                points: 10
            });
        }
        // True/False
        for (let i = 0; i < safeCounts[QuestionType.TRUE_FALSE]; i++) {
            questions.push({
                type: QuestionType.TRUE_FALSE,
                content: `${topic} 是一个非常重要的概念。`,
                points: 2
            });
        }
        // Fill in Blank
        for (let i = 0; i < safeCounts[QuestionType.FILL_IN_BLANK]; i++) {
            questions.push({
                type: QuestionType.FILL_IN_BLANK,
                content: `${topic}的核心特征是 ______ 。`,
                points: 5
            });
        }
        // Short Answer
        for (let i = 0; i < safeCounts[QuestionType.SHORT_ANSWER]; i++) {
            questions.push({
                type: QuestionType.SHORT_ANSWER,
                content: `请简述${topic}的主要应用场景。`,
                points: 20
            });
        }
        return questions;
    }
}
