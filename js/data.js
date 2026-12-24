/**
 * ============================================================================
 * 1. GAME DATA: 6 位虛構喜劇學員 ＋ 西門町 6 位路人女生 ＋ 虛構導師與攝影組台詞
 * ============================================================================
 * 本遊戲為純屬虛構之黑色幽默綜藝喜劇作品，嘲諷誇張「街頭話術文化」與社死尷尬名場面，
 * 角色、機構、台詞與情節均為虛構創作，無涉任何真實人物、課程或事件；
 * 遊戲中沒有「女生好感度」，不論怎麼開口對方都會明確婉拒與吐槽，提醒玩家現實互動請尊重他人意願與界線！
 */
const PLAZA_BG_SHIFT = 0;
const ENCOUNTER_TOTAL = 5; // 每輪實戰挑戰會依序遇到 5 位風格各異的路人女生

// 玩家可扮演的 6 位「純屬虛構」搞笑直男學員
const WEIRD_TARGETS = [
    {
        id: 'anime_otaku',
        name: '動漫泡麵宅・阿哲',
        shortName: '動漫宅阿哲',
        subtitle: '細框眼鏡、微油亂髮、穿褪色美少女長袖T的母胎單身男',
        stars: '★☆☆☆☆',
        difficultyLabel: '初階魯蛇',
        badgeColor: '#22c55e',
        accentHex: 0x22c55e,
        scoreMultiplier: 1.0,
        startAnger: 22,
        quirkTag: '發抖動漫宅',
        outfitColors: { hair: '#17191f', top: '#dfd8c8', inner: '#c7bfb0', pant: '#374151', shoe: '#9ca3af', glasses: true, prop: 'anime_tee' },
        desc: '全身發抖盯著女生看、一緊張就飆出動漫台詞！綜藝熱度倍率 x1.0，最常變成導師頻道入門搞笑 NG 素材。',
        studentLines: [
            '「那、那個…不好意思打擾一下！」',
            '「對不起我太緊張手一直在抖…」',
            '「手冊上說要先展現眼神自信…」'
        ],
        burnLines: [
            '「嗚哇別叫巡邏員警！我只是照手冊背台詞而已！」',
            '「不要拍成迷因放到社群上啦我媽會看到！」',
            '「Mr.Johnson你怎麼丟下我自己跑去買飲料了！！」'
        ]
    },
    {
        id: 'plaid_gamer',
        name: '電競肥宅・大胖',
        shortName: '電競宅大胖',
        subtitle: '脖掛電競耳機、穿咖啡格紋襯衫拿手搖紅茶的萬年銅牌宅',
        stars: '★★☆☆☆',
        difficultyLabel: '課金魯蛇',
        badgeColor: '#eab308',
        accentHex: 0xeab308,
        scoreMultiplier: 1.3,
        startAnger: 25,
        quirkTag: '實況蝦男派',
        outfitColors: { hair: '#18181b', top: '#785a46', inner: '#cfc7b8', pant: '#475569', shoe: '#64748b', glasses: false, prop: 'headset_tea', chubby: true },
        desc: '把街頭互動當成遊戲 NPC 按對話鍵、滿嘴實況用語！綜藝熱度倍率 x1.3，極易被路人拍成迷因吐槽。',
        studentLines: [
            '「安安！這波開場怎樣算空大？」',
            '「等我先吸一口紅茶壓壓驚…」',
            '「老師在後面瘋狂比暗號了…」'
        ],
        burnLines: [
            '「GG！這波直接原地社死進入冷卻時間了！」',
            '「別錄影啦！發上社群我會被朋友笑一輩子！」',
            '「劇組居然把我發呆的畫面剪進 NG 花絮啦！」'
        ]
    },
    {
        id: 'pin_gloomy',
        name: '陰鬱痛包男・小宇',
        shortName: '痛包男小宇',
        subtitle: '油長中分瀏海遮眼、背帶別滿動漫胸章、提超商塑膠袋的邊緣男',
        stars: '★★★☆☆',
        difficultyLabel: '邊緣魯蛇',
        badgeColor: '#38bdf8',
        accentHex: 0x38bdf8,
        scoreMultiplier: 1.6,
        startAnger: 28,
        quirkTag: '背後靈驚悚派',
        outfitColors: { hair: '#111318', top: '#273248', inner: '#1e293b', pant: '#3f473c', shoe: '#334155', glasses: false, prop: 'pins_bag' },
        desc: '走路沒聲音突然出現讓人嚇一跳，女生第一秒就想閃遠！開局尷尬度偏高，綜藝熱度倍率 x1.6。',
        studentLines: [
            '「…不好意思…我剛站在旁邊很久了…」',
            '「…塑膠袋裡只是茶葉蛋不是什麼奇怪的東西…」',
            '「…陽光好刺眼…為什麼大家都在看我…」'
        ],
        burnLines: [
            '「…員警大哥我真的不是怪人…只是不會看場合…」',
            '「…塑膠袋破掉茶葉蛋滾到路人腳邊了…」',
            '「…我就知道出門社恐一定會大爆發…」'
        ]
    },
    {
        id: 'noodle_hoodie',
        name: '超商泡麵男・阿緯',
        shortName: '泡麵男阿緯',
        subtitle: '炸毛刺蝟亂髮、黑帽T配灰棉褲與運動拖鞋、手端泡麵來上課',
        stars: '★★★☆☆',
        difficultyLabel: '躺平魯蛇',
        badgeColor: '#fb923c',
        accentHex: 0xfb923c,
        scoreMultiplier: 2.0,
        startAnger: 30,
        quirkTag: '噴湯奇葩派',
        outfitColors: { hair: '#14161b', top: '#1f232b', inner: '#18181b', pant: '#9ca3af', shoe: '#1e293b', glasses: true, prop: 'cup_noodle' },
        desc: '穿拖鞋端著泡麵在逛街區找人聊天，荒謬感滿點！每次開口都讓人一頭霧水，綜藝熱度倍率高達 x2.0！',
        studentLines: [
            '「等一下我先把這口泡麵吞下去…」',
            '「穿拖鞋端泡麵搭話不是比較親民嗎？」',
            '「小心喔這碗海鮮湯很燙…」'
        ],
        burnLines: [
            '「慘了講話差點噴到旁邊路人被嚴肅勸離了！」',
            '「我的拖鞋跟泡麵碗差點變成社群迷因了啦！」',
            '「導師你把這段剪成搞笑 NG 縮圖也太狠了吧！」'
        ]
    },
    {
        id: 'tcg_duelist',
        name: '卡店遊戲王・阿豪',
        shortName: '遊戲王阿豪',
        subtitle: '微胖中分傻笑、穿軍綠外套、隨身捧著閃卡牌組的卡店常客',
        stars: '★★★★☆',
        difficultyLabel: '中二魯蛇',
        badgeColor: '#a855f7',
        accentHex: 0xa855f7,
        scoreMultiplier: 2.5,
        startAnger: 32,
        quirkTag: '中二抽卡派',
        outfitColors: { hair: '#18181b', top: '#3f6244', inner: '#d6cfc2', pant: '#27303f', shoe: '#475569', glasses: false, prop: 'tcg_cards', chubby: true },
        desc: '謎之自信爆棚，總想對路人發動陷阱卡與中二宣言！尷尬與吐槽雙倍引爆，綜藝熱度 x2.5！',
        studentLines: [
            '「現在發動話術筆記裡的覆蓋卡！」',
            '「在我的自我介紹結束前請先聽我說！」',
            '「妳相信牌組與搭話的羈絆嗎？」'
        ],
        burnLines: [
            '「嗚哇直接踩到超大型社交地雷卡了！」',
            '「我的限量閃卡掉滿地還被路人拍成迷因啦！！」',
            '「Mr.Johnson居然把我的中二台詞剪成鬼畜短片！」'
        ]
    },
    {
        id: 'mrt_backpack',
        name: '捷運抱包男・阿凱',
        shortName: '抱包男阿凱',
        subtitle: '重度黑眼圈掛有線耳機、灰刷毛外套、雙手死死抱緊背包的工程宅',
        stars: '★★★★★',
        difficultyLabel: '終極怪人',
        badgeColor: '#ef4444',
        accentHex: 0xef4444,
        scoreMultiplier: 3.2,
        startAnger: 35,
        quirkTag: '死抱背包擋路宅',
        outfitColors: { hair: '#16181d', top: '#8c928e', inner: '#1f2937', pant: '#262b36', shoe: '#4b5563', glasses: true, prop: 'hug_backpack' },
        desc: '雙手抱緊背包大口喘氣站得筆直背誦話術！開局對方警戒值最高，綜藝熱度倍率 x3.2！',
        studentLines: [
            '「（抱緊背包立正站好）報、報告發起打招呼請求！」',
            '「筆記規定沒念完三行不能轉身離開…」',
            '「大腦 CPU 過熱當機…要繼續背下一句台詞…」'
        ],
        burnLines: [
            '「員警大哥拍謝！我只是太緊張背台詞忘記讓路！」',
            '「404 Not Found！我的呆滯表情變成社群搞笑迷因了！」',
            '「勇氣值歸零還成了節目組最愛用的 NG 範例嗚嗚…」'
        ]
    }
];

const PLAYABLE_STUDENTS = WEIRD_TARGETS;

// 西門町 6 位外型風格各異、重視邊界感的漂亮女生名單（全程對硬背話術與大陣仗跟拍相當反感！）
const XIMENDING_GIRLS = [
    {
        id: 'boba_sweet',
        name: '小柔',
        fullTitle: '甜美手搖飲女大生・小柔',
        tag: '溫柔甜美系',
        spot: '商店街手搖飲店前',
        accent: '#f43f5e',
        accentHex: 0xf43f5e,
        hairColor: '#5c3a28',
        hairStyle: 'long_wave',
        topColor: '#fdf8f0',
        innerColor: '#fbcfe8',
        skirtColor: '#64748b',
        prop: 'boba',
        personality: '表面溫和但防備心極高，最討厭被陌生人背稿硬聊與鏡頭對拍，被糾纏會立刻請巡邏員警協調或上網吐槽！'
    },
    {
        id: 'chic_model',
        name: '薇薇',
        fullTitle: '高冷潮牌模特姊姊・薇薇',
        tag: '酷颯御姊系',
        spot: '徒步區潮牌旗艦店外',
        accent: '#0ea5e9',
        accentHex: 0x0ea5e9,
        hairColor: '#14161c',
        hairStyle: 'straight_long',
        topColor: '#1e222b',
        innerColor: '#ffffff',
        skirtColor: '#2d3748',
        prop: 'chic_bag',
        personality: '氣場強大眼神冰冷的平面模特，一秒看穿誇張套路話術，誰敢硬聊就當場回嘴吐槽甚至開直播提醒大家！'
    },
    {
        id: 'artsy_bob',
        name: '晴晴',
        fullTitle: '日系文青紅樓女孩・晴晴',
        tag: '日系清新系',
        spot: '西門紅樓與廣場街角',
        accent: '#10b981',
        accentHex: 0x10b981,
        hairColor: '#3e2a20',
        hairStyle: 'bob_clip',
        topColor: '#e7dccb',
        innerColor: '#f8fafc',
        skirtColor: '#f5f0e6',
        prop: 'camera',
        personality: '背著復古相機拍照的設計系女孩，最討厭拍照時被打擾與亂入鏡頭，被打擾會嚴肅請保全協助維持空間！'
    },
    {
        id: 'kpop_dancer',
        name: '娜娜',
        fullTitle: '微辣街舞練習生・娜娜',
        tag: '陽光甜辣系',
        spot: '徒步區街舞廣場旁',
        accent: '#f59e0b',
        accentHex: 0xf59e0b,
        hairColor: '#85522d',
        hairStyle: 'high_ponytail',
        topColor: '#1e3a8a',
        innerColor: '#18181b',
        skirtColor: '#a8a29e',
        prop: 'headphones',
        personality: '在廣場練舞的甜辣練習生，脾氣直爽完全不吃土味套路，被搞到煩會直接和整團舞友一起把尬聊拍成迷因！'
    },
    {
        id: 'beauty_consultant',
        name: '語嫣',
        fullTitle: '氣質香氛美妝姊姊・語嫣',
        tag: '知性輕熟系',
        spot: '美妝百貨騎樓外',
        accent: '#d946ef',
        accentHex: 0xd946ef,
        hairColor: '#4a2128',
        hairStyle: 'glam_curls',
        topColor: '#d4b895',
        innerColor: '#18181b',
        skirtColor: '#18181b',
        prop: 'boutique_bag',
        personality: '百貨香氛櫃姊，閱人無數對油膩台詞零容忍，一開口就能把搭話客吐槽到懷疑人生並請商場保全勸導！'
    },
    {
        id: 'otaku_beauty',
        name: '小葵',
        fullTitle: '日系甜酷動漫美女・小葵',
        tag: '反差二次元女神',
        spot: '動漫商場一樓出口',
        accent: '#8b5cf6',
        accentHex: 0x8b5cf6,
        hairColor: '#15151c',
        hairStyle: 'ribbon_twins',
        topColor: '#ffffff',
        innerColor: '#18181b',
        skirtColor: '#1e1b2e',
        prop: 'anime_bag',
        personality: '剛逛完商場的日系動漫迷，極度重視社交距離，被沒邊界感的台詞打擾會直接冷漠吐槽讓全場瞬間社死！'
    }
];

// 相容舊版引用名稱
const PASSERSBY_POOL = XIMENDING_GIRLS;

// 虛構講師 Mr.Johnson場邊搞笑瞎指揮與綜藝剪輯台詞
const JOHNSON_TIPS = [
    'Mr.Johnson：「她皺眉只是在思考啦！照手冊再試一句看看，別怯場！」',
    'Mr.Johnson：「怕什麼？話術筆記都背熟了，拿出勇氣上前打招呼！」',
    'Mr.Johnson：「語氣要大方自然！保持微笑，不要一直盯著地板看！」',
    'Mr.Johnson：「助教麥克風收音好一點！這段節目效果一定超好！」'
];

const JOHNSON_BURN_TAUNTS = [
    'Mr.Johnson：「哎呀巡邏員警來關心了！我先在旁邊綁個鞋帶，同學自己加油喔！」',
    'Mr.Johnson：「笑死直接被路人拍成迷因短片！這段配個罐頭笑聲超有綜藝感！」',
    'Mr.Johnson：「別拍到我啦！把鏡頭特寫學員呆住的表情，拿來當下週搞笑 NG 花絮！」',
    'Mr.Johnson：「節奏太尷尬直接冷場啦！沒關係，擦乾冷汗我們看下一題！」'
];

const JOHNSON_SUCCESS_LINES = JOHNSON_BURN_TAUNTS;

const CAMERAMAN_IDLE = [
    'REC 鏡頭鎖定下一位路過女生…',
    'REC 毛茸麥克風準備就緒，記錄社死實戰',
    'REC Mr.Johnson隨時準備假裝路過綁鞋帶'
];

const CAMERAMAN_TALK = [
    'REC 女生眉頭已經皺起來了！尷尬值飆升中！',
    'REC 路人都在側目了，她快要冷漠回絕或吐槽了！',
    'REC 現場氣氛凝結到最高點！'
];

const CAMERAMAN_BURN = [
    'REC 大翻車啦！這集搞笑 NG 縮圖封面有了！',
    'REC Mr.Johnson一秒低頭裝路人，綜藝效果滿分！',
    'REC 拍到學員原地石化名場面！節目熱度要爆了！'
];

const CAMERAMAN_OK = CAMERAMAN_BURN;

const GAME_STATE = {
    selectedTarget: WEIRD_TARGETS[0],
    lastResult: null
};

/**
 * ============================================================================
 * 2. RENDER SETTINGS & SHARED CONSTANTS
 * ============================================================================
 */
const GAME_W = 540;
const GAME_H = 960;
const RENDER_SCALE = 2;
const ADD = Phaser.BlendModes.ADD;

const FONT_SANS = '"Noto Sans TC", "Plus Jakarta Sans", "PingFang TC", "Microsoft JhengHei", sans-serif';
const FONT_SERIF = FONT_SANS;
const FONT_UI = FONT_SANS;
const FONT_TITLE = FONT_SANS;
const FONT_NUM = '"Plus Jakarta Sans", "Noto Sans TC", sans-serif';
const INK = '#0f172a';
const PAPER = 0xfffdf7;

const IS_LOCAL_FILE = location.protocol === 'file:';

(function patchTextResolution() {
    const factory = Phaser.GameObjects.GameObjectFactory.prototype;
    const createText = factory.text;
    factory.text = function (x, y, text, style) {
        return createText.call(this, x, y, text, { ...style, resolution: RENDER_SCALE });
    };
})();
