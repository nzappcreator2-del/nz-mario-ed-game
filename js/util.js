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

    // รองรับการดึงข้อมูลจาก window.Mario เป็นหลัก
    var targetMario = (typeof window !== "undefined" ? window.Mario : global.Mario) || {};
    var Util = targetMario.Util = {};

    Util.inherits = function(subclass, superclass) {
        function Surrogate() {}
        Surrogate.prototype = superclass.prototype;
        subclass.prototype = new Surrogate();
    };

    // แปลงคะแนน เช่น 150 -> "000150"
    Util.formatScore = function(score) {
        var str = String(Math.floor(score || 0));
        if (str.length > 6) {
            return str.substring(0, 6);
        }
        while (str.length < 6) {
            str = "0" + str;
        }
        return str;
    };

    // แปลงเวลาที่เหลือ เช่น 400.0 -> "400", 99.5 -> "099"
    Util.formatTime = function(timeSeconds) {
        var sec = Math.max(0, Math.floor(timeSeconds || 0));
        var str = String(sec);
        if (str.length > 3) {
            return str.substring(0, 3);
        }
        while (str.length < 3) {
            str = "0" + str;
        }
        return str;
    };

    // แปลงจำนวนเหรียญ เช่น 8 -> "08"
    Util.formatCoins = function(coins) {
        var str = String(Math.floor(coins || 0));
        if (str.length > 2) {
            return str.substring(0, 2);
        }
        while (str.length < 2) {
            str = "0" + str;
        }
        return str;
    };
})();