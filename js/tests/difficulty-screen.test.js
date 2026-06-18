import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.DifficultyScreen Tests (TDD)", () => {
  beforeEach(() => {
    global.window = {};
    global.Mario = {};

    try {
      const code = fs.readFileSync(
        path.resolve(__dirname, "../difficulty-screen.js"),
        "utf8"
      );
      const run = new Function("window", code);
      run(global.window);
    } catch {
      // ปล่อยให้ Error ในตอนแรก
    }
  });

  it("ควรมีคลาส DifficultyScreen และมีค่าเริ่มต้นถูกต้อง", () => {
    const DifficultyScreen = global.window.Mario.DifficultyScreen;
    expect(DifficultyScreen).toBeDefined();

    const screen = new DifficultyScreen();
    expect(screen.active).toBe(true);
    expect(screen.selectedIdx).toBe(0);
  });

  it("ควรขยับการเลือกด้วยการกดปุ่ม UP/DOWN และเลือกด้วยปุ่ม ENTER หรือปุ่มยืนยัน", () => {
    const DifficultyScreen = global.window.Mario.DifficultyScreen;
    const selectCallback = vi.fn();
    const screen = new DifficultyScreen({ onSelect: selectCallback });

    // กด DOWN
    screen.handleInput("DOWN");
    expect(screen.selectedIdx).toBe(1); // Medium

    // กด DOWN
    screen.handleInput("DOWN");
    expect(screen.selectedIdx).toBe(2); // Hard

    // กด DOWN อีกรอบ (ควรวนลูปกลับมา 0)
    screen.handleInput("DOWN");
    expect(screen.selectedIdx).toBe(0); // Easy

    // กด UP (ควรวนไป 2)
    screen.handleInput("UP");
    expect(screen.selectedIdx).toBe(2); // Hard

    // ยืนยันคำตอบ
    screen.handleInput("CONFIRM");
    expect(screen.active).toBe(false);
    expect(selectCallback).toHaveBeenCalledWith("hard");
  });

  it("ควรสามารถเลือกได้ด้วยเลข 1, 2, 3 ทันที", () => {
    const DifficultyScreen = global.window.Mario.DifficultyScreen;
    const selectCallback = vi.fn();
    const screen = new DifficultyScreen({ onSelect: selectCallback });

    // กดเลข 2 (Medium)
    screen.handleInput("SELECT_2");
    expect(screen.active).toBe(false);
    expect(selectCallback).toHaveBeenCalledWith("medium");
  });
});
