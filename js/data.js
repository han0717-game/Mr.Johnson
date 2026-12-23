/**
 * ============================================================================
 * 1. GAME DATA: 可扮演的 6 位怪人學生 ＋ 百貨捷運站虛構成年路人 ＋ Mr. Johnson 與攝影助教台詞
 * ============================================================================
 * 本遊戲為虛構黑色幽默諷刺作品，嘲諷浮誇「街頭搭訕實戰課」與側拍文化；
 * 對方皆為虛構成年百貨／捷運路人，只要對方婉拒或尬度破百便會禮貌離開，絕不尾隨或騷擾。
 */
const PLAZA_BG_SHIFT = 0;
const TALK_GOAL = 10; // Mr. Johnson 規定：每人至少搭訕 10 位！

// 玩家可扮演的 6 位「魯蛇／宅男／怪咖」學生（越難的角色學分倍率越高，但尬度升越快）
const WEIRD_TARGETS = [
    {
        id: 'plaid_otaku',
        name: '母胎格紋宅・阿宏',
        shortName: '格紋宅阿宏',
        subtitle: '紅藍格紋襯衫紮褲子、背超大筆電包的緊張新人',
        stars: '★☆☆☆☆',
        difficultyLabel: '簡單',
        badgeColor: '#2ecc71',
        accentHex: 0x2ecc71,
        heatRate: 28,
        coolRate: 38,
        sweetWidth: 40,
        scoreMultiplier: 1.0,
        burnPenalty: 160,
        talkSpeed: 42, // 對話進度每秒填充 %
        plazaPos: { x: 96, y: 396 },
        tagOffsetY: -54,
        desc: '語氣老實又愛冒冷汗，尬度升溫慢、容錯率高，新手學生首選！',
        studentLines: [
            '「欸哈囉！我沒有要推銷喔」',
            '「那個…你購物袋配色好好看」',
            '「不好意思打擾一下，請問…」',
            '「今天百貨冷氣好像很涼吼！」'
        ],
        burnLines: [
            '「嗚哇我講錯話了！」',
            '「對不起我社恐發作了！」',
            '「助教不要拍我臉啦！」',
            '「忘詞了！白板寫什麼？」'
        ],
        joyLines: ['耶！聊起來了！', '好像沒想像可怕', '成功接話了！', '老師有看到嗎！']
    },
    {
        id: 'li_zhang',
        name: '里長伯・阿財',
        shortName: '阿財伯',
        subtitle: '穿綠色背心、習慣隨身攜帶大聲公與面紙包的阿伯',
        stars: '★★☆☆☆',
        difficultyLabel: '適中',
        badgeColor: '#f1c40f',
        accentHex: 0xf1c40f,
        heatRate: 38,
        coolRate: 35,
        sweetWidth: 32,
        scoreMultiplier: 1.5,
        burnPenalty: 280,
        talkSpeed: 46,
        plazaPos: { x: 270, y: 382 },
        tagOffsetY: -54,
        desc: '親和力點滿但超容易扯到社區巡守與連署書，別聊得太嗨！',
        studentLines: [
            '「小姐！我沒有要推銷喔」',
            '「先拿包濕紙巾擦個手啦！」',
            '「這條捷運出口燈很亮對吧」',
            '「老師叫我來練年輕人話術！」'
        ],
        burnLines: [
            '「糟糕忘記關大聲公了！」',
            '「怎麼又講成競選政見！」',
            '「哎喲嘴瓢講成里民大會！」',
            '「助教這段剪掉別放啦！」'
        ],
        joyLines: ['喔～有禮貌！', '薑還是老的辣', '送她兩包面紙！', '有前途喔！']
    },
    {
        id: 'tarot_mystic',
        name: '塔羅中二哥・阿玄',
        shortName: '塔羅阿玄',
        subtitle: '披破斗篷戴圓墨鏡、硬把搭訕講成占卜的怪咖',
        stars: '★★★☆☆',
        difficultyLabel: '困難',
        badgeColor: '#e67e22',
        accentHex: 0xe67e22,
        heatRate: 48,
        coolRate: 32,
        sweetWidth: 25,
        scoreMultiplier: 2.3,
        burnPenalty: 480,
        talkSpeed: 50,
        plazaPos: { x: 444, y: 396 },
        tagOffsetY: -54,
        desc: '開口必提水逆與水晶球，氣場太濃尬度飆超快，需要適時閉嘴！',
        studentLines: [
            '「哈囉！我沒有要推銷喔」',
            '「星象說今天會遇見妳」',
            '「妳手上這杯茶很有靈氣」',
            '「感覺咱倆磁場有點同步」'
        ],
        burnLines: [
            '「逆位高塔！我社死了！」',
            '「水晶球反光太閃啦！」',
            '「怎麼聽起來像在算命！」',
            '「水逆害我語無倫次！」'
        ],
        joyLines: ['命運齒輪轉動', '星象大吉！', '氣場穩住了！', '有點東西喔～']
    },
    {
        id: 'store_clerk',
        name: '大夜厭世宅・阿豪',
        shortName: '店員阿豪',
        subtitle: '黑眼圈發紫、剛下大夜班眼神放空的極限社畜',
        stars: '★★★★☆',
        difficultyLabel: '地獄',
        badgeColor: '#e74c3c',
        accentHex: 0xe74c3c,
        heatRate: 62,
        coolRate: 30,
        sweetWidth: 18,
        scoreMultiplier: 3.4,
        burnPenalty: 720,
        talkSpeed: 56,
        plazaPos: { x: 136, y: 506 },
        tagOffsetY: -54,
        desc: '肌肉記憶太強，一緊張就會問「載具要刷嗎」，極考驗控溫！',
        studentLines: [
            '「欸等一下，沒有要推銷喔」',
            '「那個…今天天氣還不錯吧」',
            '「這家飲料店的冰塊剛剛好」',
            '「哈囉，順路跟妳打聲招呼」'
        ],
        burnLines: [
            '「慘了脫口問載具要刷嗎！」',
            '「居然問她要不要微波…」',
            '「大夜腦袋當機社死中！」',
            '「我真的只想回家睡覺…」'
        ],
        joyLines: ['…居然成功了。', '沒講成結帳詞！', '…還行吧。', '少見的順利。']
    },
    {
        id: 'iron_guard',
        name: '退休拳王・鐵拳伯',
        shortName: '鐵拳伯',
        subtitle: '聲音宏亮、講話像軍中點名的退休保全大叔',
        stars: '★★★★★',
        difficultyLabel: '傳說',
        badgeColor: '#c084fc',
        accentHex: 0xc084fc,
        heatRate: 76,
        coolRate: 28,
        sweetWidth: 14,
        scoreMultiplier: 4.8,
        burnPenalty: 1000,
        talkSpeed: 62,
        plazaPos: { x: 270, y: 514 },
        tagOffsetY: -54,
        desc: '站姿筆直聲音大到整層百貨都聽見！超易破百尬度但分數爆高！',
        studentLines: [
            '「報告！我沒有要推銷喔！」',
            '「小姐妳走這條線很穩！」',
            '「請問百貨幾樓有賣茶葉？」',
            '「今天微風吹得很有節奏！」'
        ],
        burnLines: [
            '「不小心喊成稍息立正！」',
            '「緊張到直接吹起哨子！」',
            '「全廣場都在看我啦！！」',
            '「這比當年擂台還緊張！」'
        ],
        joyLines: ['氣勢如虹！', '哼，不賴嘛！', '比老師還有膽！', '順利過關！']
    },
    {
        id: 'pigeon_king',
        name: '淡水墨鏡鴿王・咕咕帝',
        shortName: '咕咕帝',
        subtitle: '硬混進報名名單、只會咕咕叫的傳說級墨鏡神獸',
        stars: '★★★★★',
        difficultyLabel: '荒謬',
        badgeColor: '#38bdf8',
        accentHex: 0x38bdf8,
        heatRate: 88,
        coolRate: 27,
        sweetWidth: 11,
        scoreMultiplier: 6.5,
        burnPenalty: 1300,
        talkSpeed: 68,
        plazaPos: { x: 404, y: 508 },
        tagOffsetY: -54,
        desc: '沒人知道牠怎麼繳的學費，靠歪頭裝帥硬上！最高六倍半倍率！',
        studentLines: [
            '「咕嚕咕！（沒要推銷喔）」',
            '「咕～！（遞出半根薯條）」',
            '「咕嚕！（酷酷推墨鏡）」',
            '「咕！（原地跳一下裝帥）」'
        ],
        burnLines: [
            '「咕——！（緊張到亂拍翅）」',
            '「咕嚕！（墨鏡掉到地上了）」',
            '「咕！（直接原地轉三圈）」',
            '「咕咕！（被鏡頭拍到傻眼）」'
        ],
        joyLines: ['咕～（帥氣點頭）', '咕嚕♪', '（高冷甩頭）', '（神獸得分！）']
    }
];

const PLAYABLE_STUDENTS = WEIRD_TARGETS;

// 捷運站 × 百貨商圈裡的 6 位虛構成年路人（禮貌、好笑、尊重意願）
const PASSERSBY_POOL = [
    {
        id: 'office_worker',
        label: '提公事包的上班族',
        accent: '#0284c7',
        hairColor: '#1f2937',
        coatColor: '#cbd5e1',
        prop: 'briefcase',
        okLines: ['「喔哈哈，你剛講話好緊張喔」', '「謝謝稱讚！先祝你加油囉」', '「不好意思我快開會了，掰掰！」'],
        passLines: ['「不好意思我趕時間先走囉～」', '「嗯嗯，祝你今天順利，先離開囉」']
    },
    {
        id: 'boba_shopper',
        label: '買手搖飲的逛街客',
        accent: '#f59e0b',
        hairColor: '#451a03',
        coatColor: '#fef3c7',
        prop: 'boba',
        okLines: ['「這家半糖微冰真的不錯喝！」', '「哈哈你們是在拍綜藝節目嗎？」', '「謝啦，我先去等朋友囉～」'],
        passLines: ['「不好意思我在等朋友，先走了～」', '「沒關係啦，下次再聊～」']
    },
    {
        id: 'mall_buyer',
        label: '提滿購物袋的採購族',
        accent: '#b91c1c',
        hairColor: '#292524',
        coatColor: '#fca5a5',
        prop: 'bags',
        okLines: ['「週年慶真的超好逛對吧！」', '「哇你好有禮貌，謝謝提醒～」', '「我先趕去兌換滿額禮囉！」'],
        passLines: ['「袋子好重我先去搭車囉～」', '「謝啦，但沒打算多聊喔～」']
    },
    {
        id: 'cafe_reader',
        label: '拿外帶咖啡的旅人',
        accent: '#15803d',
        hairColor: '#18181b',
        coatColor: '#bbf7d0',
        prop: 'coffee',
        okLines: ['「這間百貨的咖啡香氣真的很棒」', '「哈哈「沒有要推銷」超好笑」', '「我準備進捷運站了，再見～」'],
        passLines: ['「我耳機戴著趕車，不好意思～」', '「謝謝，我先去刷卡進站囉」']
    },
    {
        id: 'bakery_guest',
        label: '捧著蛋糕盒的壽星友',
        accent: '#7c3aed',
        hairColor: '#3b0764',
        coatColor: '#e9d5ff',
        prop: 'cake',
        okLines: ['「對啊剛買的蛋糕，要幫朋友慶生」', '「你表情好有戲！加油啊～」', '「怕奶油融化，先閃囉！」'],
        passLines: ['「蛋糕不能吹太久熱風，先走囉」', '「不好意思趕著幫朋友慶生！」']
    },
    {
        id: 'commuter',
        label: '戴耳機看手機的通勤族',
        accent: '#334155',
        hairColor: '#0f172a',
        coatColor: '#94a3b8',
        prop: 'phone',
        okLines: ['「咦？喔喔剛沒聽到，辛苦啦」', '「哈哈你們旁邊還有攝影師喔？」', '「捷運要進站了，祝你們好運！」'],
        passLines: ['「不好意思我在忙回訊息，掰！」', '「先去趕末班手扶梯了，掰掰～」']
    }
];

const SWEET_BURN_GAP = 1;
const BASE_DUTY = WEIRD_TARGETS[0].coolRate / (WEIRD_TARGETS[0].heatRate + WEIRD_TARGETS[0].coolRate);
WEIRD_TARGETS.forEach(t => {
    t.sweetMax = 100 - SWEET_BURN_GAP;
    t.sweetMin = t.sweetMax - t.sweetWidth;
    const duty = t.coolRate / (t.heatRate + t.coolRate);
    t.dutyComp = BASE_DUTY / duty;
});

const ZONE_BONUS = { min: 1.2, max: 2.0, rerollMs: 300 };

function rollZoneBonus() {
    const steps = Math.round((ZONE_BONUS.max - ZONE_BONUS.min) * 10);
    return Math.round((ZONE_BONUS.min * 10 + Phaser.Math.Between(0, steps))) / 10;
}

const SWEET_TIERS = [1.0, 1.2, 1.5, 2.0];

function sweetTierBonus(target, heat) {
    const ratio = (heat - target.sweetMin) / (target.sweetMax - target.sweetMin);
    const idx = Phaser.Math.Clamp(Math.floor(ratio * SWEET_TIERS.length), 0, SWEET_TIERS.length - 1);
    return SWEET_TIERS[idx];
}

const SWEET_STREAK = { hits: 5, perSec: 4, grace: 3 };
const BASE_SCORE_RATE = 30;

// Mr. Johnson 場邊指導台詞
const JOHNSON_TIPS = [
    '「先喊『沒有要推銷喔』！」',
    '「至少搭訕十個！衝啊！」',
    '「眼鏡推好！微笑自然點！」',
    '「對方想走就禮貌換下一位！」',
    '「破百尬度會大社死，快降溫！」',
    '「穩住！助教全程側拍中！」',
    '「眼神看著對方，別盯地板！」',
    '「這就是自信光波！學費不退！」'
];

const JOHNSON_BURN_TAUNTS = [
    '老師：欸我沒教這招！換下一位！',
    '老師：心態崩了！先禮貌退開！',
    '老師：助教把這段留給花絮！',
    '老師：忘了說「沒有要推銷」啦！'
];

const JOHNSON_SUCCESS_LINES = [
    '老師：漂亮！繼續衝下一個！',
    '老師：不錯嘛！距離十個更近了！',
    '老師：助教記下來，這段能剪！',
    '老師：禮貌收尾，立刻找下一位！'
];

// 助教阿凱在旁邊拿手機側拍的吐槽台詞（拍的是「學員的社死反應」）
const CAMERAMAN_IDLE = [
    'REC 鏡頭鎖定你的冷汗…',
    'REC 收音正常，準備開拍',
    'REC 老師在背後點頭中',
    'REC 角度 OK，自信點！'
];

const CAMERAMAN_TALK = [
    'REC 拉近！捕捉僵硬笑容',
    'REC 這句開場白太有梗了',
    'REC 講得不錯，保持節奏！'
];

const CAMERAMAN_BURN = [
    'REC 特寫！大社死名場面！',
    'REC 老師表情直接傻眼笑死',
    'REC 這段一定剪成精華版！'
];

const CAMERAMAN_OK = [
    'REC 拍到了！成功 +1！',
    'REC 讚喔，下一位路人進場'
];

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
const FONT_SERIF = FONT_SANS; // 相容繪圖函式，全站統一改用現代都會綜藝黑體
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
