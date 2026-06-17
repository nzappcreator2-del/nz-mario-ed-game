import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.GameState Tests (TDD)", () => {
  beforeEach(() => {
    // จำลองสภาพแวดล้อม
    global.window = {};
    global.Mario = {};

    // อ่านและรันไฟล์ gamestate.js ใน context จำลอง
    const code = fs.readFileSync(
      path.resolve(__dirname, "../gamestate.js"),
      "utf8"
    );
    const runInContext = new Function("window", code);
    runInContext(global.window);
  });

  it("ควรมีคลาส GameState และสามารถกำหนดค่าเริ่มต้นได้ถูกต้อง", () => {
    const GameState = global.window.Mario.GameState;
    expect(GameState).toBeDefined();

    const state = new GameState({
      initialTime: 400,
      world: "1-1"
    });

    expect(state.score).toBe(0);
    expect(state.coins).toBe(0);
    expect(state.time).toBe(400);
    expect(state.world).toBe("1-1");
    expect(state.isGameOver).toBe(false);
  });

  it("ควรสะสมคะแนนด้วย addScore ได้อย่างถูกต้อง", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState();
    expect(state.score).toBe(0);

    state.addScore(100);
    expect(state.score).toBe(100);

    state.addScore(200);
    expect(state.score).toBe(300);
  });

  it("ควรสะสมเหรียญด้วย addCoin และมีการอัปเดตคะแนนเพิ่ม (เช่นเก็บเหรียญได้ 200 คะแนน) และรีเซ็ตเมื่อครบ 100 เหรียญ", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState();
    
    // ในมาริโอ้ดั้งเดิม เก็บเหรียญได้ 1 เหรียญจะได้คะแนน 200 คะแนน
    state.addCoin();
    expect(state.coins).toBe(1);
    expect(state.score).toBe(200);

    // จำลองการเก็บเหรียญจนครบ 100 เหรียญ
    state.coins = 99;
    state.addCoin();
    expect(state.coins).toBe(0);
    // เพิ่มชีวิตเสริม (ถ้ามีชีวิตเริ่มต้น)
    expect(state.lives).toBe(4); // ชีวิตเริ่มต้นควรเป็น 3, ครบ 100 จะเพิ่มเป็น 4
  });

  it("ควรลดเวลามาริโอ้ลงตามเวลาจริง (1 วินาทีมาริโอ้ = 1 วินาทีจริง)", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 400 });

    // ผ่านไป 1.0 วินาทีจริง เวลาในมาริโอ้ควรลดลง 1 หน่วย
    state.updateTime(1.0);
    expect(state.time).toBe(399);

    // ผ่านไปอีก 2.0 วินาทีจริง (ลดลงอีก 2 หน่วย)
    state.updateTime(2.0);
    expect(state.time).toBe(397);
  });

  it("ควรเรียก callback onTimeWarning เพียงครั้งเดียวเมื่อเวลาเหลือน้อยกว่าหรือเท่ากับ 10% ของเวลาเริ่มต้น", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 400 }); // 10% ของ 400 คือ 40 วินาที
    
    const warningCallback = vi.fn();
    state.onTimeWarning = warningCallback;

    // ผ่านไป 359 วินาทีจริง เวลาลดลงเหลือ 41 -> ยังไม่เตือน
    state.updateTime(359.0);
    expect(state.time).toBe(41);
    expect(warningCallback).not.toHaveBeenCalled();

    // ผ่านไปอีก 1 วินาทีจริง เวลาลดลงเหลือ 40 -> ต้องเตือน!
    state.updateTime(1.0);
    expect(state.time).toBe(40);
    expect(warningCallback).toHaveBeenCalledTimes(1);

    // ผ่านไปอีก 1 วินาทีจริง เวลาลดลงเหลือ 39 -> ต้องไม่เตือนซ้ำ
    state.updateTime(1.0);
    expect(state.time).toBe(39);
    expect(warningCallback).toHaveBeenCalledTimes(1);
  });

  it("ควรเรียก callback onTimeOut และจบบอร์ดเมื่อเวลาหมด (0)", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 2 });

    const timeoutCallback = vi.fn();
    state.onTimeOut = timeoutCallback;

    // ลดเวลาลง 2 หน่วย (2 วินาทีจริง)
    state.updateTime(2.0);
    expect(state.time).toBe(0);
    expect(timeoutCallback).toHaveBeenCalledTimes(1);
    expect(state.isGameOver).toBe(true);
  });

  it("ควรมีฟังก์ชัน setTimeLimit เพื่อตั้งค่าเวลาเริ่มต้นใหม่และอัปเดตเวลาปัจจุบันได้ถูกต้อง", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 400 });
    
    expect(state.time).toBe(400);
    
    state.setTimeLimit(250);
    expect(state.time).toBe(250);

    // ผ่านไป 1.0 วินาทีจริง เวลาควรลดลงเหลือ 249
    state.updateTime(1.0);
    expect(state.time).toBe(249);
  });

  it("เมื่อใช้ setTimeLimit ตั้งเวลาใหม่ที่มากกว่า 10% ตัวแปร timeWarningTriggered ต้องกลับเป็น false", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 50 }); // 10% คือ 5 วินาที
    state.timeWarningTriggered = true;

    state.setTimeLimit(150); // 10% คือ 15 วินาที
    expect(state.timeWarningTriggered).toBe(false);
  });

  it("เมื่อเวลาหมดจนเป็น isGameOver = true แล้วใช้ setTimeLimit ตั้งเวลาใหม่ที่มากกว่า 0 ตัวแปร isGameOver ต้องกลับมาเป็น false และเวลานับถอยหลังต่อได้", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 2 });
    
    // ลดเวลาจนหมด (2 วินาทีจริง)
    state.updateTime(2.0);
    expect(state.time).toBe(0);
    expect(state.isGameOver).toBe(true);

    // ตั้งเวลาใหม่
    state.setTimeLimit(300);
    expect(state.isGameOver).toBe(false);

    // เวลาต้องนับถอยหลังต่อได้
    state.updateTime(1.0);
    expect(state.time).toBe(299);
  });

  it("เมื่อ isLevelClearing เป็น true การทำงานของ updateTime จะไม่ลดเวลาลง", () => {
    const GameState = global.window.Mario.GameState;
    const state = new GameState({ initialTime: 400 });
    state.isLevelClearing = true;

    state.updateTime(5.0);
    expect(state.time).toBe(400); // เวลาต้องไม่ลดลง
  });
});
