export type TeacherProfileFeature = {
  title: string;
  description: string;
};

export type TeacherProfileCourseFormat = {
  title: string;
  description: string;
  suitableFor: string;
};

export type TeacherProfileFaqItem = {
  question: string;
  answer: string;
};

export type TeacherProfileContent = {
  slug: string;
  experienceHighlights: readonly string[];
  aboutParagraphs: readonly string[];
  teachingFeatures: readonly TeacherProfileFeature[];
  suitableStudents: readonly string[];
  courseFormats: readonly TeacherProfileCourseFormat[];
  teachingProcess: readonly TeacherProfileFeature[];
  faq: readonly TeacherProfileFaqItem[];
  footerCta: {
    title: string;
    description: string;
  };
};

const yehYideProfile: TeacherProfileContent = {
  slug: "yeh-yide",
  experienceHighlights: [
    "六年以上教學經驗",
    "5000+ 堂授課經驗",
    "專攻國高中數學",
  ],
  aboutParagraphs: [
    "葉以德老師專注國中與高中數學教學，擅長將抽象的數學概念，轉化為清楚、可操作的解題步驟，讓學生不再只是「看起來會了」，而是真正理解每個環節為什麼要這樣做",
    "課堂上，葉老師重視引導式提問，鼓勵學生先思考、再嘗試、最後整理他相信數學學習的關鍵，在於幫助學生理解「為什麼」，而不是只記住「怎麼做」",
    "許多原本害怕數學、對解題缺乏信心的學生，在葉老師的陪伴下，逐步找回學習節奏，建立屬於自己的解題方式與自信心",
  ],
  teachingFeatures: [
    {
      title: "引導式提問",
      description:
        "透過循序提問，引導學生自己找到解題方向，培養獨立思考與邏輯推理能力",
    },
    {
      title: "弱點分析",
      description:
        "從作業、測驗與課堂表現中找出學習盲點，針對薄弱環節設計補強計畫",
    },
    {
      title: "錯題整理",
      description:
        "建立系統化的錯題筆記，幫助學生釐清錯誤原因，避免同類型問題一再發生",
    },
    {
      title: "解題策略建立",
      description:
        "不只教會單一題型，更協助學生歸納解題架構，面對變化題型也能靈活應對",
    },
    {
      title: "客製化學習安排",
      description:
        "依學生程度、目標與學習節奏，調整進度與練習強度，讓學習更有效率",
    },
    {
      title: "信心重建陪伴",
      description:
        "從會的地方重新出發，累積成功解題經驗，幫助害怕數學的學生逐步找回學習自信",
    },
  ],
  suitableStudents: [
    "國中會考準備",
    "高中段考準備",
    "學測數學準備",
    "數學基礎不穩的學生",
    "害怕數學、缺乏解題信心的學生",
    "想建立邏輯思維與解題能力的學生",
  ],
  courseFormats: [
    {
      title: "一對一課程",
      description:
        "全程專注個別學習狀況，針對弱點即時調整教學節奏，適合需要深度補強或衝刺的學生",
      suitableFor: "適合：基礎待加強、進度需彈性調整、目標明確的學生",
    },
    {
      title: "小班互動課程",
      description:
        "在適當的學習氛圍中互相討論、共同進步，兼顧互動感與個別關注",
      suitableFor: "適合：喜歡同儕討論、希望穩定學習節奏的學生",
    },
    {
      title: "預錄課程",
      description:
        "彈性安排觀看時間，搭配重點講解與練習，適合需要反覆複習的學習內容",
      suitableFor: "適合：時間較難固定、想自主複習的學生",
    },
  ],
  teachingProcess: [
    {
      title: "預約諮詢",
      description: "透過 LINE 預約，初步了解學習需求與目標",
    },
    {
      title: "學習狀況了解",
      description: "了解目前程度、學習困難與期待，找出最適合的起步方式",
    },
    {
      title: "安排適合課程",
      description: "依年級、目標與學習節奏，建議一對一、小班或預錄課程",
    },
    {
      title: "正式上課",
      description: "開始系統化學習，建立穩定的解題思路與練習節奏",
    },
    {
      title: "定期追蹤學習成效",
      description: "持續檢視進步狀況，調整學習策略，確保方向正確",
    },
  ],
  faq: [
    {
      question: "程度不好可以上課嗎？",
      answer:
        "可以葉老師會從學生目前的理解程度出發，先補足基礎概念，再循序建立信心與解題能力，不需要擔心「跟不上」",
    },
    {
      question: "一對一和小班課程怎麼選？",
      answer:
        "若需要較高頻率的個別指導、進度彈性調整，建議選擇一對一；若希望在互動中學習、同時維持穩定節奏，小班課程會是更好的選擇",
    },
    {
      question: "上課會有教材或作業嗎？",
      answer:
        "會依學生程度與學習目標安排練習內容，並在課後提供適量的複習與作業，幫助鞏固課堂所學",
    },
    {
      question: "多久可以看到學習成效？",
      answer:
        "因學生起點與目標不同而有所差異多數學生在建立穩定學習節奏後，約 1 至 3 個月可感受到解題思路與信心的明顯改變",
    },
    {
      question: "可以先預約諮詢再決定嗎？",
      answer:
        "當然可以歡迎先預約學習評估，我們會依孩子的狀況說明適合的課程方向，再決定是否開始上課",
    },
  ],
  footerCta: {
    title: "想找到適合自己的數學學習方式嗎？",
    description:
      "立即預約學習評估，讓品識學苑協助你安排最適合的課程",
  },
};

const xuXiProfile: TeacherProfileContent = {
  slug: "HSU-Hsi",
  experienceHighlights: [
    "六年以上教學經驗",
    "專攻國高中英文",
    "英文檢定指導",
  ],
  aboutParagraphs: [
    "徐璽老師專注國中與高中英文教學，同時協助學生準備英文檢定她擅長把單字、文法與閱讀放回真實語境中理解，讓學生不再只是死背規則，而是真正建立能理解、能表達、能應考的語言能力",
    "課堂上，徐老師重視聽說讀寫的均衡訓練，會依學生程度調整練習比重，讓基礎待加強的學生也能穩步跟上，並逐步建立開口與應試的信心",
    "無論是段考、會考、學測、分科或是英檢目標，徐老師都會協助學生釐清起點與方向，規劃清楚的學習路徑，陪伴每一位孩子找到適合自己的英文學習節奏",
  ],
  teachingFeatures: [
    {
      title: "語境理解",
      description:
        "把單字與文法放回句子與生活情境中學習，幫助學生記得更久、用得更自然",
    },
    {
      title: "聽說讀寫並進",
      description:
        "依程度調整四技能練習比重，兼顧考試需求與實際溝通能力",
    },
    {
      title: "弱點診斷",
      description:
        "從作業、測驗與課堂表現找出學習盲點，針對薄弱環節安排補強",
    },
    {
      title: "檢定與應考策略",
      description:
        "結合段考、會考與英文檢定題型，培養清楚的解題與作答策略",
    },
    {
      title: "客製化進度",
      description:
        "依學生目標與學習節奏調整進度與練習強度，讓學習更有效率",
    },
    {
      title: "開口練習陪伴",
      description:
        "用低壓、可重複的口說練習，協助學生克服害怕表達的心理，逐步建立說英文的自信",
    },
  ],
  suitableStudents: [
    "國中會考英文準備",
    "高中段考英文準備",
    "學測英文準備",
    "英文檢定準備",
    "英文基礎待加強的學生",
    "害怕開口、缺乏表達信心的學生",
    "想建立穩定英文學習節奏的學生",
    "想提升閱讀理解與寫作表達的學生",
  ],
  courseFormats: [
    {
      title: "一對一課程",
      description:
        "針對個別弱點進行深度指導，依學習節奏彈性調整進度與練習內容",
      suitableFor: "適合：需個別加強、進度彈性需求的學生",
    },
    {
      title: "小班互動課程",
      description:
        "在適當的學習氛圍中練習表達與討論，兼顧互動感與個別關注",
      suitableFor: "適合：喜歡同儕互動、希望穩定學習節奏的學生",
    },
    {
      title: "預錄課程",
      description:
        "彈性複習文法、單字與閱讀技巧，適合需要反覆觀看的學習內容",
      suitableFor: "適合：時間較難固定、想自主複習的學生",
    },
  ],
  teachingProcess: [
    {
      title: "預約諮詢",
      description: "透過 LINE 預約，初步了解學習需求與目標",
    },
    {
      title: "學習狀況了解",
      description: "了解目前程度、學習困難與英文目標，找出適合的起點",
    },
    {
      title: "安排適合課程",
      description: "依程度與目標，建議一對一、小班或預錄課程",
    },
    {
      title: "正式上課",
      description: "開始系統化學習，建立穩定的語感與應試能力",
    },
    {
      title: "定期追蹤學習成效",
      description: "持續檢視進步狀況，調整學習重點與複習策略",
    },
  ],
  faq: [
    {
      question: "程度不好可以上課嗎？",
      answer:
        "可以徐老師會從學生目前的理解程度出發，先補強基礎，再循序建立信心與運用能力，不需要擔心跟不上",
    },
    {
      question: "一對一和小班課程怎麼選？",
      answer:
        "若需要較高頻率的個別指導與彈性進度，建議選擇一對一；若希望在互動中練習表達、維持穩定節奏，小班課程會更適合",
    },
    {
      question: "上課會有教材或作業嗎？",
      answer:
        "會依學習目標安排練習內容，並在課後提供適量複習與作業，幫助鞏固課堂所學",
    },
    {
      question: "多久可以看到學習成效？",
      answer:
        "因起點與目標不同而有所差異多數學生在建立穩定學習節奏後，約 1 至 3 個月可感受到理解、表達或應試信心的改變",
    },
    {
      question: "可以先預約諮詢再決定嗎？",
      answer:
        "當然可以歡迎先預約學習評估，我們會依孩子的狀況說明適合的課程方向，再決定是否開始上課",
    },
  ],
  footerCta: {
    title: "想找到適合自己的英文學習方式嗎？",
    description:
      "立即預約學習評估，讓品識學苑協助你安排最適合的課程",
  },
};

const tsengHsiaoChuProfile: TeacherProfileContent = {
  slug: "tseng-hsiao-chu",
  experienceHighlights: [
    "五年以上英文教學經驗",
    "引導式文法與單字教學",
    "跨國語言教學實務",
  ],
  aboutParagraphs: [
    "曾筱筑老師從事英文教學五年以上，課堂以引導式教學為主，擅長用中英雙語對比說明文法差異，幫助學生把抽象規則轉成可理解、可運用的概念",
    "講解單字時，她通常會再補充同義詞用法與差異，讓學生不只記得中文意思，更能分辨相近詞在語氣與情境上的不同",
  ],
  teachingFeatures: [
    {
      title: "引導式教學",
      description:
        "先釐清學生卡住的地方，再以提問與步驟說明帶出觀念，減少死背、提升理解",
    },
    {
      title: "中英雙語對比",
      description:
        "對照中英文結構差異，協助學生看見母語干擾與常見錯誤，建立正確用法",
    },
    {
      title: "單字與同義詞辨析",
      description:
        "在單字教學中補充相近詞用法與差異，提升閱讀理解與表達精準度",
    },
    {
      title: "文法說清楚",
      description:
        "用簡單易懂的方式拆解文法重點，讓學生知道規則背後的邏輯，而不只是背公式",
    },
    {
      title: "跨文化語言視角",
      description:
        "結合語言與文化經驗，幫助學生理解英文在溝通中的實際用法與學習意義",
    },
    {
      title: "依程度調整節奏",
      description:
        "依學生起點調整說明密度與練習難度，讓基礎待加強的學生也能穩步跟上",
    },
  ],
  suitableStudents: [
    "國中會考英文準備",
    "高中段考英文準備",
    "學測英文準備",
    "文法觀念容易混淆的學生",
    "單字記得住卻用不準的學生",
    "英文基礎待加強的學生",
    "希望老師用中英對照說明的學生",
    "想建立穩定英文理解節奏的學生",
  ],
  courseFormats: [
    {
      title: "一對一課程",
      description:
        "針對個別文法與單字弱點深度指導，依學習節奏彈性調整進度與練習內容",
      suitableFor: "適合：需個別加強、希望釐清觀念的學生",
    },
    {
      title: "小班互動課程",
      description:
        "在引導與討論中練習理解與運用，兼顧互動感與個別關注",
      suitableFor: "適合：喜歡同儕互動、希望穩定學習節奏的學生",
    },
    {
      title: "預錄課程",
      description:
        "可反覆複習文法與單字重點，適合需要多次觀看的學習內容",
      suitableFor: "適合：時間較難固定、想自主複習的學生",
    },
  ],
  teachingProcess: [
    {
      title: "預約諮詢",
      description: "透過 LINE 預約，初步了解學習需求與目標",
    },
    {
      title: "學習狀況了解",
      description: "了解目前程度、文法與單字困難點，找出適合的起點",
    },
    {
      title: "安排適合課程",
      description: "依程度與目標，建議一對一、小班或預錄課程",
    },
    {
      title: "正式上課",
      description: "以引導與對比說明建立理解，再搭配練習鞏固運用",
    },
    {
      title: "定期追蹤學習成效",
      description: "持續檢視進步狀況，調整說明重點與複習策略",
    },
  ],
  faq: [
    {
      question: "程度不好可以上課嗎？",
      answer:
        "可以曾老師會從學生目前理解程度出發，先把基礎觀念講清楚，再循序加入練習，不需要擔心跟不上",
    },
    {
      question: "上課會用很多英文嗎？",
      answer:
        "會依程度調整中英比例基礎待加強時，會多用中英對比協助理解；程度較穩後，再逐步增加英文說明與運用練習",
    },
    {
      question: "一對一和小班課程怎麼選？",
      answer:
        "若需要較高頻率的個別指導與彈性進度，建議選擇一對一；若希望在互動中練習並維持穩定節奏，小班課程會更適合",
    },
    {
      question: "上課會有教材或作業嗎？",
      answer:
        "會依學習目標安排練習內容，並在課後提供適量複習與作業，幫助鞏固課堂所學",
    },
    {
      question: "可以先預約諮詢再決定嗎？",
      answer:
        "當然可以歡迎先預約學習評估，我們會依孩子的狀況說明適合的課程方向，再決定是否開始上課",
    },
  ],
  footerCta: {
    title: "想把英文文法與單字學得更清楚嗎？",
    description:
      "立即預約學習評估，讓品識學苑協助你安排最適合的課程",
  },
};

const liZiYingProfile: TeacherProfileContent = {
  slug: "li-zi-ying",
  experienceHighlights: [
    "四年以上英文教學經驗",
    "中等英文科教師證",
    "TESOL 碩士在學",
  ],
  aboutParagraphs: [
    "李姿穎老師（Melissa）專注國小與國中英文教學，擅長把會考閱讀與文法拆成可操作的解題步驟，幫助學生不再靠盲猜，而是建立清楚的答題邏輯",
    "課堂上，她重視溫暖引導與學習鷹架，會依學生程度拆解練習步驟，並搭配視覺化教具與即時互動，讓基礎待加強的學生也能敢練、敢問，逐步建立英文自信",
  ],
  teachingFeatures: [
    {
      title: "結構化解題 SOP",
      description:
        "以關鍵字定位、首尾段抓主旨與排除法建立會考閱讀解題邏輯，減少盲猜",
    },
    {
      title: "會考英語衝刺",
      description:
        "聚焦主旨題、圖表題與克漏字等常見題型，協助學生建立清楚答題步驟",
    },
    {
      title: "學習鷹架建構",
      description:
        "將複雜概念拆解成可跟上的步驟，協助基礎待加強的學生循序提升",
    },
    {
      title: "溫暖同理引導",
      description:
        "理解學生學習痛點，以正向強化與耐心引導，讓學生敢於開口並建立自信",
    },
    {
      title: "雙語與跨文化視角",
      description:
        "結合 EFL／TESOL 訓練，培養語法理解與語感，幫助學生把規則用回真實情境",
    },
    {
      title: "數位視覺化教具",
      description:
        "運用 Canva 圖像化教學與線上白板互動教材，提升專注與課堂參與",
    },
  ],
  suitableStudents: [
    "國小英文基礎建立",
    "國中英文段考準備",
    "國中會考英文準備",
    "會考閱讀與克漏字需加強的學生",
    "英文基礎待加強、需要鷹架引導的學生",
    "較不敢開口、需要正向鼓勵的學生",
    "希望課堂有更多視覺提示與互動的學生",
    "需要補救教學與穩定學習節奏的學生",
  ],
  courseFormats: [
    {
      title: "一對一課程",
      description:
        "針對個別弱點深度指導，依學習節奏彈性調整解題練習與複習步驟",
      suitableFor: "適合：需個別加強、希望釐清觀念的學生",
    },
    {
      title: "小班互動課程",
      description:
        "在引導與互動中練習理解與解題，兼顧參與感與個別關注",
      suitableFor: "適合：喜歡同儕互動、希望穩定學習節奏的學生",
    },
    {
      title: "預錄課程",
      description:
        "可反覆複習文法與解題重點，適合需要多次觀看的學習內容",
      suitableFor: "適合：時間較難固定、想自主複習的學生",
    },
  ],
  teachingProcess: [
    {
      title: "預約諮詢",
      description: "透過 LINE 預約，初步了解學習需求與目標",
    },
    {
      title: "學習狀況了解",
      description: "了解目前程度、閱讀與文法困難點，找出適合的起點",
    },
    {
      title: "安排適合課程",
      description: "依程度與目標，建議一對一、小班或預錄課程",
    },
    {
      title: "正式上課",
      description: "以解題步驟與鷹架引導建立理解，再搭配練習鞏固運用",
    },
    {
      title: "定期追蹤學習成效",
      description: "持續檢視進步狀況，調整說明重點與複習策略",
    },
  ],
  faq: [
    {
      question: "程度不好可以上課嗎？",
      answer:
        "可以李老師會先了解學生目前卡住的地方，再把複雜概念拆成可跟上的步驟，用鷹架引導循序練習，不需要擔心跟不上",
    },
    {
      question: "上課比較適合國小還是國中？",
      answer:
        "李老師主要授課對象為國小與國中英文會依年級與目標調整內容，國中生也可聚焦會考閱讀與解題練習",
    },
    {
      question: "一對一和小班課程怎麼選？",
      answer:
        "若需要較高頻率的個別指導與彈性進度，建議選擇一對一；若希望在互動中練習並維持穩定節奏，小班課程會更適合",
    },
    {
      question: "上課會有教材或作業嗎？",
      answer:
        "會依學習目標安排練習內容，並在課後提供適量複習與作業，幫助鞏固課堂所學",
    },
    {
      question: "可以先預約諮詢再決定嗎？",
      answer:
        "當然可以歡迎先預約學習評估，我們會依孩子的狀況說明適合的課程方向，再決定是否開始上課",
    },
  ],
  footerCta: {
    title: "想幫孩子把英文學得更有步驟、也更有自信嗎？",
    description:
      "立即預約學習評估，讓品識學苑協助你安排最適合的課程",
  },
};

const linKaiLunProfile: TeacherProfileContent = {
  slug: "lin-kai-lun",
  experienceHighlights: ["五年國文教學經驗"],
  aboutParagraphs: [
    "林楷倫老師專注國中與高中國文教學，面對學生初讀文言文時的生疏與畏怯，她喜歡陪學生放慢腳步，一個字一個字試著翻，例如讀到「故人」，會先請學生想想熟悉的成語「一見如故」——「故」有舊時的意思，「故人」便是老朋友；先從自己會用的詞語找線索，再把字義放回句中，原本陌生的古文也就漸漸讀得親切",
    "她珍惜學生試著用自己的話譯出一句古文的時刻，即使初次翻得生澀，也願意先聽學生為什麼這樣想，再循著上下文一起斟酌字義；希望下一次遇見陌生篇章時，學生能帶著「我可以試試看」的信心讀下去，慢慢讀出古人話裡的情意",
  ],
  teachingFeatures: [
    {
      title: "從熟悉的詞語入手",
      description:
        "遇到陌生古文，先從學生會用的詞語找線索，再把字義放回原句，逐字讀懂文言",
    },
    {
      title: "循著字句提問",
      description:
        "鼓勵學生先說出感受，再回到文中找動詞、景物等線索，讓閱讀理解有憑有據",
    },
    {
      title: "會考與學測統整",
      description:
        "依國中會考與高中學測需求，整理常見字義、閱讀題型與易混淆選項",
    },
    {
      title: "從錯題找回思路",
      description:
        "檢討時請學生說說當初為什麼這樣選，再一起找出漏讀的字詞或轉折",
    },
    {
      title: "放慢腳步讀文言",
      description:
        "不急著一次塞進注釋，陪學生把生澀的篇章讀得更親切、更有信心",
    },
    {
      title: "用自己的話說清楚",
      description:
        "練習把字義與文意用自己的話表達，建立「我可以試試看」的閱讀態度",
    },
  ],
  suitableStudents: [
    "國中國文段考準備",
    "國中會考國文準備",
    "高中國文段考準備",
    "學測國文準備",
    "文言文讀起來生疏、容易畏怯的學生",
    "希望釐清常見字義與閱讀題型的學生",
    "想從錯題找回解題思路的學生",
  ],
  courseFormats: [
    {
      title: "一對一課程",
      description:
        "針對個別文言與閱讀弱點深度指導，依學習節奏彈性調整進度與練習內容",
      suitableFor: "適合：需個別加強、希望釐清字義與文意的學生",
    },
    {
      title: "小班互動課程",
      description:
        "在討論與提問中練習理解與表達，兼顧互動感與個別關注",
      suitableFor: "適合：喜歡同儕互動、希望穩定學習節奏的學生",
    },
    {
      title: "預錄課程",
      description:
        "可反覆複習字義與閱讀重點，適合需要多次觀看的學習內容",
      suitableFor: "適合：時間較難固定、想自主複習的學生",
    },
  ],
  teachingProcess: [
    {
      title: "預約諮詢",
      description: "透過 LINE 預約，初步了解學習需求與目標",
    },
    {
      title: "學習狀況了解",
      description: "了解目前程度、文言與閱讀困難點，找出適合的起點",
    },
    {
      title: "安排適合課程",
      description: "依程度與目標，建議一對一、小班或預錄課程",
    },
    {
      title: "正式上課",
      description: "從熟悉詞語切入字義，再搭配提問與練習鞏固理解",
    },
    {
      title: "定期追蹤學習成效",
      description: "持續檢視進步狀況，調整說明重點與複習策略",
    },
  ],
  faq: [
    {
      question: "文言文很差可以上課嗎？",
      answer:
        "可以的，我們會先從學生已經會用的成語、詞語下手，陪他一個字一個字試著翻，不急著一次塞很多注釋",
    },
    {
      question: "上課適合哪個年級？",
      answer:
        "國中、高中都可以，內容會依年級調整；國中會對齊會考常見字義與閱讀，高中則對齊學測題型與易混淆選項",
    },
    {
      question: "一對一和小班課程怎麼選？",
      answer:
        "想放慢步調、針對文言弱點個別釐清，選一對一比較合適；喜歡一起討論字句、練習把理解說清楚，小班會更適合",
    },
    {
      question: "上課會有教材或作業嗎？",
      answer:
        "會的，會依學習目標安排字義、閱讀與錯題練習，課後也會留適量複習，把課堂上練過的思路再鞏固一次",
    },
    {
      question: "可以先預約諮詢再決定嗎？",
      answer:
        "可以，先預約學習評估即可；我們會依孩子目前的國文狀況說明適合方向，再一起決定要不要開始上課",
    },
  ],
  footerCta: {
    title: "想幫孩子把國文讀得更親切、也更有信心嗎？",
    description:
      "立即預約學習評估，讓品識學苑協助你安排最適合的課程",
  },
};

const teacherProfiles: Record<string, TeacherProfileContent> = {
  "yeh-yide": yehYideProfile,
  "HSU-Hsi": xuXiProfile,
  "tseng-hsiao-chu": tsengHsiaoChuProfile,
  "li-zi-ying": liZiYingProfile,
  "lin-kai-lun": linKaiLunProfile,
};

export function getTeacherProfile(slug: string): TeacherProfileContent | undefined {
  return teacherProfiles[slug];
}
