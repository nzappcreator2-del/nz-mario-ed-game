// 🎵 ป้องกัน Autoplay Rejection พังการทำงานของเกมหลัก (Safe Audio Wrapper & Deferred Playback)
(function() {
  window.audioUnlocked = false;
  window.pendingBgm = null;

  const originalPlay = Audio.prototype.play;
  Audio.prototype.play = function() {
    const self = this;
    const isBgm = self.src.indexOf('bgm') !== -1;

    // ถ้ายังไม่ได้ปลดล็อกเสียง และเป็นเพลง BGM ให้จัดเก็บเพลงไว้ก่อนและเลื่อนการเล่นออกไป
    if (!window.audioUnlocked && isBgm) {
      window.pendingBgm = self;
      // คืนค่า Resolved Promise เพื่อไม่ให้ส่ง Error แดงในเบราว์เซอร์
      return Promise.resolve();
    }

    const promise = originalPlay.apply(this, arguments);
    if (promise !== undefined) {
      promise.catch(error => {
        // หากถูกบล็อกโดยระบบ Autoplay ของเบราว์เซอร์
        if (error.name === "NotAllowedError" || error.message.indexOf("interact") !== -1) {
          if (isBgm) {
            window.pendingBgm = self;
          }
          // คืนค่า resolved เพื่อความปลอดภัยของระบบโดยไม่รบกวน Console
        } else {
          console.warn("🔇 พยายามเล่นเสียงแต่ติดขัด:", error);
        }
      });
    }
    return promise;
  };
})();

var requestAnimFrame = (function(){
  return window.requestAnimationFrame       ||
    window.webkitRequestAnimationFrame ||
    window.mozRequestAnimationFrame    ||
    window.oRequestAnimationFrame      ||
    window.msRequestAnimationFrame     ||
    function(callback){
      window.setTimeout(callback, 1000 / 60);
    };
})();

//create the canvas
var canvas = document.createElement("canvas");
var ctx = canvas.getContext('2d');
var updateables = [];
var fireballs = [];
var player = new Mario.Player([0,0]);

//we might have to get the size and calculate the scaling
//but this method should let us make it however big.
//Cool!
//TODO: Automatically scale the game to work and look good on widescreen.
//TODO: fiddling with scaled sprites looks BETTER, but not perfect. Hmm.
canvas.width = 256;
canvas.height = 240;
// ctx.scale(3,3);
var container = document.getElementById("canvas-container") || document.body;
container.appendChild(canvas);

//viewport
var vX = 0,
    vY = 0;

//load our images
resources.load([
  'sprites/player.png',
  'sprites/enemy.png',
  'sprites/tiles.png',
  'sprites/playerl.png',
  'sprites/items.png',
  'sprites/enemyr.png',
]);

resources.onReady(init);
var level;
var sounds;
var music;

//initialize
var lastTime;
function init() {
  music = {
    overworld: new Audio('sounds/aboveground_bgm.ogg'),
    underground: new Audio('sounds/underground_bgm.ogg'),
    clear: new Audio('sounds/stage_clear.wav'),
    death: new Audio('sounds/mariodie.wav')
  };
  sounds = {
    smallJump: new Audio('sounds/jump-small.wav'),
    bigJump: new Audio('sounds/jump-super.wav'),
    breakBlock: new Audio('sounds/breakblock.wav'),
    bump: new Audio('sounds/bump.wav'),
    coin: new Audio('sounds/coin.wav'),
    fireball: new Audio('sounds/fireball.wav'),
    flagpole: new Audio('sounds/flagpole.wav'),
    kick: new Audio('sounds/kick.wav'),
    pipe: new Audio('sounds/pipe.wav'),
    itemAppear: new Audio('sounds/itemAppear.wav'),
    powerup: new Audio('sounds/powerup.wav'),
    stomp: new Audio('sounds/stomp.wav')
  };

  // 📝 สร้างหน้าจอเลือกระดับความยาก (Pre-Game Screen)
  window.difficultyScreen = new Mario.DifficultyScreen({
    onSelect: function(diff) {
      window.quizEngine = new Mario.QuizEngine({ difficulty: diff });
      
      let initialTime = 400;
      if (diff === "easy") {
        initialTime = 400;
      } else if (diff === "medium") {
        initialTime = 300;
      } else if (diff === "hard") {
        initialTime = 200;
      }
      
      if (window.gameState) {
        window.gameState.setTimeLimit(initialTime);
      }

      if (music && music.overworld && window.audioUnlocked) {
        music.overworld.play();
      }
    }
  });

  // คอยรับคีย์อินพุตสำหรับหน้าจอย่อยต่างๆ (ความยาก / ควิซ)
  document.addEventListener('keydown', function(e) {
    // 1. หน้าจอเลือกระดับความยาก
    if (window.difficultyScreen && window.difficultyScreen.active) {
      let action = null;
      if (e.keyCode === 38) action = "UP";
      else if (e.keyCode === 40) action = "DOWN";
      else if (e.keyCode === 13 || e.keyCode === 32 || e.keyCode === 88 || e.keyCode === 90) action = "CONFIRM";
      else if (e.keyCode === 49 || e.keyCode === 97) action = "SELECT_1";
      else if (e.keyCode === 50 || e.keyCode === 98) action = "SELECT_2";
      else if (e.keyCode === 51 || e.keyCode === 99) action = "SELECT_3";

      if (action) {
        window.difficultyScreen.handleInput(action);
        e.preventDefault();
      }
      return;
    }

    // 2. หน้าจอคำถามคำตอบ (Quiz UI)
    if (window.quizEngine && window.quizEngine.isActive) {
      let action = null;
      if (e.keyCode === 38) action = "UP";
      else if (e.keyCode === 40) action = "DOWN";
      else if (e.keyCode === 13 || e.keyCode === 32 || e.keyCode === 88 || e.keyCode === 90) action = "CONFIRM";
      else if (e.keyCode === 49 || e.keyCode === 97) action = "SELECT_1";
      else if (e.keyCode === 50 || e.keyCode === 98) action = "SELECT_2";
      else if (e.keyCode === 51 || e.keyCode === 99) action = "SELECT_3";
      else if (e.keyCode === 52 || e.keyCode === 100) action = "SELECT_4";

      if (action) {
        const result = window.Mario.QuizUI.handleInput(action, window.quizEngine);
        if (result !== null) {
          if (typeof window.quizCallback === "function") {
            window.quizCallback(result);
          }
        }
        e.preventDefault();
      }
    }
  });

  Mario.oneone();

  // 🏁 เริ่มใช้งาน GameState
  window.gameState = new Mario.GameState({
    initialTime: 400,
    world: "1-1"
  });

  if (music && music.overworld) {
    music.overworld.pause(); // หยุดเพลงรอจนกว่าจะเลือกความยาก
  }

  // เล่นเสียงเตือนและเร่งความเร็วเพลง
  window.gameState.onTimeWarning = function() {
    if (music) {
      if (music.overworld) music.overworld.playbackRate = 1.35;
      if (music.underground) music.underground.playbackRate = 1.35;
    }
    if (sounds && sounds.bump) {
      sounds.bump.play();
    }
  };

  // หมดเวลาตายทันที
  window.gameState.onTimeOut = function() {
    if (player && typeof player.die === 'function') {
      player.die();
    }
  };

  // 🎥 เริ่มต้นระบบ Motion Control
  window.motionDetector = new Mario.MotionDetector();

  if (typeof document !== "undefined") {
    const toggle = document.getElementById("motion-control-toggle");
    const widget = document.getElementById("motion-widget-container");
    const video = document.getElementById("motion-video");
    const canvasPreview = document.getElementById("motion-canvas");

    if (toggle && widget && video && canvasPreview) {
      toggle.addEventListener("change", function() {
        if (toggle.checked) {
          widget.classList.add("active");
          window.motionDetector.startCamera(video, canvasPreview, function() {
            console.log("กล้องตรวจจับความเคลื่อนไหวพร้อมทำงาน");
          });
        } else {
          window.motionDetector.stopCamera();
          widget.classList.remove("active");
          // ล้างสถานะปุ่มเพื่อป้องกันมาริโอ้เดินค้างเมื่อปิดโหมด
          if (window.input && typeof window.input.reset === "function") {
            window.input.reset();
          }
        }
      });
    }

    // ผูกเหตุการณ์เมื่อตอบควิซสำเร็จผ่านการยกมือค้างไว้
    window.motionDetector.onQuizConfirm = function(choiceIdx) {
      if (window.quizEngine && window.quizEngine.isActive) {
        // จำลองการป้อนตัวเลือกไปยัง QuizUI
        const action = "SELECT_" + (choiceIdx + 1);
        const result = window.Mario.QuizUI.handleInput(action, window.quizEngine);
        if (result !== null) {
          if (typeof window.quizCallback === "function") {
            window.quizCallback(result);
          }
        }
      }
    };
  }

  lastTime = Date.now();
  main();
}

var gameTime = 0;

//set up the game loop
function main() {
  var now = Date.now();
  var dt = (now - lastTime) / 1000.0;

  update(dt);
  render();

  lastTime = now;
  requestAnimFrame(main);
}

function update(dt) {
  // หน้าจอเลือกระดับความยากกำลังทำงาน
  if (window.difficultyScreen && window.difficultyScreen.active) {
    return;
  }

  // อัปเดตและประมวลผล Motion Control หากเปิดใช้งาน
  if (window.motionDetector && window.motionDetector.isEnabled) {
    const isQuiz = !!(window.quizEngine && window.quizEngine.isActive);
    window.motionDetector.isQuizMode = isQuiz;
    
    // อัปเดตตัวสะสมเวลาและประมวลผล (การตอบค้าง 1.2 วินาที)
    window.motionDetector.update(dt);

    // อัปเดตจุดแสดงสถานะความเคลื่อนไหวที่กล้อง
    const runIndicator = document.getElementById("motion-status-run");
    const jumpIndicator = document.getElementById("motion-status-jump");
    if (runIndicator) {
      if (window.motionDetector.isRunning) runIndicator.classList.add("active");
      else runIndicator.classList.remove("active");
    }
    if (jumpIndicator) {
      if (window.motionDetector.isJumping) jumpIndicator.classList.add("active");
      else jumpIndicator.classList.remove("active");
    }

    if (isQuiz) {
      // --- จัดการการแสดงผลไกด์ตอบคำถามบนหน้าจอหลัก ---
      const mainZones = document.getElementById("main-screen-quiz-zones");
      const miniZones = document.getElementById("quiz-guide-overlays");
      if (mainZones) mainZones.classList.add("active");
      if (miniZones) miniZones.classList.add("active");

      // รีเซ็ตการแสดงผล Active ของโซนทั้งหมด
      for (let z = 0; z < 4; z++) {
        const mainZone = document.getElementById("main-zone-" + z);
        const guideBox = document.getElementById("guide-" + z);
        const fillBar = document.getElementById("zone-fill-" + z);
        if (mainZone) mainZone.classList.remove("active");
        if (guideBox) guideBox.classList.remove("selected");
        if (fillBar) fillBar.style.width = "0%";
      }

      // เปิดไฮไลท์โซนและคำนวณหลอดพลังเมื่อตรวจพบการเอามือค้างไว้ในโซน
      const activeChoice = window.motionDetector.activeQuizChoice;
      if (activeChoice !== -1) {
        const mainZone = document.getElementById("main-zone-" + activeChoice);
        const guideBox = document.getElementById("guide-" + activeChoice);
        const fillBar = document.getElementById("zone-fill-" + activeChoice);
        if (mainZone) mainZone.classList.add("active");
        if (guideBox) guideBox.classList.add("selected");
        if (fillBar) {
          const ratio = Math.min(1.0, window.motionDetector.quizSelectionTime / 1.2);
          fillBar.style.width = (ratio * 100) + "%";
        }
      }
    } else {
      // ปิดหน้าจอแสดงกรอบตอบคำถาม 4 ทิศทาง
      const mainZones = document.getElementById("main-screen-quiz-zones");
      const miniZones = document.getElementById("quiz-guide-overlays");
      if (mainZones) mainZones.classList.remove("active");
      if (miniZones) miniZones.classList.remove("active");

      // ถ้านักเรียนวิ่ง -> มาริโอ้วิ่ง, ถ้านิ่ง -> มาริโอนิ่ง (ตามคำสั่งผู้ใช้: "อย่าลืมถ้านักเรียนหยุดนิ่ง มาริโอก็นิ่งด้วยนะ")
      if (window.motionDetector.isRunning) {
        window.input.set('RIGHT', true);
      } else {
        window.input.set('RIGHT', false);
      }

      if (window.motionDetector.isJumping) {
        window.input.set('JUMP', true);
      } else {
        window.input.set('JUMP', false);
      }
    }
  }

  // หน้าจอคำถามคำตอบกำลังทำงาน
  if (window.quizEngine && window.quizEngine.isActive) {
    window.quizEngine.update(dt);
    return;
  }

  gameTime += dt;

  handleInput();
  updateEntities(dt, gameTime);

  checkCollisions();

  // ⏱️ นับถอยหลังเวลามาริโอ้
  if (window.gameState && !player.dying && !player.exiting) {
    window.gameState.updateTime(dt);
  }
}

function handleInput() {
  if (player.piping || player.dying || player.noInput) return; //don't accept input

  if (input.isDown('RUN')){
    player.run();
  } else {
    player.noRun();
  }
  if (input.isDown('JUMP')) {
    player.jump();
  } else {
    //we need this to handle the timing for how long you hold it
    player.noJump();
  }

  if (input.isDown('DOWN')) {
    player.crouch();
  } else {
    player.noCrouch();
  }

  if (input.isDown('LEFT')) { // 'd' or left arrow
    player.moveLeft();
  }
  else if (input.isDown('RIGHT')) { // 'k' or right arrow
    player.moveRight();
  } else {
    player.noWalk();
  }
}

//update all the moving stuff
function updateEntities(dt, gameTime) {
  player.update(dt, vX);
  updateables.forEach (function(ent) {
    ent.update(dt, gameTime);
  });

  //This should stop the jump when he switches sides on the flag.
  if (player.exiting) {
    if (player.pos[0] > vX + 96)
      vX = player.pos[0] - 96
  }else if (level.scrolling && player.pos[0] > vX + 80) {
    vX = player.pos[0] - 80;
  }

  if (player.powering.length !== 0 || player.dying) { return; }
  level.items.forEach (function(ent) {
    ent.update(dt);
  });

  level.enemies.forEach (function(ent) {
    ent.update(dt, vX);
  });

  fireballs.forEach(function(fireball) {
    fireball.update(dt);
  });
  level.pipes.forEach (function(pipe) {
    pipe.update(dt);
  });
}

//scan for collisions
function checkCollisions() {
  if (player.powering.length !== 0 || player.dying) { return; }
  player.checkCollisions();

  //Apparently for each will just skip indices where things were deleted.
  level.items.forEach(function(item) {
    item.checkCollisions();
  });
  level.enemies.forEach (function(ent) {
    ent.checkCollisions();
  });
  fireballs.forEach(function(fireball){
    fireball.checkCollisions();
  });
  level.pipes.forEach (function(pipe) {
    pipe.checkCollisions();
  });
}

//draw the game!
function render() {
  // หน้าจอเลือกระดับความยากกำลังทำงาน
  if (window.difficultyScreen && window.difficultyScreen.active) {
    window.difficultyScreen.render(ctx);
    return;
  }

  updateables = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = level.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  //scenery gets drawn first to get layering right.
  for(var i = 0; i < 15; i++) {
    for (var j = Math.floor(vX / 16) - 1; j < Math.floor(vX / 16) + 20; j++){
      if (level.scenery[i][j]) {
        renderEntity(level.scenery[i][j]);
      }
    }
  }

  //then items
  level.items.forEach (function (item) {
    renderEntity(item);
  });

  level.enemies.forEach (function(enemy) {
    renderEntity(enemy);
  });



  fireballs.forEach(function(fireball) {
    renderEntity(fireball);
  })

  //then we draw every static object.
  for(var i = 0; i < 15; i++) {
    for (var j = Math.floor(vX / 16) - 1; j < Math.floor(vX / 16) + 20; j++){
      if (level.statics[i][j]) {
        renderEntity(level.statics[i][j]);
      }
      if (level.blocks[i][j]) {
        renderEntity(level.blocks[i][j]);
        updateables.push(level.blocks[i][j]);
      }
    }
  }

  //then the player
  if (player.invincibility % 2 === 0) {
    renderEntity(player);
  }

  //Mario goes INTO pipes, so naturally they go after.
  level.pipes.forEach (function(pipe) {
    renderEntity(pipe);
  });

  // วาดทับด้วยหน้าจอคำถามคำตอบ (Quiz UI)
  if (window.quizEngine && window.quizEngine.isActive) {
    window.Mario.QuizUI.render(ctx, window.quizEngine);
  }
}

function renderEntity(entity) {
  entity.render(ctx, vX, vY);
}
