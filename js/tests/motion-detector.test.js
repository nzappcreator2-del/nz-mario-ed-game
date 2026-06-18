import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Mario.MotionDetector Unit Tests (TDD)", () => {
  beforeEach(() => {
    // จำลองสภาพแวดล้อม window และ Mario namespace
    global.window = global;
    global.Mario = {};

    // โหลดโค้ดของ motion-detector.js เข้ามาทำงาน
    const detectorCode = fs.readFileSync(path.resolve(__dirname, "../motion-detector.js"), "utf8");
    new Function("window", detectorCode)(global.window);
  });

  it("ควรสร้างออบเจกต์ MotionDetector และค่าเริ่มต้นทำงานได้ถูกต้อง", () => {
    const MotionDetector = global.Mario.MotionDetector;
    expect(MotionDetector).toBeDefined();

    const detector = new MotionDetector();
    expect(detector.isEnabled).toBe(false);
    expect(detector.isRunning).toBe(false);
    expect(detector.isJumping).toBe(false);
    expect(detector.activeQuizChoice).toBe(-1);
    expect(detector.quizSelectionTime).toBe(0);
  });

  it("ควรประมวลผลพิกเซลที่เคลื่อนไหวในพื้นที่ส่วนล่างเพื่อจำลองการเดิน/วิ่ง และหากไม่ขยับมาริโอ้ต้องหยุดวิ่ง", () => {
    const MotionDetector = global.Mario.MotionDetector;
    const detector = new MotionDetector();
    detector.isEnabled = true;

    // จำลองภาพขนาด 100x100 พิกเซล (10000 พิกเซล, RGBA = 40000 ไบต์)
    const width = 100;
    const height = 100;
    
    // สร้างเฟรมแรก (ภาพว่างเปล่า)
    const prevPixels = new Uint8ClampedArray(width * height * 4);
    // สร้างเฟรมสอง (ขยับพิกเซลในพื้นที่ครึ่งล่าง: แถว Y ตั้งแต่ 50 ถึง 100)
    const currentPixels = new Uint8ClampedArray(width * height * 4);
    
    // จำลองการขยับพิกเซลหนักๆ ในพื้นที่ครึ่งล่าง (แถว Y 60 ถึง 90, คอลัมน์ X 20 ถึง 80)
    for (let y = 60; y < 90; y++) {
      for (let x = 20; x < 80; x++) {
        const idx = (y * width + x) * 4;
        currentPixels[idx] = 255; // เปลี่ยนสีแดงของพิกเซลเพื่อสร้างความต่าง
      }
    }

    const prevFrame = { data: prevPixels, width, height };
    const currentFrame = { data: currentPixels, width, height };

    // ประมวลผลเปรียบเทียบเฟรม
    detector.processFrame(prevFrame, currentFrame);
    
    // ผลลัพธ์ต้องตรวจพบการวิ่ง
    expect(detector.isRunning).toBe(true);

    // --- ทดสอบถ้านักเรียนหยุดนิ่ง มาริโอ้ต้องหยุดนิ่งทันที ---
    // สร้างเฟรมที่สามที่ไม่มีการเคลื่อนไหวเลย (พิกเซลเฟรมที่สามเท่ากับเฟรมที่สอง)
    const thirdPixels = new Uint8ClampedArray(currentPixels);
    const thirdFrame = { data: thirdPixels, width, height };

    detector.processFrame(currentFrame, thirdFrame);
    
    // ตรวจสอบว่ามาริโอ้จะต้องหยุดวิ่งแล้ว
    expect(detector.isRunning).toBe(false);
  });

  it("ควรประมวลผลพิกเซลที่เคลื่อนไหวในพื้นที่ส่วนบนเพื่อจำลองการกระโดด", () => {
    const MotionDetector = global.Mario.MotionDetector;
    const detector = new MotionDetector();
    detector.isEnabled = true;

    const width = 100;
    const height = 100;

    const prevPixels = new Uint8ClampedArray(width * height * 4);
    const currentPixels = new Uint8ClampedArray(width * height * 4);

    // จำลองการขยับพิกเซลในพื้นที่ครึ่งบน (Y = 10 ถึง 40)
    for (let y = 10; y < 40; y++) {
      for (let x = 30; x < 70; x++) {
        const idx = (y * width + x) * 4;
        currentPixels[idx] = 255;
      }
    }

    const prevFrame = { data: prevPixels, width, height };
    const currentFrame = { data: currentPixels, width, height };

    detector.processFrame(prevFrame, currentFrame);

    // ต้องตรวจพบการกระโดด
    expect(detector.isJumping).toBe(true);
  });

  it("ควรจับเวลาการเอามือวางทับโซนคำตอบที่มุมหน้าจอ และเรียก Callback ยืนยันคำตอบเมื่อค้างครบ 1.2 วินาที", () => {
    const MotionDetector = global.Mario.MotionDetector;
    const detector = new MotionDetector();
    detector.isEnabled = true;

    const width = 100;
    const height = 100;
    const prevPixels = new Uint8ClampedArray(width * height * 4);
    const currentPixels = new Uint8ClampedArray(width * height * 4);

    // โหมดควิซต้องทำงานอยู่ (จำลองสถานการณ์)
    detector.isQuizMode = true;

    // จำลองการขยับพิกเซลในโซนมุมซ้ายล่าง (Lower Left: X: 0-30, Y: 70-100)
    // โซนสี่มุมแบ่งเป็น: ซ้ายบน=0, ขวาบน=1, ซ้ายล่าง=2, ขวาล่าง=3
    for (let y = 75; y < 95; y++) {
      for (let x = 5; x < 25; x++) {
        const idx = (y * width + x) * 4;
        currentPixels[idx] = 255;
      }
    }

    const prevFrame = { data: prevPixels, width, height };
    const currentFrame = { data: currentPixels, width, height };

    // ประมวลผลเฟรม
    detector.processFrame(prevFrame, currentFrame);

    // ต้องจับคู่เจอกลุ่มตัวเลือกที่ 2 (ซ้ายล่าง)
    expect(detector.activeQuizChoice).toBe(2);

    // ทดสอบเวลาดีเบาซ์ (อัปเดตเวลา)
    const onConfirmSpy = vi.fn();
    detector.onQuizConfirm = onConfirmSpy;

    // อัปเดตเวลาไป 0.5 วินาที (ยังไม่ครบ 1.2)
    detector.update(0.5);
    expect(onConfirmSpy).not.toHaveBeenCalled();
    expect(detector.quizSelectionTime).toBe(0.5);

    // อัปเดตเวลาอีก 0.8 วินาที (รวมเป็น 1.3 วินาที ซึ่งเกิน 1.2 วินาที)
    detector.update(0.8);
    expect(onConfirmSpy).toHaveBeenCalledWith(2); // ต้องคอนเฟิร์มการเลือกข้อ 2
    expect(detector.quizSelectionTime).toBe(0); // ล้างเวลากลับเป็น 0 หลังยืนยัน
    expect(detector.activeQuizChoice).toBe(-1); // ล้างการเลือก
  });

  it("ควรล้างเวลาตัวเลือกคำตอบหากยกมือออกจากโซนตรวจจับก่อนครบเวลาดีเบาซ์", () => {
    const MotionDetector = global.Mario.MotionDetector;
    const detector = new MotionDetector();
    detector.isEnabled = true;
    detector.isQuizMode = true;

    const width = 100;
    const height = 100;

    // ขยับพิกเซลในโซนขวาบน (ข้อ 1: X: 70-100, Y: 0-30)
    const prevPixels = new Uint8ClampedArray(width * height * 4);
    const currentPixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 5; y < 25; y++) {
      for (let x = 75; x < 95; x++) {
        const idx = (y * width + x) * 4;
        currentPixels[idx] = 255;
      }
    }

    detector.processFrame({ data: prevPixels, width, height }, { data: currentPixels, width, height });
    expect(detector.activeQuizChoice).toBe(1);

    detector.update(0.6);
    expect(detector.quizSelectionTime).toBe(0.6);

    // เฟรมถัดมา ไม่มีขยับพิกเซลในโซนนั้นอีกต่อไป (ขยับในโซนอื่นหรือไม่มีขยับเลย)
    const nextPixels = new Uint8ClampedArray(width * height * 4); // ภาพนิ่ง
    detector.processFrame({ data: nextPixels, width, height }, { data: nextPixels, width, height });

    // ต้องล้างค่าการเลือกควิซและเวลากลับเป็นศูนย์ทันที
    expect(detector.activeQuizChoice).toBe(-1);
    expect(detector.quizSelectionTime).toBe(0);
  });
});
