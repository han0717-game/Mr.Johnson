/**
 * ============================================================================
 * 1. GAME DATA: 6 位母胎單身魯蛇男學員 ＋ 西門町 6 位漂亮女生 ＋ 講師強生與助教台詞
 * ============================================================================
 * 本遊戲為虛構黑色幽默諷刺作品，嘲諷浮誇「街頭搭訕實戰課」與盲目背誦話術文化：
 * 遊戲中完全沒有「女生好感度」！現實裡路人無端被攔下搭話＋旁邊還有人拿毛茸麥克風偷拍，
 * 不論你怎麼問話女生都極度反感，最後引爆女生怒火，害學員被警察抓／PO上網公審／被強生當成素材！
 */
const PLAZA_BG_SHIFT = 0;
const ENCOUNTER_TOTAL = 5; // 每輪西門町實戰課會依序惹毛 5 位不同風格的漂亮女生

// 玩家可扮演的 6 位「母胎單身魯蛇男」學員（參考真人魯蛇宅男群像）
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
        desc: '全身發抖盯著女生看、一緊張就飆出動漫台詞！炎上流量倍率 x1.0，最常淪為強生頻道入門韭菜素材。',
        studentLines: [
            '「那、那個…不好意思打擾一下！」',
            '「對不起我太緊張手一直在抖…」',
            '「強生老師說要先死盯著眼睛三秒…」'
        ],
        burnLines: [
            '「嗚哇別報警！我只是照強生老師教的話術背的！」',
            '「不要拍我放上 Dcard 啦我媽會看到！」',
            '「強生老師你怎麼丟下我自己跑掉了！！」'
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
        desc: '把街頭女生當成遊戲 NPC 按對話鍵、滿嘴實況幹話！炎上流量倍率 x1.3，極易被錄影 PO 上 Threads 公審。',
        studentLines: [
            '「安安！這波開場怎樣算空大？」',
            '「等我先吸一口紅茶壓壓驚…」',
            '「強生老師在後面瘋狂 PING 我問號了…」'
        ],
        burnLines: [
            '「GG！這波直接進派出所蹲冷卻時間了！」',
            '「別錄影啦！上傳脆我會被聊天室笑一輩子！」',
            '「檢舉強生老師惡意送頭切割學員啦！」'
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
        desc: '走路完全沒聲音像背後靈突然貼近，女生第一秒就想尖叫報警！開局爆炸值偏高，炎上流量倍率 x1.6。',
        studentLines: [
            '「…不好意思…我站在妳後面很久了…」',
            '「…塑膠袋裡只是茶葉蛋不是危險物品…」',
            '「…陽光好刺眼…為什麼大家都在看我…」'
        ],
        burnLines: [
            '「…警察先生我真的不是跟蹤狂…是強生叫我貼上去的…」',
            '「…塑膠袋破掉茶葉蛋滾到員警腳邊了…」',
            '「…我就知道出門只會被拍上網公審…」'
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
        desc: '穿拖鞋端著熱泡麵在西門町攔女生講話，海鮮湯汁隨時噴濺！荒謬感滿點，炎上流量倍率高達 x2.0！',
        studentLines: [
            '「等一下我先把這口泡麵吞下去…」',
            '「穿拖鞋端泡麵搭訕不是比較自然嗎？」',
            '「小心喔這碗海鮮湯很燙…」'
        ],
        burnLines: [
            '「慘了講話噴出一根泡麵惹毛她報警了！」',
            '「我的藍白拖跟泡麵碗被拍上 Threads 熱門了啦！」',
            '「強生老師你拿我打翻泡麵的畫面當廣告太狠了吧！」'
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
        desc: '謎之自信爆棚，總想對西門町女生發動陷阱卡與中二決鬥宣言！尷尬與怒氣雙倍引爆，炎上流量 x2.5！',
        studentLines: [
            '「現在發動強生老師教的覆蓋話術卡！」',
            '「在我的回合結束前妳不能走！」',
            '「妳相信牌組與搭訕的羈絆嗎？」'
        ],
        burnLines: [
            '「嗚哇直接踩到漢中街派出所的強制脫出裝置！」',
            '「我的限量閃卡散落一地還被女生錄影公審啦！！」',
            '「強生老師居然把我的決鬥宣言剪成鬼畜 Shorts！」'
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
        desc: '雙手死抱背包大口喘氣擋在女生正前方背誦強生 SOP！開局女生警戒爆炸值最高，炎上流量倍率 x3.2！',
        studentLines: [
            '「（死抱背包擋住路）報、報告發起搭訕請求！」',
            '「強生老師規定沒講完三句不能讓開…」',
            '「大腦 CPU 過熱當機…要繼續背下一句話術…」'
        ],
        burnLines: [
            '「警察大人饒命！是強生逼我擋路三秒鎖定的！」',
            '「404 Not Found！我的正臉在 Dcard 跟脆上紫爆社死了！」',
            '「九千九百八十塊被騙走還成了強生百萬點閱小丑嗚嗚…」'
        ]
    }
];

const PLAYABLE_STUDENTS = WEIRD_TARGETS;

// 西門町 6 位外型風格各異、精緻漂亮的女生名單（全程極度討厭被陌生怪人攔路搭訕與偷拍！）
const XIMENDING_GIRLS = [
    {
        id: 'boba_sweet',
        name: '小柔',
        fullTitle: '甜美手搖飲女大生・小柔',
        tag: '溫柔甜美系',
        spot: '漢中街黑糖珍奶店前',
        accent: '#f43f5e',
        accentHex: 0xf43f5e,
        hairColor: '#5c3a28',
        hairStyle: 'long_wave',
        topColor: '#fdf8f0',
        innerColor: '#fbcfe8',
        skirtColor: '#64748b',
        prop: 'boba',
        personality: '表面溫和但防備心極高，在六號出口最痛恨背稿搭訕客與偷拍鏡頭，被糾纏立刻報警或發 Dcard！'
    },
    {
        id: 'chic_model',
        name: '薇薇',
        fullTitle: '高冷潮牌模特姊姊・薇薇',
        tag: '酷颯御姊系',
        spot: '西門徒步區潮牌旗艦店外',
        accent: '#0ea5e9',
        accentHex: 0x0ea5e9,
        hairColor: '#14161c',
        hairStyle: 'straight_long',
        topColor: '#1e222b',
        innerColor: '#ffffff',
        skirtColor: '#2d3748',
        prop: 'chic_bag',
        personality: '氣場強大眼神冰冷的平面模特，一秒看穿強生 PUA 爛話術，誰敢糾纏絕對當街開 IG 直播萬人公審！'
    },
    {
        id: 'artsy_bob',
        name: '晴晴',
        fullTitle: '日系文青紅樓女孩・晴晴',
        tag: '日系清新系',
        spot: '西門紅樓與六號出口街角',
        accent: '#10b981',
        accentHex: 0x10b981,
        hairColor: '#3e2a20',
        hairStyle: 'bob_clip',
        topColor: '#e7dccb',
        innerColor: '#f8fafc',
        skirtColor: '#f5f0e6',
        prop: 'camera',
        personality: '背著復古相機在紅樓拍照的設計系女孩，極度厭惡陌生怪人靠近搭話，抓到偷拍直接叫警察依肖像權究責！'
    },
    {
        id: 'kpop_dancer',
        name: '娜娜',
        fullTitle: '微辣街舞練習生・娜娜',
        tag: '陽光甜辣系',
        spot: '武昌街徒步區街舞廣場旁',
        accent: '#f59e0b',
        accentHex: 0xf59e0b,
        hairColor: '#85522d',
        hairStyle: 'high_ponytail',
        topColor: '#1e3a8a',
        innerColor: '#18181b',
        skirtColor: '#a8a29e',
        prop: 'headphones',
        personality: '在武昌街練舞的甜辣練習生，脾氣火爆完全不吃搭訕套路，惹毛她會直接號召整團舞者反拍上傳 Reels！'
    },
    {
        id: 'beauty_consultant',
        name: '語嫣',
        fullTitle: '氣質香氛美妝姊姊・語嫣',
        tag: '知性輕熟系',
        spot: '漢中街美妝百貨騎樓',
        accent: '#d946ef',
        accentHex: 0xd946ef,
        hairColor: '#4a2128',
        hairStyle: 'glam_curls',
        topColor: '#d4b895',
        innerColor: '#18181b',
        skirtColor: '#18181b',
        prop: 'boutique_bag',
        personality: '漢中街美妝百貨香氛櫃姐，看盡西門町各種油膩瞎男，一開口就能把搭訕客洗臉到懷疑人生並叫樓管報警！'
    },
    {
        id: 'otaku_beauty',
        name: '小葵',
        fullTitle: '日系甜酷動漫美女・小葵',
        tag: '反差二次元女神',
        spot: '萬年商業大樓一樓出口',
        accent: '#8b5cf6',
        accentHex: 0x8b5cf6,
        hairColor: '#15151c',
        hairStyle: 'ribbon_twins',
        topColor: '#ffffff',
        innerColor: '#18181b',
        skirtColor: '#1e1b2e',
        prop: 'anime_bag',
        personality: '剛逛完萬年大樓的日系甜酷動漫美女，最痛恨裝熟怪人攔路騷擾，一爆炸立刻在噗浪與脆雙平台發動炎上！'
    }
];

// 相容舊版引用名稱
const PASSERSBY_POOL = XIMENDING_GIRLS;

// 講師強生（Mr. Johnson）場邊瞎指揮與無情切割收割台詞
const JOHNSON_TIPS = [
    '強生：「她臉臭代表在矜持！別管她翻白眼，繼續照我的話術硬問！」',
    '強生：「怕什麼？九千九百八十塊都繳了，給我擋在她前面開口！」',
    '強生：「她後退一步你就往前貼兩步！這叫強者框架懂不懂！」',
    '強生：「助教毛茸麥克風靠過去一點！她越生氣這集流量越高！」'
];

const JOHNSON_BURN_TAUNTS = [
    '強生：「喂警察來了我不認識他喔！助教快把他的慘狀拍下來當下集預告！」',
    '強生：「笑死直接被女生拿手機反拍公審！這段剪成反面教材穩破百萬點閱！」',
    '強生：「千萬別拍到我的臉！把鏡頭拉近學員崩潰的表情，拿來賣 29,800 進階班！」',
    '強生：「這學員完全沒照我的框架走才會翻車！學費恕不退還，換下一位！」'
];

const JOHNSON_SUCCESS_LINES = JOHNSON_BURN_TAUNTS;

const CAMERAMAN_IDLE = [
    'REC 鏡頭鎖定下一位無辜路過美女…',
    'REC 毛茸麥克風偷偷對準，準備拍翻車現場',
    'REC 強生老師隨時準備裝路人逃跑中'
];

const CAMERAMAN_TALK = [
    'REC 女生眉頭已經皺起來了！怒氣飆升中！',
    'REC 路人都在側目了，她快要拿手機反拍或報警了！',
    'REC 現場尷尬跟火藥味突破天際！'
];

const CAMERAMAN_BURN = [
    'REC 大爆炸啦！這集炎上縮圖封面有了！',
    'REC 強生老師一秒切割學員，流量密碼入袋！',
    'REC 拍到學員被洗臉名場面！觀看數要爆了！'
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
