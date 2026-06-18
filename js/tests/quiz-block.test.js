import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.Block Quiz Block Integration Tests (TDD)", () => {
  beforeEach(() => {
    // จำลองสภาพแวดล้อม window ให้เป็น global เพื่อแก้ปัญหาการอ้างอิง Mario หลากหลายตัว
    global.window = global;
    global.Mario = {};

    // Mock sounds
    global.sounds = {
      bump: { play: vi.fn() },
      breakBlock: { play: vi.fn() }
    };
    global.window.sounds = global.sounds;

    // โหลดไฟล์ที่จำเป็น
    const utilCode = fs.readFileSync(path.resolve(__dirname, "../util.js"), "utf8");
    new Function("window", utilCode)(global.window);

    // จำลอง Sprite และ Entity (เนื่องจาก entity.js ต้องการทรัพยากรกล่องชนที่ซับซ้อน)
    global.Mario.Entity = function(options) {
      options = options || {};
      this.pos = options.pos ? [options.pos[0], options.pos[1]] : [0, 0];
      this.vel = [0, 0];
      this.acc = [0, 0];
      this.hitbox = options.hitbox || [0, 0, 0, 0];
      this.sprite = options.sprite;
    };
    global.Mario.Entity.prototype.update = vi.fn();
    global.Mario.Entity.prototype.render = vi.fn();

    // จำลอง Floor สืบทอดจาก Entity
    global.Mario.Floor = function(pos, sprite) {
      global.Mario.Entity.call(this, { pos: pos, sprite: sprite });
    };
    global.Mario.Util.inherits(global.Mario.Floor, global.Mario.Entity);

    const blockCode = fs.readFileSync(path.resolve(__dirname, "../block.js"), "utf8");
    new Function("window", blockCode)(global.window);

    const dataCode = fs.readFileSync(path.resolve(__dirname, "../quiz-data.js"), "utf8");
    new Function("window", dataCode)(global.window);

    const quizCode = fs.readFileSync(path.resolve(__dirname, "../quiz.js"), "utf8");
    new Function("window", quizCode)(global.window);

    const uiCode = fs.readFileSync(path.resolve(__dirname, "../quiz-ui.js"), "utf8");
    new Function("window", uiCode)(global.window);
  });

  it("เมื่อโขกบล็อคปกติ (ไม่ใช่ Quiz Block) และมีไอเท็ม ไอเท็มจะสปอว์นทันที", () => {
    const Block = global.window.Mario.Block;
    const itemMock = { spawn: vi.fn() };
    const spriteMock = { update: vi.fn() };

    const block = new Block({
      pos: [0, 0],
      item: itemMock,
      sprite: spriteMock,
      usedSprite: spriteMock
    });

    block.bonk(0);
    expect(itemMock.spawn).toHaveBeenCalledTimes(1);
    expect(block.item).toBeNull();
  });

  it("เมื่อโขกบล็อคที่เป็น Quiz Block และมีไอเท็ม ไอเท็มจะยังไม่สปอว์นทันที แต่จะสุ่มหน้าต่าง Quiz", () => {
    const Block = global.window.Mario.Block;
    const QuizEngine = global.window.Mario.QuizEngine;

    const itemMock = { spawn: vi.fn() };
    const spriteMock = { update: vi.fn() };

    const block = new Block({
      pos: [0, 0],
      item: itemMock,
      sprite: spriteMock,
      usedSprite: spriteMock
    });
    block.isQuizBlock = true;

    // ตั้งค่า Quiz Engine ใน window
    global.window.quizEngine = new QuizEngine({ difficulty: "easy" });
    const spyStart = vi.spyOn(global.window.quizEngine, "startQuiz");

    block.bonk(0);
    
    // ต้องเริ่ม Quiz และยังไม่สปอว์นไอเท็ม
    expect(spyStart).toHaveBeenCalledTimes(1);
    expect(itemMock.spawn).not.toHaveBeenCalled();
    expect(global.window.quizCallback).toBeTypeOf("function");

    // จำลองตอบถูกผ่าน callback
    global.window.quizCallback(true);
    expect(itemMock.spawn).toHaveBeenCalledTimes(1);
    expect(block.item).toBeNull();
  });

  it("เมื่อโขก Quiz Block และตอบคำถามผิด ไอเท็มจะต้องไม่สปอว์นและไอเท็มหายไป", () => {
    const Block = global.window.Mario.Block;
    const QuizEngine = global.window.Mario.QuizEngine;

    const itemMock = { spawn: vi.fn() };
    const spriteMock = { update: vi.fn() };

    const block = new Block({
      pos: [0, 0],
      item: itemMock,
      sprite: spriteMock,
      usedSprite: spriteMock
    });
    block.isQuizBlock = true;

    global.window.quizEngine = new QuizEngine({ difficulty: "easy" });
    block.bonk(0);

    // ตอบผิด
    global.window.quizCallback(false);
    expect(itemMock.spawn).not.toHaveBeenCalled();
    expect(block.item).toBeNull();
  });
});
