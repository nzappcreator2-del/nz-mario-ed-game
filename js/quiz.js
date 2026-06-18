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

  const QuizEngine = targetMario.QuizEngine = function(options) {
    options = options || {};
    this.difficulty = options.difficulty || "easy";
    
    // ตั้งค่า Time Limit ตามระดับความยาก
    if (this.difficulty === "easy") {
      this.timeLimit = 15;
    } else if (this.difficulty === "medium") {
      this.timeLimit = 12;
    } else if (this.difficulty === "hard") {
      this.timeLimit = 10;
    } else {
      this.timeLimit = 15;
    }

    this.isActive = false;
    this.timer = this.timeLimit;
    this.currentQuestion = null;
    this.onTimeout = null;
    this.cooldown = 0.0;
  };

  // ดึงคำถามสุ่มตามระดับความยาก
  QuizEngine.prototype.getRandomQuestion = function() {
    const data = targetMario.QuizData;
    if (!data || !data.questions || !data.questions[this.difficulty]) {
      return null;
    }
    const qList = data.questions[this.difficulty];
    if (qList.length === 0) {
      return null;
    }
    const randIndex = Math.floor(Math.random() * qList.length);
    return qList[randIndex];
  };

  // เริ่มทำการถามคำถาม
  QuizEngine.prototype.startQuiz = function() {
    const q = this.getRandomQuestion();
    if (!q) {
      return null;
    }
    this.currentQuestion = q;
    this.timer = this.timeLimit;
    this.isActive = true;
    this.cooldown = 0.5; // คูลดาวน์ป้องการปุ่มรัว 500ms
    return q;
  };

  // ตรวจคำตอบที่ส่งเข้ามา
  QuizEngine.prototype.submitAnswer = function(choiceIndex) {
    if (!this.isActive || !this.currentQuestion) {
      return false;
    }
    if (this.cooldown > 0) {
      return null; // ละเลยการส่งคำตอบในช่วงคูลดาวน์
    }
    this.isActive = false;
    return this.currentQuestion.correctIndex === choiceIndex;
  };

  // อัปเดตเวลานับถอยหลัง
  QuizEngine.prototype.update = function(dt) {
    if (!this.isActive) {
      return;
    }
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      if (this.cooldown < 0) {
        this.cooldown = 0;
      }
    }
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      this.isActive = false;
      if (typeof this.onTimeout === "function") {
        this.onTimeout();
      }
    }
  };
})();
