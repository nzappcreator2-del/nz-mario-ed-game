import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.QuizUI Tests (TDD)", () => {
  beforeEach(() => {
    global.window = {};
    global.Mario = {};

    // โหลดไฟล์ที่จำเป็น
    const dataCode = fs.readFileSync(path.resolve(__dirname, "../quiz-data.js"), "utf8");
    new Function("window", dataCode)(global.window);

    const quizCode = fs.readFileSync(path.resolve(__dirname, "../quiz.js"), "utf8");
    new Function("window", quizCode)(global.window);

    const uiCode = fs.readFileSync(path.resolve(__dirname, "../quiz-ui.js"), "utf8");
    new Function("window", uiCode)(global.window);
  });

  it("ควรมีออบเจกต์ QuizUI และมีเมธอดที่พร้อมใช้งาน", () => {
    const QuizUI = global.window.Mario.QuizUI;
    expect(QuizUI).toBeDefined();
    expect(QuizUI.render).toBeTypeOf("function");
    expect(QuizUI.handleInput).toBeTypeOf("function");
    expect(QuizUI.selectedIdx).toBe(0);
  });

  it("ควรจัดการเลื่อนตัวเลือกและส่งผลตอบคำถามด้วย handleInput", () => {
    const QuizUI = global.window.Mario.QuizUI;
    const QuizEngine = global.window.Mario.QuizEngine;

    const engine = new QuizEngine({ difficulty: "easy" });
    engine.startQuiz();
    const correctIdx = engine.currentQuestion.correctIndex;

    // ข้ามคูลดาวน์
    engine.update(0.6);

    // เลื่อนลง
    QuizUI.selectedIdx = 0;
    QuizUI.handleInput("DOWN", engine);
    expect(QuizUI.selectedIdx).toBe(1);

    // เลื่อนขึ้น
    QuizUI.handleInput("UP", engine);
    expect(QuizUI.selectedIdx).toBe(0);

    // กดเลือกตัวเลขโดยตรง
    const isCorrect1 = QuizUI.handleInput("SELECT_" + (correctIdx + 1), engine);
    expect(isCorrect1).toBe(true);

    // เริ่มควิซใหม่เพื่อทดสอบตอบผิด
    engine.startQuiz();
    engine.update(0.6);
    const wrongIdx = (engine.currentQuestion.correctIndex + 1) % 4;
    const isCorrect2 = QuizUI.handleInput("SELECT_" + (wrongIdx + 1), engine);
    expect(isCorrect2).toBe(false);
  });

  it("ควรละเลยอินพุตทั้งหมดที่ส่งผ่าน handleInput หากยังอยู่ในช่วงคูลดาวน์", () => {
    const QuizUI = global.window.Mario.QuizUI;
    const QuizEngine = global.window.Mario.QuizEngine;

    const engine = new QuizEngine({ difficulty: "easy" });
    engine.startQuiz();

    QuizUI.selectedIdx = 0;
    
    // ทดสอบเลื่อน ในช่วงคูลดาวน์ ไม่ควรเปลี่ยน selectedIdx
    const scrollResult = QuizUI.handleInput("DOWN", engine);
    expect(scrollResult).toBeNull();
    expect(QuizUI.selectedIdx).toBe(0); // ไม่เปลี่ยนตำแหน่งเพราะติดคูลดาวน์

    // ทดสอบยืนยันคำตอบในช่วงคูลดาวน์
    const confirmResult = QuizUI.handleInput("CONFIRM", engine);
    expect(confirmResult).toBeNull();
    expect(engine.isActive).toBe(true); // ควิซยังทำงานอยู่
  });
});
