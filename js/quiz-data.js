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

  targetMario.QuizData = {
    questions: {
      easy: [
        // 🔬 วิทยาศาสตร์
        {
          question: "ดาวเคราะห์ดวงใดอยู่ใกล้ดวงอาทิตย์มากที่สุด?",
          choices: ["ดาวพุธ", "ดาวศุกร์", "โลก", "ดาวอังคาร"],
          correctIndex: 0
        },
        {
          question: "มนุษย์ใช้ส่วนใดในการหายใจเป็นหลัก?",
          choices: ["หัวใจ", "ปอด", "ตับ", "ไต"],
          correctIndex: 1
        },
        // 🔢 คณิตศาสตร์
        {
          question: "ผลลัพธ์ของ 15 + 27 เท่ากับเท่าใด?",
          choices: ["32", "42", "45", "52"],
          correctIndex: 1
        },
        {
          question: "ผลลัพธ์ของ 5 x 9 เท่ากับเท่าใด?",
          choices: ["40", "45", "50", "55"],
          correctIndex: 1
        },
        // 🇹🇭 ภาษาไทย
        {
          question: "สำนวน 'น้ำขึ้นให้รีบตัก' หมายถึงอะไร?",
          choices: ["เมื่อมีโอกาสดีควรรีบทำ", "ให้รีบตักน้ำมาเก็บไว้", "ให้ทำงานแข่งกับเวลา", "ห้ามปล่อยเวลาให้เสียเปล่า"],
          correctIndex: 0
        },
        {
          question: "คำว่า 'ความรัก' จัดเป็นคำชนิดใด?",
          choices: ["อาการนาม", "สามานยนาม", "วิสามานยนาม", "ลักษณนาม"],
          correctIndex: 0
        },
        // 🇬🇧 ภาษาอังกฤษ
        {
          question: "คำศัพท์ภาษาอังกฤษของคำว่า 'แมว' คือข้อใด?",
          choices: ["Dog", "Cat", "Bird", "Fish"],
          correctIndex: 1
        },
        {
          question: "คำตรงข้ามของคำว่า 'Big' คือข้อใด?",
          choices: ["Small", "Large", "Tall", "Short"],
          correctIndex: 0
        },
        // 📜 ประวัติศาสตร์
        {
          question: "ใครเป็นปฐมกษัตริย์แห่งราชวงศ์จักรี?",
          choices: ["รัชกาลที่ 1", "รัชกาลที่ 3", "รัชกาลที่ 5", "รัชกาลที่ 9"],
          correctIndex: 0
        },
        // 🎬 เกร็ดความรู้สนุกๆ
        {
          question: "ตัวละครโดราเอมอนกลัวอะไรมากที่สุด?",
          choices: ["หนู", "แมลงสาบ", "แมว", "หมา"],
          correctIndex: 0
        }
      ],
      medium: [
        // 🔬 วิทยาศาสตร์
        {
          question: "แก๊สชนิดใดที่มีปริมาณมากที่สุดในบรรยากาศของโลก?",
          choices: ["แก๊สออกซิเจน", "แก๊สไนโตรเจน", "แก๊สคาร์บอนไดออกไซด์", "แก๊สไฮโดรเจน"],
          correctIndex: 1
        },
        {
          question: "ส่วนประกอบใดของเซลล์พืชที่ไม่มีในเซลล์สัตว์?",
          choices: ["ผนังเซลล์", "นิวเคลียส", "เยื่อหุ้มเซลล์", "ไซโทพลาซึม"],
          correctIndex: 0
        },
        // 🔢 คณิตศาสตร์
        {
          question: "ผลลัพธ์ของ 120 หารด้วย 8 เท่ากับเท่าใด?",
          choices: ["12", "15", "18", "20"],
          correctIndex: 1
        },
        {
          question: "ผลลัพธ์ของ (14 x 3) - 12 เท่ากับเท่าใด?",
          choices: ["28", "30", "32", "34"],
          correctIndex: 1
        },
        // 🇹🇭 ภาษาไทย
        {
          question: "คำพังเพย 'ชี้โพรงให้กระรอก' หมายถึงข้อใด?",
          choices: ["บอกช่องทางให้คนร้ายทำชั่ว", "ช่วยสัตว์ป่าให้รอดพ้นภัย", "ชี้แนะหนทางสู่ความสำเร็จ", "แนะนำเพื่อนในการทำงาน"],
          correctIndex: 0
        },
        // 🇬🇧 ภาษาอังกฤษ
        {
          question: "ประโยค 'She has been working here for 5 years' อยู่ใน Tense ใด?",
          choices: ["Present Perfect Continuous", "Present Continuous", "Past Perfect", "Future Perfect"],
          correctIndex: 0
        },
        // 📜 ประวัติศาสตร์
        {
          question: "เมืองหลวงแรกของไทยคือเมืองใด?",
          choices: ["สุโขทัย", "อยุธยา", "ธนบุรี", "กรุงเทพฯ"],
          correctIndex: 0
        },
        // 🎬 เกร็ดความรู้สนุกๆ
        {
          question: "ของวิเศษยอดนิยมที่โดราเอมอนหยิบมาใช้เดินทางบ่อยที่สุดคือข้อใด?",
          choices: ["ประตูไปที่ไหนก็ได้", "คอปเตอร์ไม้ไผ่", "ไฟฉายย่อส่วน", "ไทม์แมชชีน"],
          correctIndex: 1
        }
      ],
      hard: [
        // 🔬 วิทยาศาสตร์
        {
          question: "ความเร็วของแสงในอวกาศมีค่าประมาณเท่าใด?",
          choices: ["300,000 กม./วินาที", "150,000 กม./วินาที", "1,000,000 กม./วินาที", "30,000 กม./วินาที"],
          correctIndex: 0
        },
        {
          question: "สารเคมีใดในพืชที่ทำหน้าที่ดูดกลืนพลังงานแสงเพื่อสังเคราะห์ด้วยแสง?",
          choices: ["คลอโรฟิลล์", "แคโรทีนอยด์", "ฟิโคบิลิน", "แอนโทไซยานิน"],
          correctIndex: 0
        },
        // 🔢 คณิตศาสตร์
        {
          question: "หากหาค่าเฉลี่ยของเลข 10, 15, 20, 25, 30 จะได้เท่าใด?",
          choices: ["18", "20", "22", "25"],
          correctIndex: 1
        },
        {
          question: "ค่าของ 3 ยกกำลัง 4 มีค่าเท่ากับข้อใด?",
          choices: ["27", "64", "81", "128"],
          correctIndex: 2
        },
        // 🇹🇭 ภาษาไทย
        {
          question: "ข้อใดสะกดคำว่า 'อนุญาต' และ 'สังเกต' ได้ถูกต้องที่สุด?",
          choices: ["อนุญาติ, สังเกตุ", "อนุญาต, สังเกต", "อนุญาติ, สังเกต", "อนุญาต, สังเกตุ"],
          correctIndex: 1
        },
        // 🇬🇧 ภาษาอังกฤษ
        {
          question: "Choose the correct preposition: 'He is interested ___ physics.'",
          choices: ["at", "on", "in", "with"],
          correctIndex: 2
        },
        // 📜 ประวัติศาสตร์
        {
          question: "สนธิสัญญาเบาริง ลงนามในรัชสมัยของพระมหากษัตริย์ไทยรัชกาลใด?",
          choices: ["รัชกาลที่ 3", "รัชกาลที่ 4", "รัชกาลที่ 5", "รัชกาลที่ 6"],
          correctIndex: 1
        },
        // 🎬 เกร็ดความรู้สนุกๆ
        {
          question: "บิดาแห่งการ์ตูนญี่ปุ่น (Manga) ที่สร้างเรื่อง Astro Boy คือใคร?",
          choices: ["Hayao Miyazaki", "Osamu Tezuka", "Akira Toriyama", "Eiichiro Oda"],
          correctIndex: 1
        }
      ]
    }
  };
})();
