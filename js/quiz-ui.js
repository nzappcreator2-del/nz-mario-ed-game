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



  targetMario.QuizUI = {
    selectedIdx: 0, // ติดตามข้อเลือกปัจจุบันกรณีควบคุมด้วย D-Pad
    quizType: "block", // "block" (กล่องคำถาม) หรือ "death" (คำถามช่วยชีวิต)

    render: function(ctx, quizEngine) {
      if (typeof document === "undefined") {
        return;
      }

      const overlay = document.getElementById("quiz-overlay");
      if (!overlay) {
        return;
      }

      if (!quizEngine || !quizEngine.isActive || !quizEngine.currentQuestion) {
        overlay.style.display = "none";
        return;
      }

      overlay.style.display = "flex";

      const q = quizEngine.currentQuestion;

      // อัปเดตประเภทคำถามและสีขอบการ์ด
      const cardBox = document.getElementById("quiz-card-box");
      const titleText = document.getElementById("quiz-title-text");
      if (cardBox && titleText) {
        if (this.quizType === "death") {
          cardBox.classList.add("death-mode");
          titleText.classList.add("neon-pink");
          titleText.classList.remove("neon-cyan");
          titleText.innerText = "DEATH QUIZ! (รอดตาย)";
        } else {
          cardBox.classList.remove("death-mode");
          titleText.classList.add("neon-cyan");
          titleText.classList.remove("neon-pink");
          titleText.innerText = "QUIZ BLOCK! (กล่องคำถาม)";
        }
      }

      // อัปเดตคำถาม
      const questionText = document.getElementById("quiz-question-text");
      if (questionText) {
        questionText.innerText = q.question;
      }

      // อัปเดตตัวเลือก
      for (let i = 0; i < 4; i++) {
        const choiceText = document.getElementById("choice-" + i + "-text");
        if (choiceText) {
          choiceText.innerText = q.choices[i];
        }
      }

      // อัปเดตข้อที่ active
      const choiceEls = overlay.querySelectorAll(".quiz-choice");
      choiceEls.forEach((el, idx) => {
        if (this.selectedIdx === idx) {
          el.classList.add("active");
        } else {
          el.classList.remove("active");
        }
      });

      // อัปเดตหลอดเวลานับถอยหลัง
      const timerBar = document.getElementById("quiz-timer-bar");
      const timerText = document.getElementById("quiz-timer-text");
      const ratio = quizEngine.timer / quizEngine.timeLimit;
      if (timerBar) {
        timerBar.style.width = (ratio * 100) + "%";
        if (ratio > 0.5) {
          timerBar.style.backgroundColor = "#2ecc71"; // เขียว
        } else if (ratio > 0.2) {
          timerBar.style.backgroundColor = "#f39c12"; // ส้ม
        } else {
          timerBar.style.backgroundColor = "#e74c3c"; // แดง
        }
      }
      if (timerText) {
        timerText.innerText = "TIME LEFT: " + Math.ceil(quizEngine.timer) + "S";
      }
    },

    handleInput: function(action, quizEngine) {
      if (!quizEngine || !quizEngine.isActive || quizEngine.cooldown > 0) {
        return null;
      }

      let answered = false;
      let submittedIdx = this.selectedIdx;

      if (action === "UP") {
        this.selectedIdx--;
        if (this.selectedIdx < 0) {
          this.selectedIdx = 3;
        }
      } else if (action === "DOWN") {
        this.selectedIdx++;
        if (this.selectedIdx > 3) {
          this.selectedIdx = 0;
        }
      } else if (action === "CONFIRM") {
        answered = true;
        submittedIdx = this.selectedIdx;
      } else if (action === "SELECT_1") {
        answered = true;
        submittedIdx = 0;
      } else if (action === "SELECT_2") {
        answered = true;
        submittedIdx = 1;
      } else if (action === "SELECT_3") {
        answered = true;
        submittedIdx = 2;
      } else if (action === "SELECT_4") {
        answered = true;
        submittedIdx = 3;
      }

      if (answered) {
        if (typeof document !== "undefined") {
          const overlay = document.getElementById("quiz-overlay");
          if (overlay) {
            overlay.style.display = "none";
          }
        }
        return quizEngine.submitAnswer(submittedIdx);
      }

      return null;
    }
  };

  // ผูก event delegation สำหรับการคลิกตัวเลือกคำตอบบนหน้าจอ HTML
  if (typeof document !== "undefined") {
    document.addEventListener("click", function(e) {
      const choiceEl = e.target.closest(".quiz-choice");
      if (choiceEl && window.quizEngine && window.quizEngine.isActive) {
        const idx = parseInt(choiceEl.getAttribute("data-idx"), 10);
        if (!isNaN(idx)) {
          targetMario.QuizUI.selectedIdx = idx;
          const result = targetMario.QuizUI.handleInput("CONFIRM", window.quizEngine);
          if (result !== null) {
            if (typeof window.quizCallback === "function") {
              window.quizCallback(result);
            }
          }
        }
      }
    });
  }
})();
