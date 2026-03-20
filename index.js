require('dotenv').config();
const express = require('express');
const line = require('@line/bot-sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET
};

const app = express();
const client = new line.Client(config);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
let apiCallCount = 0;

// ==========================================
// 1. ฐานข้อมูลจำลอง 
// ==========================================

const restaurantDatabase = [
  { name: "PO Restaurant", image: "https://www.thammculture.com/wp-content/uploads/2024/01/Untitled-612.jpg", place: "Flex Tower, 7-7-4 Midori-ku, Thailand", time: "10:00 - 23:00", menuUrl: "https://line.me/" },
  { name: "เจ๊ไฝ (Jay Fai)", image: "https://themomentum.co/wp-content/uploads/2019/11/TheMo-Jay-Fai-content02.jpg", place: "327 ถ.มหาไชย สำราญราษฎร์ พระนคร กรุงเทพฯ", time: "09:00 - 19:30", menuUrl: "https://line.me/" },
  { name: "ผัดไทยทิพย์สมัย", image: "https://www.ryoiireview.com/upload/article/202301/1673255457_1af786d8b68690ee6db81ca2ce8e6915.jpg", place: "313-315 ถ.มหาไชย สำราญราษฎร์ กรุงเทพฯ", time: "10:00 - 00:00", menuUrl: "https://line.me/" }
];

const foodDatabase = [
  { name: "ผัดไทยกุ้งสด", image: "https://www.unileverfoodsolutions.co.th/dam/global-ufs/mcos/SEA/calcmenu/recipes/TH-recipes/pasta-dishes/%E0%B8%9C%E0%B8%B1%E0%B8%94%E0%B9%84%E0%B8%97%E0%B8%A2%E0%B8%81%E0%B8%B8%E0%B9%89%E0%B8%87%E0%B8%AA%E0%B8%94/%E0%B8%9C%E0%B8%B1%E0%B8%94%E0%B9%84%E0%B8%97%E0%B8%A2%E0%B8%81%E0%B8%B8%E0%B9%89%E0%B8%87%E0%B8%AA%E0%B8%94_header.jpg", nutrition: "พลังงาน: 450 kcal | โปรตีน: 18g | คาร์บ: 65g", link: "https://line.me/" },
  { name: "ข้าวกะเพราหมูสับไข่ดาว", image: "https://www.unileverfoodsolutions.co.th/dam/global-ufs/mcos/SEA/calcmenu/recipes/TH-recipes/minced-pork-and-basil-fried-rice-with-lava-fried-egg/3be1b76f-ddbe-4f1c-a73c-0f894d66ba1c_header.jpg", nutrition: "พลังงาน: 580 kcal | โปรตีน: 25g | คาร์บ: 50g", link: "https://line.me/" },
  { name: "ต้มยำกุ้งน้ำข้น", image: "https://esanbanna.com/wp-content/uploads/2022/12/%E0%B8%95%E0%B9%89%E0%B8%99%E0%B8%A2%E0%B8%B3%E0%B8%81%E0%B8%B8%E0%B9%89%E0%B8%87.jpg", nutrition: "พลังงาน: 320 kcal | โปรตีน: 22g | คาร์บ: 15g", link: "https://line.me/" },
  { name: "ส้มตำไทย", image: "https://www.unileverfoodsolutions.co.th/th/chef-inspiration/simple-tips-for-great-flavour/somtum-green-papaya-salad-recipes/jcr:content/parsys/content-aside-footer/tipsandadvice/image.img.jpg/1695118621402.jpg", nutrition: "พลังงาน: 150 kcal | โปรตีน: 5g | คาร์บ: 30g", link: "https://line.me/" },
  { name: "ข้าวมันไก่", image: "https://static.thairath.co.th/media/dFQROr7oWzulq5Fa6rpOetuLxWtDW4pGVxTIT2bhWuo8KUmcxGVIisEysxd9YsSVQ0b.jpg", nutrition: "พลังงาน: 600 kcal | โปรตีน: 30g | คาร์บ: 60g", link: "https://line.me/" },
  { name: "ข้าวผัดปู", image: "https://aowtakiabseafood.com/wp-content/uploads/2024/01/Cover1-FB-1024x512.jpg", nutrition: "พลังงาน: 500 kcal | โปรตีน: 20g | คาร์บ: 55g", link: "https://line.me/" },
  { name: "ข้าวเหนียวหมูปิ้ง", image: "https://www.thammculture.com/wp-content/uploads/2025/05/Untitled-639.jpg", nutrition: "พลังงาน: 450 kcal | โปรตีน: 15g | คาร์บ: 55g", link: "https://line.me/" },
  { name: "สุกี้น้ำรวมมิตร", image: "https://food.mthai.com/app/uploads/2017/03/suki.jpg", nutrition: "พลังงาน: 350 kcal | โปรตีน: 25g | คาร์บ: 40g", link: "https://line.me/" },
  { name: "ก๋วยเตี๋ยวเรือน้ำตก", image: "https://s.isanook.com/wo/0/ud/39/195189/f.jpg?ip/crop/w670h402/q80/jpg", nutrition: "พลังงาน: 400 kcal | โปรตีน: 20g | คาร์บ: 45g", link: "https://line.me/" },
  { name: "สลัดอกไก่คลีน", image: "https://img.kapook.com/u/2021/wanwanat/1178196637.jpg", nutrition: "พลังงาน: 250 kcal | โปรตีน: 35g | คาร์บ: 10g", link: "https://line.me/" }
];

// ==========================================
// 2. ฟังก์ชันสร้าง Flex Message
// ==========================================

const createRestaurantFlexMessage = (restaurant) => {
  return {
    type: "flex", altText: `แนะนำร้าน: ${restaurant.name}`,
    contents: {
      "type": "bubble",
      "hero": { "type": "image", "url": restaurant.image, "size": "full", "aspectRatio": "20:13", "aspectMode": "cover", "action": { "type": "uri", "uri": restaurant.menuUrl } },
      "body": {
        "type": "box", "layout": "vertical",
        "contents": [
          { "type": "text", "text": restaurant.name, "weight": "bold", "size": "xl" },
          {
            "type": "box", "layout": "baseline", "margin": "md",
            "contents": [
              { "type": "icon", "size": "sm", "url": "https://developers-resource.landpress.line.me/fx/img/review_gold_star_28.png" }, { "type": "icon", "size": "sm", "url": "https://developers-resource.landpress.line.me/fx/img/review_gold_star_28.png" }, { "type": "icon", "size": "sm", "url": "https://developers-resource.landpress.line.me/fx/img/review_gold_star_28.png" }, { "type": "icon", "size": "sm", "url": "https://developers-resource.landpress.line.me/fx/img/review_gold_star_28.png" }, { "type": "icon", "size": "sm", "url": "https://developers-resource.landpress.line.me/fx/img/review_gray_star_28.png" },
              { "type": "text", "text": "4.0", "size": "sm", "color": "#999999", "margin": "md", "flex": 0 }
            ]
          },
          {
            "type": "box", "layout": "vertical", "margin": "lg", "spacing": "sm",
            "contents": [
              { "type": "box", "layout": "baseline", "spacing": "sm", "contents": [ { "type": "text", "text": "Place", "color": "#aaaaaa", "size": "sm", "flex": 1 }, { "type": "text", "text": restaurant.place, "wrap": true, "color": "#666666", "size": "sm", "flex": 5 } ] },
              { "type": "box", "layout": "baseline", "spacing": "sm", "contents": [ { "type": "text", "text": "Time", "color": "#aaaaaa", "size": "sm", "flex": 1 }, { "type": "text", "text": restaurant.time, "wrap": true, "color": "#666666", "size": "sm", "flex": 5 } ] }
            ]
          }
        ]
      },
      "footer": {
        "type": "box", "layout": "vertical", "spacing": "sm",
        "contents": [
          { "type": "button", "style": "primary", "height": "sm", "color": "#00B900", "action": { "type": "message", "label": "สุ่มร้านอื่น 🎲", "text": "แนะนำร้านอาหาร" } },
          { "type": "button", "style": "secondary", "height": "sm", "action": { "type": "message", "label": "กินอะไรดี 🍛", "text": "กินอะไรดี" } }
        ], "flex": 0
      }
    }
  };
};

const createFoodFlexMessage = (food) => {
  const nutritionParts = food.nutrition.split(' | ');
  const energy = nutritionParts[0] || ''; const protein = nutritionParts[1] || ''; const carbs = nutritionParts[2] || '';    

  return {
    type: "flex", altText: `เมนูแนะนำ: ${food.name}`,
    contents: {
      "type": "bubble",
      "hero": { "type": "image", "url": food.image, "size": "full", "aspectRatio": "20:13", "aspectMode": "cover", "action": { "type": "uri", "uri": food.link } },
      "body": {
        "type": "box", "layout": "vertical",
        "contents": [
          { "type": "text", "text": food.name, "weight": "bold", "size": "xl" },
          { "type": "box", "layout": "vertical", "margin": "md", "contents": [ { "type": "text", "text": "โภชนาการ 🍱", "size": "lg", "color": "#999999", "margin": "md", "flex": 0 } ] },
          {
            "type": "box", "layout": "vertical", "margin": "lg", "spacing": "sm",
            "contents": [
              { "type": "box", "layout": "baseline", "spacing": "sm", "contents": [ { "type": "text", "text": ` | ${energy}`, "wrap": true, "color": "#666666", "flex": 5 } ] },
              { "type": "box", "layout": "baseline", "contents": [ { "type": "text", "text": ` | ${protein}`, "flex": 5, "color": "#666666" } ] },
              { "type": "box", "layout": "baseline", "contents": [ { "type": "text", "text": ` | ${carbs}`, "flex": 5, "color": "#666666" } ] }
            ]
          }
        ]
      },
      "footer": {
        "type": "box", "layout": "vertical", "spacing": "sm",
        "contents": [
          { "type": "button", "style": "primary", "height": "sm", "color": "#00B900", "action": { "type": "message", "label": "สุ่มเมนูอื่น 🎲", "text": "กินอะไรดี" } },
          { "type": "button", "style": "secondary", "height": "sm", "action": { "type": "message", "label": "แนะนำร้านอาหาร 🏪", "text": "แนะนำร้านอาหาร" } }
        ], "flex": 0
      }
    }
  };
};

const createWarningFlexMessage = () => {
  return {
    type: "flex", altText: "แจ้งเตือน: ข้อความยาวเกินไป 😅",
    contents: {
      "type": "bubble",
      "body": {
        "type": "box", "layout": "vertical",
        "contents": [
          { "type": "text", "text": "ข้อความยาวเกินไปนิดนึงครับ 😅", "weight": "bold", "size": "md", "color": "#E53935", "wrap": true },
          { "type": "text", "text": "รบกวนพิมพ์ให้สั้นลงอีกนิด (ไม่เกิน 50 ตัวอักษร) หรือจะกดปุ่มเมนูด้านล่างเพื่อสุ่มเลยก็ได้นะครับ 👇", "wrap": true, "size": "sm", "color": "#666666", "margin": "md" }
        ]
      },
      "footer": {
        "type": "box", "layout": "vertical", "spacing": "sm",
        "contents": [
          { "type": "button", "style": "primary", "height": "sm", "color": "#00B900", "action": { "type": "message", "label": "แนะนำร้านอาหาร 🏪", "text": "แนะนำร้านอาหาร" } },
          { "type": "button", "style": "secondary", "height": "sm", "action": { "type": "message", "label": "กินอะไรดี 🍛", "text": "กินอะไรดี" } }
        ]
      }
    }
  };
};

// ==========================================
// 3. ฟังก์ชัน AI วิเคราะห์ข้อความ (Gemini - JSON Mode)
// ==========================================
async function analyzeIntentWithGemini(userText) {
  try {
    apiCallCount++;
    console.log(`🧠 AI กำลังทำงาน... (รอบที่ ${apiCallCount}) -> วิเคราะห์คำว่า: "${userText}"`);

    // 🌟 ใช้ gemini-2.5-flash และบังคับให้ตอบกลับเป็น JSON เท่านั้น
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    
    const prompt = `
      คุณคือระบบคัดกรองข้อความของร้านอาหาร วิเคราะห์ข้อความนี้: "${userText}"
      จงแยกแยะเจตนา (intent) และคำสำคัญ (keyword)
      - ถ้าถามหาของกิน ให้ intent="FOOD"
      - ถ้าถามหาร้านอาหาร ให้ intent="RESTAURANT"
      - ถ้าไม่เกี่ยว ให้ intent="UNKNOWN"
      - สำหรับ keyword ให้ดึง "ชื่ออาหาร" หรือ "ชื่อร้าน" ที่ลูกค้าระบุมา (เช่น "หมูปิ้ง", "เจ๊ไฝ", "กะเพรา")
      - ถ้าลูกค้าพิมพ์กว้างๆ ไม่ได้เจาะจงชื่อ (เช่น "หิวจัง", "กินไรดี") ให้ keyword=null
      
      ตอบกลับมาในรูปแบบ JSON ตามโครงสร้างนี้เท่านั้น:
      {
        "intent": "FOOD หรือ RESTAURANT หรือ UNKNOWN",
        "keyword": "ชื่อเมนูหรือชื่อร้าน หรือ null"
      }
    `;
    const result = await model.generateContent(prompt);
    const jsonText = result.response.text();
    const aiData = JSON.parse(jsonText);
    
    console.log(`✅ AI วิเคราะห์เสร็จสิ้น:`, aiData);
    return aiData;

  } catch (error) {
    if (error.status === 429 || (error.message && error.message.includes('429'))) {
      console.log(`⚠️ WARNING: Gemini API ติด Limit แล้วครับ! - รอบที่ ${apiCallCount}`);
    } else {
      console.error("❌ Gemini API Error ทั่วไป:", error);
    }
    return { intent: "UNKNOWN", keyword: null }; 
  }
}

// ==========================================
// 4. จัดการ Webhook และข้อความ
// ==========================================

app.post('/webhook', line.middleware(config), (req, res) => {
  Promise.all(req.body.events.map(handleEvent))
    .then((result) => res.json(result))
    .catch((err) => {
      console.error(err);
      res.status(500).end();
    });
});

async function handleEvent(event) {
  if (event.type !== 'message') return Promise.resolve(null);

  const fallbackMessages = [
    { type: 'text', text: 'อยากสั่งก็หัดพิมพ์บ้าง ที่เขายังพิมพ์หาได้เลย (Please enter keyword)' } 
  ];

  if (event.message.type !== 'text') {
    return client.replyMessage(event.replyToken, fallbackMessages);
  }

  const userText = event.message.text.trim();
  const restaurantKeywords = ["แนะนำร้านอาหาร"];
  const foodKeywords = ["กินอะไร", "หิวข้าว", "กินอะไรดี"];

  // 🛡️ Step 1 (Hybrid Rule): พิมพ์ตรงตัวเป๊ะๆ 
  if (restaurantKeywords.includes(userText)) {
    console.log(`⚡ ใช้ Rule-based (สุ่มร้านอาหาร)`);
    const selected = restaurantDatabase[Math.floor(Math.random() * restaurantDatabase.length)];
    return client.replyMessage(event.replyToken, createRestaurantFlexMessage(selected));
  } else if (foodKeywords.includes(userText)) {
    console.log(`⚡ ใช้ Rule-based (สุ่มอาหาร)`);
    const selected = foodDatabase[Math.floor(Math.random() * foodDatabase.length)];
    return client.replyMessage(event.replyToken, createFoodFlexMessage(selected));
  }

  if (userText.length > 50) {
    return client.replyMessage(event.replyToken, createWarningFlexMessage());
  }

  // 🧠 Step 2 (AI Mode + Dynamic Search)
  const aiData = await analyzeIntentWithGemini(userText);
  const intent = aiData.intent;
  const keyword = aiData.keyword;
  
  if (intent === "RESTAURANT") {
    let selectedRestaurant = restaurantDatabase[Math.floor(Math.random() * restaurantDatabase.length)];
    
    // 🔍 ถ้า AI จับ keyword ได้ ลองค้นหาในฐานข้อมูลดูว่ามีไหม
    if (keyword) {
      const found = restaurantDatabase.find(r => r.name.includes(keyword) || keyword.includes(r.name));
      if (found) {
        selectedRestaurant = found; // เจอของจริง! เปลี่ยนจากสุ่มมาเจาะจงเลย
        console.log(`🔍 ค้นหาพบร้านอาหาร: ${selectedRestaurant.name}`);
      }
    }
    return client.replyMessage(event.replyToken, createRestaurantFlexMessage(selectedRestaurant));

  } else if (intent === "FOOD") {
    let selectedFood = foodDatabase[Math.floor(Math.random() * foodDatabase.length)];
    
    // 🔍 ถ้า AI จับ keyword (เช่น หมูปิ้ง) ได้ ลองค้นหาในฐานข้อมูลดู
    if (keyword) {
      const found = foodDatabase.find(f => f.name.includes(keyword) || keyword.includes(f.name));
      if (found) {
        selectedFood = found; // เจอของจริง! จัดเมนูที่รีเควสไปเลย
        console.log(`🔍 ค้นหาพบเมนูอาหาร: ${selectedFood.name}`);
      }
    }
    return client.replyMessage(event.replyToken, createFoodFlexMessage(selectedFood));

  } else {
    return client.replyMessage(event.replyToken, fallbackMessages);
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`)); 


 //run when u test 
 // npx ngrok http 3000 spelate terminal