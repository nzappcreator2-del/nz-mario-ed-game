import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.Quiz Engine Tests (TDD)", () => {
  beforeEach(() => {
    global.window = {};
    global.Mario = {};

    // โหลดไฟล์ quiz-data.js และ quiz.js ใน context จำลอง
    // หมายเหตุ: ไฟล์เหล่านี้จะยังไม่มีอยู่จริงในขั้นตอนแรกของ TDD (จะได้ล้มเหลวตามระเบียบ)
    try {
      const quizDataCode = fs.readFileSync(
        path.resolve(__dirname, "../quiz-data.js"),
        "utf8"
      );
      const runQuizData = new Function("window", quizDataCode);
      runQuizData(global.window);
    } catch {
      // ปล่อยให้ Error เพื่อทดสอบความล้มเหลว
    }

    try {
      const quizCode = fs.readFileSync(
        path.resolve(__dirname, "../quiz.js"),
        "utf8"
      );
      const runQuiz = new Function("window", quizCode);
      runQuiz(global.window);
    } catch {
      // ปล่อยให้ Error เพื่อทดสอบความล้มเหลว
    }
  });

  it("ควรดึงระดับความยากและคลังคำถามได้ถูกต้อง", () => {
    const QuizEngine = global.window.Mario.QuizEngine;
    expect(QuizEngine).toBeDefined();
    
    const quizData = global.window.Mario.QuizData;
    expect(quizData).toBeDefined();
    expect(quizData.questions).toBeDefined();
  });

  it("ควรสามารถเริ่มสุ่มคำถามตามระดับความยากได้", () => {
    const QuizEngine = global.window.Mario.QuizEngine;
    const engine = new QuizEngine({ difficulty: "easy" });
    
    expect(engine.difficulty).toBe("easy");
    expect(engine.timeLimit).toBe(15);

    const question = engine.getRandomQuestion();
    expect(question).toBeDefined();
    expect(question.question).toBeTypeOf("string");
    expect(question.choices.length).toBe(4);
    expect(question.correctIndex).toBeGreaterThanOrEqual(0);
    expect(question.correctIndex).toBeLessThan(4);
  });

  it("ควรสามารถตอบคำถามและคืนค่าผลลัพธ์ว่าถูกหรือผิดได้", () => {
    const QuizEngine = global.window.Mario.QuizEngine;
    const engine = new QuizEngine({ difficulty: "medium" });
    expect(engine.timeLimit).toBe(12);

    engine.startQuiz();
    expect(engine.currentQuestion).toBeDefined();

    // ข้ามคูลดาวน์เพื่อให้ตอบคำถามได้
    engine.update(0.6);

    const correctAns = engine.currentQuestion.correctIndex;
    
    // ตอบถูก
    const resultCorrect = engine.submitAnswer(correctAns);
    expect(resultCorrect).toBe(true);
    expect(engine.isActive).toBe(false);

    // ตอบผิด
    engine.startQuiz();
    engine.update(0.6);
    const newCorrectAns = engine.currentQuestion.correctIndex;
    const wrongAns = (newCorrectAns + 1) % 4;
    const resultWrong = engine.submitAnswer(wrongAns);
    expect(resultWrong).toBe(false);
    expect(engine.isActive).toBe(false);
  });

  it("ควรไม่สามารถตอบคำถามได้ในช่วงคูลดาวน์และสามารถตอบได้หลังจากคูลดาวน์หมดลง", () => {
    const QuizEngine = global.window.Mario.QuizEngine;
    const engine = new QuizEngine({ difficulty: "easy" });
    engine.startQuiz();
    
    // ในช่วงคูลดาวน์ (cooldown = 0.5)
    const resultDuringCooldown = engine.submitAnswer(engine.currentQuestion.correctIndex);
    expect(resultDuringCooldown).toBeNull();
    expect(engine.isActive).toBe(true); // ควิซยังคงทำงานอยู่

    // รอผ่านไป 0.6 วินาที
    engine.update(0.6);
    expect(engine.cooldown).toBe(0);

    // ตอบคำถามหลังจากหมดคูลดาวน์
    const resultAfterCooldown = engine.submitAnswer(engine.currentQuestion.correctIndex);
    expect(resultAfterCooldown).toBe(true);
    expect(engine.isActive).toBe(false);
  });

  it("ควรมี Timer ทำงานลดลงเมื่อเรียก update และหมดเวลาเมื่อเวลาถึง 0", () => {
    const QuizEngine = global.window.Mario.QuizEngine;
    const engine = new QuizEngine({ difficulty: "hard" });
    expect(engine.timeLimit).toBe(10);

    const timeoutCallback = vi.fn();
    engine.onTimeout = timeoutCallback;

    engine.startQuiz();
    expect(engine.timer).toBe(10);

    engine.update(4.0);
    expect(engine.timer).toBe(6.0);
    expect(timeoutCallback).not.toHaveBeenCalled();

    engine.update(6.0);
    expect(engine.timer).toBe(0.0);
    expect(engine.isActive).toBe(false);
    expect(timeoutCallback).toHaveBeenCalledTimes(1);
  });
});
