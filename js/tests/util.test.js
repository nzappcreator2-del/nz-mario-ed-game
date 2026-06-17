import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.Util HUD Formatting Tests", () => {
  beforeEach(() => {
    // จำลองสภาพแวดล้อมเบราว์เซอร์อย่างง่าย (window.Mario)
    global.window = {};
    global.Mario = {};

    // อ่านและรันไฟล์ util.js ใน context ปัจจุบัน
    const utilCode = fs.readFileSync(
      path.resolve(__dirname, "../util.js"),
      "utf8"
    );
    // รันโค้ดด้วย Function wrapper เพื่อจำลอง global window
    const runInContext = new Function("window", utilCode);
    runInContext(global.window);
  });

  it("ควรมีฟังก์ชัน Util.inherits และทำงานสืบทอดคุณสมบัติได้ถูกต้อง", () => {
    const Util = global.window.Mario.Util;
    expect(Util).toBeDefined();
    expect(Util.inherits).toBeDefined();

    function Parent() {
      this.parentProp = true;
    }
    Parent.prototype.sayHello = function() {
      return "สวัสดี";
    };

    function Child() {
      Parent.call(this);
    }
    Util.inherits(Child, Parent);

    const child = new Child();
    expect(child.parentProp).toBe(true);
    expect(child.sayHello()).toBe("สวัสดี");
  });

  it("ควรมีฟังก์ชัน Util.formatScore และแปลงคะแนนเป็น 6 หลักได้ถูกต้อง", () => {
    const Util = global.window.Mario.Util;
    expect(Util.formatScore).toBeDefined();
    expect(Util.formatScore(0)).toBe("000000");
    expect(Util.formatScore(150)).toBe("000150");
    expect(Util.formatScore(999999)).toBe("999999");
    expect(Util.formatScore(1234567)).toBe("123456"); // ตัดเอาแค่ 6 หลักสูงสุดหรือคืนค่าที่สมเหตุสมผล
  });

  it("ควรมีฟังก์ชัน Util.formatTime และแปลงเวลาที่เหลือเป็น 3 หลักได้ถูกต้อง", () => {
    const Util = global.window.Mario.Util;
    expect(Util.formatTime).toBeDefined();
    expect(Util.formatTime(400)).toBe("400");
    expect(Util.formatTime(99.4)).toBe("099");
    expect(Util.formatTime(5)).toBe("005");
    expect(Util.formatTime(0)).toBe("000");
  });

  it("ควรมีฟังก์ชัน Util.formatCoins และแปลงจำนวนเหรียญเป็น 2 หลักได้ถูกต้อง", () => {
    const Util = global.window.Mario.Util;
    expect(Util.formatCoins).toBeDefined();
    expect(Util.formatCoins(0)).toBe("00");
    expect(Util.formatCoins(8)).toBe("08");
    expect(Util.formatCoins(99)).toBe("99");
  });
});
