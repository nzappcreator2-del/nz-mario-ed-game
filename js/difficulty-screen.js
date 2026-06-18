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

  const DifficultyScreen = targetMario.DifficultyScreen = function(options) {
    options = options || {};
    this.onSelect = options.onSelect || null;
    this.active = true;
    this.selectedIdx = 0;
    this.options = ["easy", "medium", "hard"];
    this.labels = ["1. ง่าย (EASY)", "2. ปานกลาง (MEDIUM)", "3. ยาก (HARD)"];
    this.descriptions = [
      "คำถามทั่วไป - เวลาตอบ 15 วินาที",
      "ท้าทายขึ้น - เวลาตอบ 12 วินาที",
      "ยากที่สุด - เวลาตอบ 10 วินาที"
    ];

    // ผูก event delegation สำหรับการคลิกตัวเลือกบนหน้าจอ HTML
    if (typeof document !== "undefined") {
      const self = this;
      document.addEventListener("click", function(e) {
        const optionEl = e.target.closest(".diff-option");
        if (optionEl && self.active) {
          const idx = parseInt(optionEl.getAttribute("data-idx"), 10);
          if (!isNaN(idx)) {
            self.selectedIdx = idx;
            self.handleInput("CONFIRM");
          }
        }
      });
    }
  };

  DifficultyScreen.prototype.handleInput = function(action) {
    if (!this.active) {
      return;
    }

    if (action === "UP") {
      this.selectedIdx--;
      if (this.selectedIdx < 0) {
        this.selectedIdx = this.options.length - 1;
      }
    } else if (action === "DOWN") {
      this.selectedIdx++;
      if (this.selectedIdx >= this.options.length) {
        this.selectedIdx = 0;
      }
    } else if (action === "CONFIRM") {
      this.active = false;
      if (typeof document !== "undefined") {
        const overlay = document.getElementById("difficulty-overlay");
        if (overlay) {
          overlay.style.display = "none";
        }
      }
      if (typeof this.onSelect === "function") {
        this.onSelect(this.options[this.selectedIdx]);
      }
    } else if (action === "SELECT_1") {
      this.selectedIdx = 0;
      this.handleInput("CONFIRM");
    } else if (action === "SELECT_2") {
      this.selectedIdx = 1;
      this.handleInput("CONFIRM");
    } else if (action === "SELECT_3") {
      this.selectedIdx = 2;
      this.handleInput("CONFIRM");
    }
  };

  DifficultyScreen.prototype.render = function() {
    if (typeof document === "undefined") {
      return;
    }

    const overlay = document.getElementById("difficulty-overlay");
    if (!overlay) {
      return;
    }

    if (!this.active) {
      overlay.style.display = "none";
      return;
    }

    overlay.style.display = "flex";

    // อัปเดตคลาส active ให้ตรงกับการเลือก
    const options = overlay.querySelectorAll(".diff-option");
    options.forEach((opt, idx) => {
      if (this.selectedIdx === idx) {
        opt.classList.add("active");
      } else {
        opt.classList.remove("active");
      }
    });
  };
})();
