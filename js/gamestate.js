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

    var targetMario = (typeof window !== "undefined" ? window.Mario : global.Mario) || {};

    var GameState = targetMario.GameState = function(options) {
        options = options || {};
        this.score = 0;
        this.coins = 0;
        this.lives = 3;
        this.time = typeof options.initialTime === "number" ? options.initialTime : 400;
        this.initialTimeLimit = this.time; // บันทึกค่าเวลาเริ่มต้นเพื่อคำนวณสัดส่วน 10%
        this.world = options.world || "1-1";
        this.isGameOver = false;
        this.isLevelClearing = false; // ป้องกันการลดเวลาต่อเมื่อกำลังสรุปคะแนนผ่านด่าน

        this.timeWarningTriggered = false;
        this.realTimeAccumulator = 0.0;

        this.onTimeWarning = null;
        this.onTimeOut = null;
    };

    GameState.prototype.addScore = function(points) {
        this.score += points || 0;
    };

    GameState.prototype.addCoin = function() {
        this.coins += 1;
        this.addScore(200); // เก็บเหรียญได้ 200 คะแนน
        if (this.coins >= 100) {
            this.coins = 0;
            this.lives += 1; // 1Up!
        }
    };

    GameState.prototype.setTimeLimit = function(newLimit) {
        this.time = Math.max(0, Math.floor(newLimit || 0));
        this.initialTimeLimit = this.time; // อัปเดตค่าเริ่มต้นใหม่เมื่อเปลี่ยนจำกัดเวลา
        if (this.time > 0) {
            this.isGameOver = false;
        }
        var warningThreshold = Math.floor(this.initialTimeLimit * 0.1);
        if (this.time > warningThreshold) {
            this.timeWarningTriggered = false;
        }
    };

    GameState.prototype.updateTime = function(dt) {
        if (this.isGameOver || this.isLevelClearing) {
            return;
        }

        this.realTimeAccumulator += dt;
        // 1 วินาทีมาริโอ้ = 1.0 วินาทีจริง
        var marioTickRate = 1.0;

        while (this.realTimeAccumulator >= marioTickRate) {
            this.realTimeAccumulator -= marioTickRate;
            if (this.time > 0) {
                this.time -= 1;
                
                // ตรวจสอบเวลาเตือน (เหลือน้อยกว่าหรือเท่ากับ 10% ของเวลาเริ่มต้น)
                var warningThreshold = Math.floor(this.initialTimeLimit * 0.1);
                if (this.time <= warningThreshold && !this.timeWarningTriggered) {
                    this.timeWarningTriggered = true;
                    if (typeof this.onTimeWarning === "function") {
                        this.onTimeWarning();
                    }
                }

                // ตรวจสอบเวลาหมด
                if (this.time <= 0) {
                    this.time = 0;
                    this.isGameOver = true;
                    if (typeof this.onTimeOut === "function") {
                        this.onTimeOut();
                    }
                    break;
                }
            }
        }
    };
})();
