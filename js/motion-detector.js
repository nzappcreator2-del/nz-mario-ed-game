(function() {
  if (typeof window !== "undefined" && typeof window.Mario === "undefined") {
    window.Mario = {};
  }
  if (typeof Mario === "undefined") {
    if (typeof window !== "undefined") {
      window.Mario = {};
    } else {
      global.Mario = {};
    }
  }

  const targetMario = (typeof window !== "undefined" ? window.Mario : global.Mario) || {};

  const MotionDetector = targetMario.MotionDetector = function() {
    this.isEnabled = false;
    this.isRunning = false;
    this.isJumping = false;
    
    this.isQuizMode = false;
    this.activeQuizChoice = -1; // -1 = ไม่มี, 0-3 = โซน 1-4
    this.quizSelectionTime = 0.0;
    this.onQuizConfirm = null; // callback(choiceIndex)

    // สตรีมและวิดีโออ็อบเจกต์ (สำหรับเบราว์เซอร์จริง)
    this.video = null;
    this.canvas = null;
    this.ctx = null;
    this.stream = null;
    this.animationFrameId = null;

    // เฟรมรูปภาพสำหรับการเปรียบเทียบในเบราว์เซอร์
    this.prevFrame = null;

    // เกณฑ์การประมวลผล
    this.pixelDiffThreshold = 35; // ความต่างของค่าสี (0-255)
    this.runDensityThreshold = 0.02; // เกณฑ์ความหนาแน่นพิกเซลที่ขยับสำหรับวิ่ง (2%)
    this.jumpDensityThreshold = 0.08; // เกณฑ์การกระโดดให้สูงขึ้นเพื่อไม่ให้กระโดดง่ายเกินไป (8%)
    this.lastProcessTime = 0;
    this.processInterval = 75; // ประมวลผลทุกๆ 75ms (~13 FPS) เพื่อประหยัด CPU/GPU
  };

  // ประมวลผลเปรียบเทียบสองเฟรมเพื่อหาความเคลื่อนไหวในพื้นที่ต่างๆ
  MotionDetector.prototype.processFrame = function(prevFrame, currentFrame) {
    if (!this.isEnabled || !prevFrame || !currentFrame) {
      return;
    }

    const width = currentFrame.width;
    const height = currentFrame.height;
    const prevData = prevFrame.data;
    const currData = currentFrame.data;

    // พื้นที่ที่ต้องการตรวจสอบ
    // ครึ่งบน (กระโดด): Y = 0 ถึง height * 0.4
    const upperYLimit = Math.floor(height * 0.4);
    // ครึ่งล่าง (วิ่ง): Y = height * 0.5 ถึง height
    const lowerYLimit = Math.floor(height * 0.5);

    let upperMotionPixels = 0;
    let upperTotalPixels = 0;
    let lowerMotionPixels = 0;
    let lowerTotalPixels = 0;

    // โซนสี่มุม (ควิซตัวเลือก): ซ้ายบน=0, ขวาบน=1, ซ้ายล่าง=2, ขวาล่าง=3
    const quizZones = [
      { xStart: 0, xEnd: Math.floor(width * 0.3), yStart: 0, yEnd: Math.floor(height * 0.3), motionPixels: 0, totalPixels: 0 }, // ซ้ายบน
      { xStart: Math.floor(width * 0.7), xEnd: width, yStart: 0, yEnd: Math.floor(height * 0.3), motionPixels: 0, totalPixels: 0 }, // ขวาบน
      { xStart: 0, xEnd: Math.floor(width * 0.3), yStart: Math.floor(height * 0.7), yEnd: height, motionPixels: 0, totalPixels: 0 }, // ซ้ายล่าง
      { xStart: Math.floor(width * 0.7), xEnd: width, yStart: Math.floor(height * 0.7), yEnd: height, motionPixels: 0, totalPixels: 0 }  // ขวาล่าง
    ];

    // วนลูปตรวจสอบความต่างพิกเซล (ข้ามพิกเซลเพื่อประสิทธิภาพสูงสุด)
    const step = 4;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const pixelIdx = (y * width + x) * 4;
        
        // เปรียบเทียบความต่างโดยใช้ช่องสีแดง (Red channel)
        const diff = Math.abs(currData[pixelIdx] - prevData[pixelIdx]);
        const hasMotion = diff > this.pixelDiffThreshold;

        // 1. จัดสรรการนับพิกเซลสำหรับกระโดด/วิ่ง
        if (y < upperYLimit) {
          upperTotalPixels++;
          if (hasMotion) upperMotionPixels++;
        } else if (y >= lowerYLimit) {
          lowerTotalPixels++;
          if (hasMotion) lowerMotionPixels++;
        }

        // 2. จัดสรรสำหรับโซนควิซเมื่อเปิดใช้งานโหมดควิซ
        if (this.isQuizMode) {
          for (let z = 0; z < 4; z++) {
            const zone = quizZones[z];
            if (x >= zone.xStart && x < zone.xEnd && y >= zone.yStart && y < zone.yEnd) {
              zone.totalPixels++;
              if (hasMotion) zone.motionPixels++;
            }
          }
        }
      }
    }

    if (this.isQuizMode) {
      // โหมดตอบคำถาม: ตรวจหาโซนที่มีการเคลื่อนไหวสูงที่สุดและเกินเกณฑ์
      let activeZoneIdx = -1;
      let maxDensity = 0.0;

      for (let z = 0; z < 4; z++) {
        const zone = quizZones[z];
        if (zone.totalPixels > 0) {
          const density = zone.motionPixels / zone.totalPixels;
          if (density > this.runDensityThreshold && density > maxDensity) {
            maxDensity = density;
            activeZoneIdx = z;
          }
        }
      }

      // ปรับเปลี่ยนค่า activeQuizChoice
      if (activeZoneIdx !== this.activeQuizChoice) {
        this.activeQuizChoice = activeZoneIdx;
        this.quizSelectionTime = 0.0; // รีเซ็ตเวลาหากสลับโซนหรือถอยห่างออกไป
      }

      // ในโหมดควิซ จะไม่มีการประมวลผลการเดิน/วิ่ง/กระโดด
      this.isRunning = false;
      this.isJumping = false;
    } else {
      // โหมดเล่นเกมปกติ: ประมวลผล วิ่ง และ กระโดด
      this.activeQuizChoice = -1;
      this.quizSelectionTime = 0.0;

      // ตรวจสอบการวิ่ง (ครึ่งล่าง)
      if (lowerTotalPixels > 0) {
        const lowerDensity = lowerMotionPixels / lowerTotalPixels;
        this.isRunning = lowerDensity > this.runDensityThreshold;
      } else {
        this.isRunning = false;
      }

      // ตรวจสอบการกระโดด (ครึ่งบน)
      if (upperTotalPixels > 0) {
        const upperDensity = upperMotionPixels / upperTotalPixels;
        this.isJumping = upperDensity > this.jumpDensityThreshold;
      } else {
        this.isJumping = false;
      }
    }
  };

  // อัปเดตการสะสมเวลารอการตอบคำถามแบบค้างไว้ (Debounce time)
  MotionDetector.prototype.update = function(dt) {
    if (!this.isEnabled) {
      return;
    }

    if (this.isQuizMode && this.activeQuizChoice !== -1) {
      this.quizSelectionTime += dt;
      if (this.quizSelectionTime >= 1.2) {
        const choice = this.activeQuizChoice;
        
        // รีเซ็ตการเลือกก่อนเรียก callback เพื่อความปลอดภัย
        this.quizSelectionTime = 0.0;
        this.activeQuizChoice = -1;

        if (typeof this.onQuizConfirm === "function") {
          this.onQuizConfirm(choice);
        }
      }
    } else {
      this.quizSelectionTime = 0.0;
    }
  };

  // เริ่มต้นเปิดสตรีมเว็บแคม (ใช้ในเบราว์เซอร์จริง)
  MotionDetector.prototype.startCamera = function(videoEl, canvasEl, onReadyCallback) {
    if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.warn("ไม่สนับสนุนการเข้าถึงกล้องเว็บแคมในระบบนี้");
      return;
    }

    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d", { willReadFrequently: true });

    const self = this;
    navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
      .then(function(s) {
        self.stream = s;
        self.video.srcObject = s;
        self.video.play()
          .then(function() {
            self.isEnabled = true;
            if (typeof onReadyCallback === "function") {
              onReadyCallback();
            }
            // เริ่มต้นลูปตรวจจับ
            self.prevFrame = null;
            self.detectionLoop();
          })
          .catch(function(err) {
            console.error("ไม่สามารถเริ่มการเล่นวิดีโอได้:", err);
          });
      })
      .catch(function(err) {
        console.error("เกิดข้อผิดพลาดในการเปิดกล้องเว็บแคม:", err);
      });
  };

  // หยุดการทำงานของกล้อง
  MotionDetector.prototype.stopCamera = function() {
    this.isEnabled = false;
    this.isRunning = false;
    this.isJumping = false;
    this.activeQuizChoice = -1;
    this.quizSelectionTime = 0.0;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(function(track) {
        track.stop();
      });
      this.stream = null;
    }

    if (this.video) {
      this.video.srcObject = null;
    }

    this.prevFrame = null;
  };

  // ลูปประมวลผลดึงพิกเซลและเทียบความเคลื่อนไหวทีละเฟรม
  MotionDetector.prototype.detectionLoop = function() {
    if (!this.isEnabled || !this.video || !this.canvas || !this.ctx) {
      return;
    }

    const self = this;
    const width = this.canvas.width;
    const height = this.canvas.height;

    const now = Date.now();
    if (now - this.lastProcessTime >= this.processInterval) {
      this.lastProcessTime = now;

      // วาดภาพจากวิดีโอย่อลงใน Canvas
      this.ctx.drawImage(this.video, 0, 0, width, height);

      try {
        const currentFrame = this.ctx.getImageData(0, 0, width, height);
        if (this.prevFrame) {
          this.processFrame(this.prevFrame, currentFrame);
        }
        this.prevFrame = currentFrame;
      } catch (e) {
        // อาจเกิดข้อผิดพลาดด้านความปลอดภัย (Cross-Origin) กรณีการเปิดไฟล์ HTML ตรงๆ
        console.warn("การดึงข้อมูลภาพจากเว็บแคมล้มเหลว:", e);
      }
    }

    this.animationFrameId = requestAnimationFrame(function() {
      self.detectionLoop();
    });
  };

})();
