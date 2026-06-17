import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.Player Exit logic tests (TDD)", () => {
  beforeEach(() => {
    // จำลองสภาพแวดล้อม window ให้เป็น global ของ Node เพื่ออ้างอิง setTimeout ได้ถูกต้อง
    global.window = global;
    global.setTimeout = vi.fn();
    global.Mario = {};

    // จำลอง Entity สำหรับใช้ในการสืบทอด
    global.Mario.Entity = function(options) {
      options = options || {};
      this.pos = options.pos ? [options.pos[0], options.pos[1]] : [0, 0];
      this.vel = [0, 0];
      this.acc = [0, 0];
      this.hitbox = options.hitbox || [0, 0, 0, 0];
    };
    global.Mario.Entity.prototype.update = vi.fn();

    // จำลอง Sprite เพื่อไม่ให้ constructor ของ Player พัง
    global.Mario.Sprite = function() {
      this.pos = [0, 0];
      this.size = [16, 16];
      this.update = vi.fn();
      this.render = vi.fn();
    };

    // จำลอง Util เพื่อให้ inherits ทำงานได้
    global.Mario.Util = {
      inherits: (subclass, superclass) => {
        subclass.prototype = Object.create(superclass.prototype);
        subclass.prototype.constructor = subclass;
      }
    };

    // โหลดและรันไฟล์ player.js
    const code = fs.readFileSync(
      path.resolve(__dirname, "../player.js"),
      "utf8"
    );
    const runInContext = new Function("window", "Mario", code);
    runInContext(global.window, global.Mario);
  });

  it("ควรมีคลาส Player และตั้งค่าสถานะเริ่มต้นได้ถูกต้อง", () => {
    const Player = global.Mario.Player || global.window.Mario.Player;
    expect(Player).toBeDefined();

    const player = new Player([10, 20]);
    expect(player.pos).toEqual([10, 20]);
    expect(player.exiting).toBeFalsy();
    expect(player.exitStarted).toBeFalsy();
  });

  it("เมื่อ exiting เป็น true และยังไม่ถึงเป้าหมาย ไม่ควรตั้ง setTimeout", () => {
    const Player = global.Mario.Player || global.window.Mario.Player;
    const player = new Player([50, 100]);
    player.exiting = true;
    player.targetPos = [100, 100];
    player.sprite = { size: [16, 16], update: vi.fn() };
    player.setAnimation = vi.fn();

    // รันการอัปเดต 1 เฟรม
    player.update(0.016, 0);

    expect(global.window.setTimeout).not.toHaveBeenCalled();
    expect(player.exitStarted).toBeFalsy();
  });

  it("เมื่อถึงเป้าหมาย targetPos เป็นครั้งแรก ควรตั้ง callback ใน window.nextLevelCallback และตั้ง exitStarted = true เพียงครั้งเดียว", () => {
    global.window.nextLevelCallback = null;
    const Player = global.Mario.Player || global.window.Mario.Player;
    const player = new Player([100, 100]);
    player.exiting = true;
    player.targetPos = [100, 100];
    player.sprite = { size: [16, 16], update: vi.fn() };
    player.setAnimation = vi.fn();

    // รันเฟรมแรก
    player.update(0.016, 0);
    expect(global.window.nextLevelCallback).toBeTypeOf("function");
    expect(player.exitStarted).toBe(true);

    // รันเฟรมที่สอง (ตำแหน่งเดิมและ exiting ยังคงเป็น true)
    const savedCallback = global.window.nextLevelCallback;
    player.update(0.016, 0);
    expect(global.window.nextLevelCallback).toBe(savedCallback);
  });

  it("เมื่อ player.die() ถูกเรียกชีวิตใน window.gameState ควรลดลง 1 หน่วย", () => {
    // จำลอง window.gameState และฟังก์ชัน/ออบเจกต์เพลงที่จำเป็นในการตาย
    global.window.gameState = {
      lives: 3
    };
    global.window.music = {
      overworld: { pause: vi.fn() },
      underground: { pause: vi.fn() },
      death: { play: vi.fn() }
    };

    const Player = global.Mario.Player || global.window.Mario.Player;
    const player = new Player([10, 20]);
    player.sprite = { pos: [0, 0] }; // จำลอง sprite object สำหรับ die()
    player.noWalk = vi.fn();
    player.noRun = vi.fn();
    player.noJump = vi.fn();

    player.die();

    expect(global.window.gameState.lives).toBe(2);
  });
});
