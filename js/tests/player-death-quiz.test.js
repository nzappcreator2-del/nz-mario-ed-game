import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.Player Death Quiz Integration Tests (TDD)", () => {
  beforeEach(() => {
    global.window = global;
    global.Mario = {};

    // Mock sounds and music
    global.sounds = {
      bump: { play: vi.fn() }
    };
    global.music = {
      overworld: { pause: vi.fn(), play: vi.fn() },
      underground: { pause: vi.fn(), play: vi.fn() },
      death: { play: vi.fn() }
    };
    global.vX = 100;

    // Load util.js
    const utilCode = fs.readFileSync(path.resolve(__dirname, "../util.js"), "utf8");
    new Function("window", utilCode)(global.window);

    // Mock Sprite and Entity
    global.Mario.Entity = function(options) {
      options = options || {};
      this.pos = options.pos ? [options.pos[0], options.pos[1]] : [0, 0];
      this.vel = [0, 0];
      this.acc = [0, 0];
      this.hitbox = options.hitbox || [0, 0, 0, 0];
      this.sprite = options.sprite;
    };
    global.Mario.Entity.prototype.update = vi.fn();

    global.Mario.Sprite = function() {
      this.pos = [0, 0];
      this.size = [16, 16];
    };

    // Load quiz engine files
    const dataCode = fs.readFileSync(path.resolve(__dirname, "../quiz-data.js"), "utf8");
    new Function("window", dataCode)(global.window);

    const quizCode = fs.readFileSync(path.resolve(__dirname, "../quiz.js"), "utf8");
    new Function("window", quizCode)(global.window);

    const uiCode = fs.readFileSync(path.resolve(__dirname, "../quiz-ui.js"), "utf8");
    new Function("window", uiCode)(global.window);

    // Load player.js
    const playerCode = fs.readFileSync(path.resolve(__dirname, "../player.js"), "utf8");
    new Function("window", playerCode)(global.window);

    // Set up mock GameState
    global.window.gameState = {
      lives: 3
    };
  });

  it("เมื่อมี quizEngine และผู้เล่นตอบคำถามช่วยชีวิตถูก ชีวิตต้องไม่ลด และผู้เล่นจะได้เป็นอมตะหรือถูกวาร์ปไปจุดปลอดภัย", () => {
    const Player = global.Mario.Player;
    const QuizEngine = global.Mario.QuizEngine;

    global.window.quizEngine = new QuizEngine({ difficulty: "easy" });
    const player = new Player([150, 200]); // บนดินปกติ

    // โดนดาเมจจนตาย (เช่นชนมอนสเตอร์)
    player.die();

    // ควิซเริ่ม และชีวิตยังไม่ถูกหัก
    expect(global.window.gameState.lives).toBe(3);
    expect(global.window.quizCallback).toBeTypeOf("function");

    // จำลองตอบถูก
    global.window.quizCallback(true);

    // ชีวิตยังเป็น 3 และผู้เล่นได้เป็นอมตะ (invincibility = 120)
    expect(global.window.gameState.lives).toBe(3);
    expect(player.invincibility).toBe(120);
    expect(player.dying).toBeFalsy();
  });

  it("เมื่อตอบคำถามช่วยชีวิตผิด มาริโอ้จะตายจริงๆ ชีวิตลดลง และเล่นเสียงตาย", () => {
    const Player = global.Mario.Player;
    const QuizEngine = global.Mario.QuizEngine;

    global.window.quizEngine = new QuizEngine({ difficulty: "easy" });
    const player = new Player([150, 200]);

    player.die();
    expect(global.window.gameState.lives).toBe(3);

    // จำลองตอบผิด
    global.window.quizCallback(false);

    // ชีวิตต้องถูกหัก และผู้เล่นเปลี่ยนสถานะเป็นกำลังตาย (dying = 2)
    expect(global.window.gameState.lives).toBe(2);
    expect(player.dying).toBe(2);
    expect(global.music.death.play).toHaveBeenCalledTimes(1);
  });

  it("เมื่อผู้เล่นตกเหว (Y >= 240) และตอบคำถามถูก ผู้เล่นจะต้องถูกวาร์ปไปยังแผ่นดินปลอดภัย (Safe Platform) ทางซ้ายตัวแรกเหนือเหว", () => {
    const Player = global.Mario.Player;
    const QuizEngine = global.Mario.QuizEngine;

    // จำลอง level.statics ให้มีบล็อกดินในแถว 13 และ 14 เพื่อเป็นแผ่นดินปลอดภัย
    global.level = {
      statics: []
    };
    for (let i = 0; i < 15; i++) {
      global.level.statics[i] = [];
    }
    
    // วางดินปลอดภัยที่บล็อก X = 6 และ X = 7 (พิกัด X = 96 ถึง 127)
    // สำหรับบล็อก X = 8, 9, 10 เป็นเหว (ไม่มีวัตถุ floor)
    global.level.statics[13][6] = { breakable: false };
    global.level.statics[14][6] = { breakable: false };
    global.level.statics[13][7] = { breakable: false };
    global.level.statics[14][7] = { breakable: false };

    global.window.quizEngine = new QuizEngine({ difficulty: "easy" });
    
    // ผู้เล่นตกเหวที่ตำแหน่ง X = 150 (บล็อก ~9), Y = 250 (ตกเหวแล้ว)
    const player = new Player([150, 250]); 
    global.vX = 90; // viewport อยู่ที่ 90 (บล็อก 5)

    player.die();

    // จำลองตอบถูก
    global.window.quizCallback(true);

    // พิกัด X ของผู้เล่นต้องถูกวาร์ปกลับไปที่ดินปลอดภัยบล็อก X = 7 (พิกัด X = 7 * 16 + 8 = 120)
    // และ Y ต้องอยู่เหนือพื้นดิน (เซ็ต Y = 100)
    expect(player.pos[0]).toBe(120);
    expect(player.pos[1]).toBe(100);
    expect(player.vel[1]).toBe(0);
  });
});
