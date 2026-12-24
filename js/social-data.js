/**
 * ============================================================================
 * 3B. NEWS BREAKING HEADLINES, SOCIAL POSTS & ROAST COMMENTS
 * ============================================================================
 * 純屬虛構黑色幽默社群回饋生成器：
 *  - 電視新聞快訊畫面（標題、跑馬燈、熱度收視率）
 *  - 爆紅社群貼文（目擊吐槽、愛心讚數／轉發／留言隨熱度等比飆升）
 *  - 網友辛辣辱罵留言池（嚴格針對遊戲內虛構「尷尬搭訕角色」開噴，無涉真實人物或影射）
 */

const SOCIAL_FEED = {
    /**
     * 依單場熱度值與尷尬破表度計算社群讚數與互動指標（值越高、讚數越多）
     */
    calcRoundMetrics(roundHeat, rawAnger = 100) {
        const heat = Math.max(1000, Math.round(roundHeat || 0));
        const overAnger = Math.max(0, (rawAnger || 100) - 90);
        const likes = Math.max(1200, Math.round(heat * 0.145 + overAnger * 85));
        const reposts = Math.max(180, Math.round(likes * 0.24));
        const replies = Math.max(140, Math.round(likes * 0.18));
        return { likes, reposts, replies, heat };
    },

    /**
     * 依整輪最終總熱度與表現計算全網爆紅社群總讚數與電視新聞熱度
     */
    calcFinalMetrics(res) {
        const score = Math.max(1000, Math.round(res.score || 0));
        const logs = Array.isArray(res.storyLogs) ? res.storyLogs : [];
        const baseLikes = logs.reduce((acc, item) => acc + (item.likes || 0), 0);
        const viralBonus = Math.round(score * 0.095);
        const totalLikes = Math.max(12800, baseLikes + viralBonus);
        const totalReposts = Math.round(totalLikes * 0.27);
        const totalReplies = Math.round(totalLikes * 0.21);

        // 依分數段位決定炎上等級、新聞熱度百分比與留言辣度分級
        let tier = 1;
        let badge = '區域小炎上';
        let tvRating = (2.4 + Math.min(2.5, score / 160000)).toFixed(2);
        if (score >= 950000) {
            tier = 3;
            badge = '全網社死封神';
            tvRating = (8.5 + Math.min(9.9, (score - 950000) / 140000)).toFixed(2);
        } else if (score >= 420000) {
            tier = 2;
            badge = '社群榜一熱搜';
            tvRating = (4.8 + Math.min(4.2, (score - 420000) / 130000)).toFixed(2);
        }
        return { score, totalLikes, totalReposts, totalReplies, tier, badge, tvRating };
    },

    /**
     * 格式化互動數值（保持明確可比較的高低差異）
     */
    formatCompact(n) {
        const v = Math.max(0, Math.round(n || 0));
        if (v >= 100000) return `${(v / 10000).toFixed(1)}萬`;
        if (v >= 10000) return `${(v / 10000).toFixed(2)}萬`;
        return v.toLocaleString();
    },

    /**
     * 取得單場結局對應的「新聞畫面」或「社群貼文」資料
     */
    buildRoundPost({ girl, student, ending, roundHeat, rawAnger, encounterIdx }) {
        const metrics = SOCIAL_FEED.calcRoundMetrics(roundHeat, rawAnger);
        const gId = (girl && girl.id) || 'boba_sweet';
        const gName = (girl && girl.name) || '路人';
        const sShort = (student && student.shortName) || '怪男學員';
        const eType = (ending && ending.type) || 'johnson_fodder';

        // 決定呈現模式：員警勸導固定進「電視新聞畫面」、迷因爆拍固定「社群貼文」、NG精華兩者交替
        const mode = eType === 'police_arrest'
            ? 'news'
            : (eType === 'internet_shame' ? 'social' : (encounterIdx % 2 === 0 ? 'news' : 'social'));

        const girlMeta = SOCIAL_FEED.GIRL_HANDLES[gId] || {
            handle: '@ximen_passerby',
            tvLoc: '西門徒步區',
            props: '路邊'
        };

        const tpl = SOCIAL_FEED.ROUND_TEMPLATES[eType];
        const headline = tpl.headlines[gId] || `西門廣場現爆笑社死男！${sShort}硬聊【${gName}】遭打槍引圍觀`;
        const ticker = tpl.tickers[encounterIdx % tpl.tickers.length]
            .replace('{GIRL}', gName)
            .replace('{STU}', sShort)
            .replace('{LOC}', girlMeta.tvLoc);
        const socialText = tpl.posts[gId] || `今天在${girlMeta.tvLoc}遇到一個${sShort}一直念奇怪腳本，尷尬到我整杯飲料都不香了🙄`;
        const postAuthor = eType === 'internet_shame'
            ? girlMeta.handle
            : (eType === 'police_arrest' ? '@ximen_patrol_melon' : '@taipei_cringe_tv');

        const comments = SOCIAL_FEED.pickRoastComments({
            count: 2,
            tier: metrics.likes >= 45000 ? 3 : (metrics.likes >= 18000 ? 2 : 1),
            type: eType,
            studentId: student && student.id,
            baseLikes: metrics.likes,
            seed: encounterIdx * 7 + gName.charCodeAt(0)
        });

        return {
            mode,
            eType,
            station: eType === 'police_arrest' ? 'XMN 西門突發新聞台' : 'BSN 街頭娛樂快報台',
            headline,
            ticker,
            postAuthor,
            threadText: socialText,
            metrics,
            comments
        };
    },

    /**
     * 產生結算畫面（ResultScene）的新聞頭條與社群炎上總覽
     */
    buildFinalFeed(res) {
        const metrics = SOCIAL_FEED.calcFinalMetrics(res);
        const target = res.target || WEIRD_TARGETS[0];
        const pCnt = res.policeCount || 0;
        const sCnt = res.shameCount || 0;
        const fCnt = res.fodderCount || 0;

        let headline;
        let ticker;
        let threadAuthor = '@taipei_melon_daily';
        let threadBody;

        if (metrics.tier >= 3) {
            headline = `【爆紅社死】西門町${target.shortName}連踩五雷創破萬讚！路人拍片噴翻全網`;
            ticker = `快訊 ▶ 【${target.name}】創下 ${metrics.score.toLocaleString()} 點閱爆表紀錄 ｜ 社群狂刷 ${metrics.totalLikes.toLocaleString()} 讚罵聲不斷 ｜ 提醒外出請保持禮貌社交距離`;
            threadBody = `剛滑到西門社死王整理串差點笑吐🤣 這位${target.shortName}連踩五雷（勸導${pCnt}・迷因${sCnt}・NG${fCnt}），全網網友直接開噴到爆讚👇`;
        } else if (metrics.tier === 2) {
            headline = `【街頭直擊】${target.shortName}徒步區硬背怪台詞接連翻車 網友看傻洗版`;
            ticker = `快訊 ▶ 西門廣場驚見謎之街拍節目 ｜ 學員【${target.shortName}】尷尬連發獲 ${metrics.totalLikes.toLocaleString()} 網友讚嘆社死 ｜ 節目組旁人低頭裝不認識`;
            threadBody = `西門町日常：又看到穿得奇奇怪怪的${target.shortName}對著女生硬念土味筆記，連旁邊帶麥克風的都忍不住笑場，被勸導${pCnt}次還不死心，真的笑死人🫠`;
        } else {
            headline = `【趣味快訊】${target.shortName}廣場街頭尷尬冷場五連敗 路人吐槽不斷`;
            ticker = `快訊 ▶ 街頭喜劇實戰直擊 ｜ ${target.shortName}五連尷尬退場（迷因${sCnt}次 / NG${fCnt}次）｜ 提醒大家互動請先尊重對方意願`;
            threadBody = `笑死剛剛在廣場買東西看到一位${target.shortName}想認識路人結果開口直接大舌頭冷場，五次全數敗北還被拍進剪輯花絮，看完幫腳趾尷尬😅`;
        }

        const allComments = SOCIAL_FEED.pickRoastComments({
            count: 6,
            tier: metrics.tier,
            type: pCnt >= sCnt && pCnt >= 2 ? 'police_arrest' : (sCnt >= 2 ? 'internet_shame' : 'johnson_fodder'),
            studentId: target.id,
            baseLikes: metrics.totalLikes,
            seed: Math.floor(metrics.score % 97) + pCnt * 3 + sCnt * 5
        });

        return {
            metrics,
            station: 'XMN 西門新聞台・SOCIAL HOT',
            headline,
            ticker,
            threadAuthor,
            threadBody,
            comments: allComments
        };
    },

    /**
     * 依熱度段位與角色特色選出「不重複且帶高按讚數」的辱罵留言
     */
    pickRoastComments({ count = 3, tier = 1, type = 'internet_shame', studentId = '', baseLikes = 10000, seed = 1 }) {
        const pool = [];

        // 1. 優先放入該角色專屬吐槽（如有）
        if (studentId && SOCIAL_FEED.STUDENT_ROASTS[studentId]) {
            pool.push(...SOCIAL_FEED.STUDENT_ROASTS[studentId]);
        }
        // 2. 放入對應高段位辱罵留言（分數越高越毒舌好笑）
        if (tier >= 3) pool.push(...SOCIAL_FEED.ROASTS_TIER3);
        if (tier >= 2) pool.push(...SOCIAL_FEED.ROASTS_TIER2);
        pool.push(...SOCIAL_FEED.ROASTS_GENERAL);
        if (type && SOCIAL_FEED.TYPE_ROASTS[type]) {
            pool.push(...SOCIAL_FEED.TYPE_ROASTS[type]);
        }

        // 用確定性洗牌挑選出不重複留言，確保置頂留言讚數最高且整體隨 baseLikes 等比成長
        const picked = [];
        const seen = new Set();
        const len = pool.length;
        for (let i = 0; i < len && picked.length < count; i++) {
            const idx = (seed * 13 + i * 7) % len;
            const item = pool[idx];
            if (!item || seen.has(item.text)) continue;
            seen.add(item.text);
            const ratio = Math.max(0.06, 0.34 - picked.length * 0.048);
            const cLikes = Math.max(85, Math.round(baseLikes * ratio + (picked.length % 3) * 19));
            picked.push({
                user: item.user,
                badge: picked.length === 0 ? '🔥 置頂神噴' : (picked.length === 1 ? '💣 熱議開罵' : '💢 路人吐槽'),
                text: item.text,
                likes: cLikes
            });
        }
        return picked;
    },

    GIRL_HANDLES: {
        boba_sweet: { handle: '@ro_drink_boba', tvLoc: '手搖飲店外' },
        chic_model: { handle: '@vivi_ootd_tw', tvLoc: '潮牌旗艦店前' },
        artsy_bob: { handle: '@ching_film_35mm', tvLoc: '西門紅樓街角' },
        kpop_dancer: { handle: '@nana_dance_tw', tvLoc: '街舞廣場旁' },
        beauty_consultant: { handle: '@yuyan_scent_girl', tvLoc: '美妝百貨騎樓' },
        otaku_beauty: { handle: '@aoi_akiba_daily', tvLoc: '動漫商場出口' }
    },

    ROUND_TEMPLATES: {
        police_arrest: {
            headlines: {
                boba_sweet: '買杯珍奶也能遇尬聊！{STU}出口攔路遭警溫馨勸離',
                chic_model: '氣場御姊直接報警！【{GIRL}】怒斥{STU}莫名跟拍太擾民',
                artsy_bob: '紅樓外驚見亂入怪人！{STU}騷擾拍照引員警到場勸導',
                kpop_dancer: '練舞被打斷火大！整團舞友請警到場勸導{STU}離開',
                beauty_consultant: '百貨櫃姊零容忍！通報駐衛警請{STU}立刻保持距離',
                otaku_beauty: '防身警示哨狂響！【{GIRL}】商場前拒搭話員警迅速關切'
            },
            tickers: [
                '快訊 ▶ {LOC}驚見{STU}硬背怪台詞攔人 ｜ 巡邏員警到場溫馨勸導保持社交距離',
                '直擊 ▶ 路人受不了舉手請員警協助 ｜ 旁白節目組一秒低頭裝路人綁鞋帶',
                '即時 ▶ 【{GIRL}】明確拒絕後仍遭尬聊 ｜ 員警現場宣導尊重行人通行與邊界感'
            ],
            posts: {
                boba_sweet: '在{LOC}買個珍奶而已也要遇到{STU}拿腳本堵人，好險員警巡邏超快來勸導，到底哪來的怪胎🙄',
                chic_model: '都說不要了還硬要站前面演戲，請巡邏員警請這組人讓開真是太療癒了警車閃起來🚔',
                artsy_bob: '拍個照也能遇到不懂尊重界線的{STU}，被請去領禮貌宣導單完全剛好而已！',
                kpop_dancer: '練舞跳到一半衝進來尬聊真的問號，整個舞團原地翻白眼直接請員警幫忙請走🤡',
                beauty_consultant: '百貨騎樓不是你們這種怪人演尷尬實境秀的舞台耶，保全跟員警來了秒縮超好笑！',
                otaku_beauty: '逼到我直接吹響防身警示哨才知道要退後，不懂什麼叫安全距離的人不要出來亂晃好嗎😡'
            }
        },
        internet_shame: {
            headlines: {
                boba_sweet: '手速超快反拍直擊！【{GIRL}】社群公開{STU}尬聊金句全網笑翻',
                chic_model: '「這什麼老土話術？」潮模開直播吐槽{STU}破萬網友狂洗留言',
                artsy_bob: '文青少女反殺！拍下{STU}搶鏡頭慘況發社群狂吸討論',
                kpop_dancer: '街舞圈公認本日最鬧！{STU}亂入鏡頭慘變迷因短片主角',
                beauty_consultant: '對櫃姊品頭論足大翻車！【{GIRL}】發文嗆爆無禮{STU}',
                otaku_beauty: '動漫同好圈炎上！{STU}胡亂檢討穿搭遭{GIRL}公開截圖公審'
            },
            tickers: [
                '熱搜 ▶ {LOC}社死畫面瘋傳社群 ｜ 網友痛批{STU}沒禮貌到極點狂按愛心圍觀',
                '網路爆文 ▶ 【{GIRL}】反拍短片曝光 ｜ 留言區一片狂噴「哪來的普信怪人」讚數飆破新高'
            ],
            posts: {
                boba_sweet: '今天在{LOC}遇到這個{STU}居然敢評頭論足我喝珍奶脾氣差？？直接錄起來給網友評評理夠瞎沒😤',
                chic_model: '誰能告訴我現在西門為什麼有人還在背十年前的油膩台詞，旁邊還跟拍，笑到我隱形眼鏡要飛出來💀',
                artsy_bob: '原本好好在拍紅樓，突然冒出一個超沒邊界感的怪人對著鏡頭尬笑，真的看一次火大一次📷💥',
                kpop_dancer: '救命啊剛跳完舞汗流滿面還有人衝過來講奇怪台詞，我們整團直接把這段社死現場PO網紀念🤣',
                beauty_consultant: '這年頭真的什麼怪人都有，硬套推拉話術還講話超沒禮貌，發上來讓大家避雷兼笑一下🤬',
                otaku_beauty: '穿什麼關你屁事啊怪人，隨便靠近偷瞄別人物品還敢指手畫腳，同好圈不需要這種噁心邊緣怪🤮'
            }
        },
        johnson_fodder: {
            headlines: {
                boba_sweet: '現場忘詞當街大哭？！{STU}西門實戰原地石化遭節目剪成 NG 精華',
                chic_model: '一秒被御姊吐槽到懷疑人生！{STU}街頭表情凝固成最新迷因',
                artsy_bob: '攝影機捕捉社恐崩潰瞬間！{STU}結巴三分鐘成年度最尷尬短片',
                kpop_dancer: '這畫面太殘忍！{STU}尬舞失敗倒地全被導師拿來做娛樂封面',
                beauty_consultant: '香氛櫃姊一句嘴砲KO！{STU}當場魂飛魄散被劇組加配綜藝音效',
                otaku_beauty: '勇氣徹底歸零！{STU}在商場外呆立不動慘淪悲情小提琴Shorts'
            },
            tickers: [
                '娛樂快報 ▶ 西門町現場直擊！學員【{STU}】緊張到原地當機 網友留言全在笑',
                '綜藝花絮 ▶ 被【{GIRL}】一句冷漠KO後整個人石化 ｜ 劇組特寫畫面在社群被噴到體無完膚'
            ],
            posts: {
                boba_sweet: '路過看見一個{STU}站在飲料店前講到忘詞大喊救命，旁邊攝影師居然還推近拍特寫，這齣喜劇太荒謬😂',
                chic_model: '剛在潮牌店門口目睹大型社死，女生只看了一眼他整個人就當機石化，真的笑到岔氣誰的學員快領回去💀',
                artsy_bob: '紅樓這邊剛有個{STU}一直想搭話結果自己結巴到臉發紫，看完覺得又可憐又欠吐槽這什麼鬧劇🤦',
                kpop_dancer: '笑死在西門廣場看到超詭異街拍，主角尬到差點原地消失，劇組還在旁邊笑得超開心🤣',
                beauty_consultant: '百貨外面剛剛有人講出超級白目台詞被櫃姊一句KO，整個人當場定格像被點穴一樣，太猛了🔥',
                otaku_beauty: '剛在商場門口親眼見證「社死瞬間」，那眼神死透的畫面真的該拿去當警惕教材🤡'
            }
        }
    },

    STUDENT_ROASTS: {
        anime_otaku: [
            { user: '@akiba_guard', text: '死動漫宅別把二次元台詞拿出來騷擾現實女生行不行，噁心到爆🤮' },
            { user: '@shampoo_plz', text: '頭髮油成這樣眼鏡還反光，手一直抖去門診掛號別在西門晃好嗎？' }
        ],
        plaid_gamer: [
            { user: '@bronze_hardstuck', text: '哪來的萬年銅牌肥宅？講什麼NPC觸發任務，你人生才找不到存檔點吧💩' },
            { user: '@tea_spill_tw', text: '格紋襯衫加電競耳機已經夠土了，開口那股油味螢幕都要滲出來了' }
        ],
        pin_gloomy: [
            { user: '@shadow_passerby', text: '走路沒聲音像背後靈一樣突然冒出來，不罵你死變態要罵誰啊🤬' },
            { user: '@711_tea_egg', text: '瀏海長到快刺瞎路人還提塑膠袋躲角落，嚇死人的怪胎拜託別出門！' }
        ],
        noodle_hoodie: [
            { user: '@soup_splash_alert', text: '穿藍白拖端滾燙泡麵在西門町搭話？？腦子是裝海鮮調味粉嗎低能死宅🍜' },
            { user: '@sneaker_head99', text: '講話噴泡麵渣真的想叫你滾遠一點，這種智商水準難怪沒人理笑死' }
        ],
        tcg_duelist: [
            { user: '@card_shop_boss', text: '中二病幾歲了還沒好？發動什麼陷阱卡，你本人就是路上最大顆的雷卡好嗎🤡' },
            { user: '@duel_loser', text: '微胖還謎之自信對路人發動宣告，看完只覺得可悲又丟臉到家！' }
        ],
        mrt_backpack: [
            { user: '@blueline_commuter', text: '死抱著後背包立正擋在捷運出口像一尊路障，滾去旁邊罰站好不好💢' },
            { user: '@caffeine_zero', text: '黑眼圈深到像三天沒睡還要出來嚇妹子，照鏡子看看自己有多滑稽吧！' }
        ]
    },

    TYPE_ROASTS: {
        police_arrest: [
            { user: '@cop_fan_club', text: '被巡邏員警點名宣導還敢在街上晃，真是丟臉丟到整條西門街區去！' },
            { user: '@pedestrian_rights', text: '徒步區本來人就多，這群怪人還在出口擋路演戲，被趕剛剛好而已👏' }
        ],
        internet_shame: [
            { user: '@social_cringe', text: '感謝現場網友即時存證，今年西門最噁心的搭訕笑話就是這個白痴無誤🔥' },
            { user: '@meme_factory_tw', text: '截圖存起來當貼圖了！長這副德性加上這張嘴臉，社死一百次都不夠🤣' }
        ],
        johnson_fodder: [
            { user: '@bgm_violin_sad', text: '我看完這段NG影片笑到隔壁來敲門，廢物程度突破人類下限了🤡' },
            { user: '@clip_enjoyer', text: '連跟拍劇組都在偷偷憋笑，你自己不覺得自己像街頭小丑嗎哭啊💀' }
        ]
    },

    ROASTS_GENERAL: [
        { user: '@ximen_cleaner', text: '拜託別再來西門町污染市容了好嗎？女生臉都臭成這樣還硬貼上去超噁🤮' },
        { user: '@mirror_seller', text: '鏡子一片才賣多少錢，出門前不會自己先照一下看有多滑稽嗎？' },
        { user: '@toe_curling_max', text: '尷尬到我腳趾在地板直接摳出三房兩廳，這種廢物台詞到底誰想的啊🤬' },
        { user: '@anti_creep_tw', text: '哪來的普信怪胎，人家都戴耳機快速走人了還硬要湊上去講幹話，滾！' },
        { user: '@single_forever', text: '看五秒就懂為什麼母胎單身到現在，社交能力根本負到地心去了吧笑死💩' },
        { user: '@boba_ice_less', text: '連基本尊重他人意願都做不到，整天背那些垃圾話術有夠可悲又噁心。' }
    ],

    ROASTS_TIER2: [
        { user: '@viral_roast_99', text: '這點閱跟讚數飆起來真不是蓋的，全台北都在圍觀你當眾社死有多丟臉🔥' },
        { user: '@ugly_cry_club', text: '臉皮到底要多厚才敢在這麼多人面前演這種低級鬧劇？看了拳頭都硬了💢' },
        { user: '@shame_museum', text: '這段可以直接收進台灣社群社死博物館鎮館，尷尬癌末期沒藥醫！' },
        { user: '@bye_felicia_tw', text: '男生出門在外拜託多帶點腦子與邊界感，不要搞得像不懂禮貌的怪胎一樣噁好嗎🤢' }
    ],

    ROASTS_TIER3: [
        { user: '@social_top1', text: '讚數破表置頂慶祝！！今天社群上最大笑話誕生：西門町全方位零分小丑實錄🤡🎉' },
        { user: '@taipei_500k_views', text: '破十萬人圍觀這場年度社死大戲！從頭到腳從頭頂油到腳底拖鞋沒一處能看，太神啦💥' },
        { user: '@national_meme', text: '已經轉發到五個群組了，認識的同學快來認領這隻沒救的街頭普信怪人🤣' },
        { user: '@nuclear_cringe', text: '這種毀滅級尷尬表現竟然沒躲回地洞裡，心理素質只剩厚臉皮三個字可形容，服了💩' }
    ]
};

/**
 * ============================================================================
 * 共用「新聞畫面 ＋ 社群貼文 ＋ 辱罵留言」漫畫 UI 繪製工具
 * ============================================================================
 */
const SocialCardKit = {
    _uid: 0,

    /**
     * 建立可於 Phaser Zoom 下 60fps 平滑滾動的新聞黃字跑馬燈（無 GeometryMask 縮放錯位風險）
     */
    createTickerStrip(scene, container, x, y, w, h, tickerText, depth = 34) {
        const id = ++SocialCardKit._uid;
        const texKey = `fx-news-ticker-${id}`;
        const dpr = 2;
        const cw = Math.max(40, Math.round(w * dpr));
        const ch = Math.max(16, Math.round(h * dpr));
        const ct = scene.textures.createCanvas(texKey, cw, ch);
        const ctx = ct.getContext();
        const fontStr = `900 ${Math.round(11.5 * dpr)}px "Noto Sans TC", "PingFang TC", sans-serif`;
        ctx.font = fontStr;
        const unit = `${tickerText}　　●　　`;
        const unitW = Math.max(cw, Math.ceil(ctx.measureText(unit).width));
        let scrollX = 0;

        const drawFrame = () => {
            if (!img.active) return;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(0, 0, cw, ch);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, cw, 2 * dpr);
            ctx.font = fontStr;
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0f172a';
            const firstX = -scrollX;
            ctx.fillText(unit, firstX, ch / 2 + 1);
            ctx.fillText(unit, firstX + unitW, ch / 2 + 1);
            if (firstX + unitW * 2 < cw) {
                ctx.fillText(unit, firstX + unitW * 2, ch / 2 + 1);
            }
            ct.refresh();
        };

        const img = scene.add.image(x + w / 2, y + h / 2, texKey)
            .setDisplaySize(w, h)
            .setDepth(depth);
        drawFrame();

        const timer = scene.time.addEvent({
            delay: 33,
            loop: true,
            callback: () => {
                scrollX = (scrollX + 2.4) % unitW;
                drawFrame();
            }
        });

        img.once('destroy', () => {
            timer.remove();
            if (scene.textures && scene.textures.exists(texKey)) {
                scene.textures.remove(texKey);
            }
        });

        container.add(img);
        return img;
    },

    /**
     * 繪製電視突發新聞快訊畫面（含 LIVE 紅點台標、直擊縮圖、紅底快訊頭條、滾動黃字跑馬燈）
     */
    drawNewsScreen(scene, container, opts) {
        const {
            x, y, w, h,
            station = 'XMN 西門新聞台',
            rightStat = '',
            headline = '',
            ticker = '',
            thumbKey = null,
            badgeText = '現場直擊',
            depth = 33
        } = opts;

        const objs = [];
        // 外框（深藍新聞鏡框＋黑描邊）
        objs.push(
            scene.add.rectangle(x + w / 2 + 3, y + h / 2 + 3, w, h, 0x0f172a, 0.85).setDepth(depth - 1),
            scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0x0f172a, 1).setStrokeStyle(2.6, 0x0f172a).setDepth(depth)
        );

        // 頂部電視台標橫條
        const topH = 22;
        objs.push(
            scene.add.rectangle(x + w / 2, y + topH / 2, w - 4, topH, 0x1e293b, 1).setDepth(depth + 1),
            scene.add.rectangle(x + 28, y + topH / 2, 44, 16, 0xdc2626, 1).setDepth(depth + 2)
        );
        const liveDot = scene.add.circle(x + 12, y + topH / 2, 3.2, 0xffffff, 1).setDepth(depth + 3);
        scene.tweens.add({ targets: liveDot, alpha: 0.25, duration: 480, yoyo: true, repeat: -1 });
        objs.push(
            liveDot,
            scene.add.text(x + 18, y + topH / 2, 'LIVE', {
                fontFamily: FONT_NUM, fontSize: '9.8px', fontStyle: '800', color: '#ffffff'
            }).setOrigin(0, 0.5).setDepth(depth + 3),
            scene.add.text(x + 56, y + topH / 2, station, {
                fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#f8fafc'
            }).setOrigin(0, 0.5).setDepth(depth + 2)
        );

        const rightStatTxt = scene.add.text(x + w - 8, y + topH / 2, rightStat, {
            fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: '900', color: '#fde047'
        }).setOrigin(1, 0.5).setDepth(depth + 2);
        objs.push(rightStatTxt);

        // 中央畫面區（左側直擊縮圖＋右側紅白新聞主標題）
        const tickerH = 22;
        const bodyY = y + topH + 3;
        const bodyH = h - topH - tickerH - 6;
        const thumbW = 68;
        const thumbH = Math.max(40, bodyH - 8);
        const thumbX = x + 6 + thumbW / 2;
        const thumbY = bodyY + bodyH / 2;

        objs.push(
            scene.add.rectangle(thumbX, thumbY, thumbW, thumbH, 0x1e293b, 1).setStrokeStyle(2, 0xe2e8f0).setDepth(depth + 1)
        );
        if (thumbKey && scene.textures.exists(thumbKey)) {
            const src = scene.textures.get(thumbKey).getSourceImage();
            const sc = Math.min((thumbW - 4) / Math.max(1, src.width || 128), (thumbH - 4) / Math.max(1, src.height || 128));
            objs.push(scene.add.image(thumbX, thumbY, thumbKey).setScale(sc).setDepth(depth + 2));
        }
        objs.push(
            scene.add.rectangle(thumbX, thumbY + thumbH / 2 - 8, thumbW - 4, 14, 0xe11d48, 0.94).setDepth(depth + 3),
            scene.add.text(thumbX, thumbY + thumbH / 2 - 8, badgeText, {
                fontFamily: FONT_UI, fontSize: '8.8px', fontStyle: '900', color: '#ffffff'
            }).setOrigin(0.5).setDepth(depth + 4)
        );

        // 右側新聞主標題紅底條
        const headX = x + thumbW + 12;
        const headW = w - thumbW - 18;
        objs.push(
            scene.add.rectangle(headX + headW / 2, thumbY, headW, thumbH, 0x991b1b, 0.96).setStrokeStyle(1.8, 0xf87171).setDepth(depth + 1),
            scene.add.rectangle(headX + 26, bodyY + 12, 46, 15, 0xfacc15, 1).setDepth(depth + 2),
            scene.add.text(headX + 26, bodyY + 12, '新聞快訊', {
                fontFamily: FONT_UI, fontSize: '9.5px', fontStyle: '900', color: '#0f172a'
            }).setOrigin(0.5).setDepth(depth + 3),
            scene.add.text(headX + 54, bodyY + 12, '社會焦點・西門現場', {
                fontFamily: FONT_UI, fontSize: '9.8px', fontStyle: 'bold', color: '#fecaca'
            }).setOrigin(0, 0.5).setDepth(depth + 2),
            scene.add.text(headX + 8, bodyY + 23, wrapCJK(headline, `900 13px ${FONT_UI}`, headW - 14), {
                fontFamily: FONT_UI, fontSize: '13px', fontStyle: '900', color: '#ffffff', lineSpacing: 3.5
            }).setOrigin(0, 0).setDepth(depth + 2)
        );

        container.add(objs);

        // 底部黃底跑馬燈
        SocialCardKit.createTickerStrip(scene, container, x + 2, y + h - tickerH - 2, w - 4, tickerH, ticker, depth + 2);
        return { rightStatTxt };
    },

    /**
     * 將方形頭像動態裁切為真正的圓形貼圖（2x DPI，避免方形角落凸出圓框外緣）
     */
    getCircleAvatarKey(scene, avatarKey) {
        if (!avatarKey || !scene.textures || !scene.textures.exists(avatarKey)) return null;
        const circKey = `circ-${avatarKey}`;
        if (scene.textures.exists(circKey)) return circKey;
        const tex = scene.textures.get(avatarKey);
        const src = tex && tex.getSourceImage ? tex.getSourceImage() : null;
        const sw = src && (src.naturalWidth || src.width);
        const sh = src && (src.naturalHeight || src.height);
        if (!src || !sw || !sh) return null;

        const size = 80;
        const ct = scene.textures.createCanvas(circKey, size, size);
        const ctx = ct.getContext();
        const r = size / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(r, r, r - 3, 0, Math.PI * 2);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
        ctx.clip();
        const sc = Math.max((size - 4) / sw, (size - 4) / sh);
        ctx.drawImage(src, r - (sw * sc) / 2, r - (sh * sc) / 2, sw * sc, sh * sc);
        ctx.restore();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(r, r, r - 3, 0, Math.PI * 2);
        ctx.stroke();
        ct.refresh();
        return circKey;
    },

    /**
     * 繪製爆紅社群貼文卡片（含圓形裁切頭像、@帳號、貼文內文與動態讚數／轉發／留言）
     */
    drawSocialPost(scene, container, opts) {
        const {
            x, y, w, h,
            author = '@ximen_passerby',
            timeLabel = '剛剛 · 西門廣場',
            body = '',
            avatarKey = null,
            badgeText = '🔥 社群熱門',
            likes = 0,
            reposts = 0,
            replies = 0,
            extraStat = '',
            depth = 33
        } = opts;

        const objs = [
            scene.add.rectangle(x + w / 2 + 3, y + h / 2 + 3, w, h, 0x0f172a, 0.85).setDepth(depth - 1),
            scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0xffffff, 1).setStrokeStyle(2.4, 0x0f172a).setDepth(depth)
        ];

        // 左側真圓裁切社群頭像與垂直討論串線
        const avX = x + 28;
        const avY = y + 28;
        objs.push(
            scene.add.rectangle(avX, avY + 38, 2.5, Math.max(18, h - 54), 0xcbd5e1, 1).setDepth(depth + 1)
        );
        const circKey = SocialCardKit.getCircleAvatarKey(scene, avatarKey);
        if (circKey) {
            objs.push(scene.add.image(avX, avY, circKey).setDisplaySize(36, 36).setDepth(depth + 2));
        } else {
            objs.push(scene.add.circle(avX, avY, 17, 0xf1f5f9, 1).setStrokeStyle(2, 0x0f172a).setDepth(depth + 1));
        }

        // 頂列：@帳號 ＋ 藍勾 ＋ 炎上膠囊
        const tx = x + 54;
        const contentW = w - 76;
        objs.push(
            scene.add.text(tx, y + 18, `${author}  ·  ${timeLabel}`, {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#0f172a'
            }).setOrigin(0, 0.5).setDepth(depth + 2),
            scene.add.text(x + w - 10, y + 18, badgeText, {
                fontFamily: FONT_UI, fontSize: '10px', fontStyle: '900', color: '#ffffff',
                backgroundColor: '#e11d48', padding: { x: 6, y: 2 }
            }).setOrigin(1, 0.5).setDepth(depth + 2),
            scene.add.text(tx, y + 32, wrapCJK(body, `bold 12px ${FONT_UI}`, contentW), {
                fontFamily: FONT_UI, fontSize: '12px', fontStyle: 'bold', color: '#1e293b', lineSpacing: 3.5
            }).setOrigin(0, 0).setDepth(depth + 2)
        );

        // 底部互動數值列（突顯愛心讚數！）
        const barY = y + h - 18;
        const likesPill = scene.add.text(tx, barY, `❤️ ${Number(likes).toLocaleString()} 讚`, {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#e11d48',
            backgroundColor: '#ffe4e6', padding: { x: 6, y: 2 }
        }).setOrigin(0, 0.5).setDepth(depth + 2);

        const subStats = scene.add.text(x + w - 10, barY,
            `💬 ${SOCIAL_FEED.formatCompact(replies)}  ·  🔁 ${SOCIAL_FEED.formatCompact(reposts)}${extraStat ? '  ·  ' + extraStat : ''}`, {
            fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: 'bold', color: '#475569'
        }).setOrigin(1, 0.5).setDepth(depth + 2);

        objs.push(likesPill, subStats);
        container.add(objs);
        return { likesPill };
    },

    /**
     * 繪製一至多則「網友開噴辱罵留言」清單（帶帳號、高讚愛心數、辣度徽章）
     */
    drawRoastComments(scene, container, opts) {
        const {
            x, y, w, rowH = 54, gap = 5,
            comments = [],
            depth = 33
        } = opts;

        const created = [];
        comments.forEach((c, idx) => {
            const cy = y + idx * (rowH + gap);
            const isTop = idx === 0;
            const bgCol = isTop ? 0xfff1f2 : 0xf8fafc;
            const strokeCol = isTop ? 0xe11d48 : 0x334155;

            const bg = scene.add.rectangle(x + w / 2, cy + rowH / 2, w, rowH, bgCol, 1)
                .setStrokeStyle(isTop ? 2 : 1.5, strokeCol)
                .setDepth(depth);
            const bar = scene.add.rectangle(x + 3, cy + rowH / 2, 5, rowH - 2, isTop ? 0xe11d48 : 0x64748b, 1)
                .setDepth(depth + 1);

            const head = scene.add.text(x + 12, cy + 10, `${c.user}  `, {
                fontFamily: FONT_UI, fontSize: '10px', fontStyle: '900', color: '#475569'
            }).setOrigin(0, 0.5).setDepth(depth + 2);

            const badge = scene.add.text(x + 12 + head.width, cy + 10, c.badge || '💢 吐槽', {
                fontFamily: FONT_UI, fontSize: '9.2px', fontStyle: '900', color: isTop ? '#be123c' : '#334155',
                backgroundColor: isTop ? '#fecdd3' : '#e2e8f0', padding: { x: 4, y: 1 }
            }).setOrigin(0, 0.5).setDepth(depth + 2);

            const likeTxt = scene.add.text(x + w - 8, cy + 10, `❤️ ${Number(c.likes).toLocaleString()}`, {
                fontFamily: FONT_NUM, fontSize: '10.6px', fontStyle: '800', color: '#e11d48'
            }).setOrigin(1, 0.5).setDepth(depth + 2);

            const body = scene.add.text(x + 12, cy + 20, wrapCJK(c.text, `900 11px ${FONT_UI}`, w - 22), {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#0f172a', lineSpacing: 2
            }).setOrigin(0, 0).setDepth(depth + 2);

            created.push(bg, bar, head, badge, likeTxt, body);
        });
        container.add(created);
        return created;
    }
};

