
      "use strict";
      /* ================= 农历换算（1900–2100 标准算法，已校验 2027 节日） ================= */
      var LUNAR_INFO=[0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x0a2e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0a4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520];
      function leapMonth(y){return LUNAR_INFO[y-1900]&0xf}
      function leapDays(y){if(leapMonth(y)){return (LUNAR_INFO[y-1900]&0x10000)?30:29}return 0}
      function lMonthDays(y,m){return (LUNAR_INFO[y-1900]&(0x10000>>m))?30:29}
      function lYearDays(y){var s=348;for(var i=0x8000;i>0x8;i>>=1){s+=(LUNAR_INFO[y-1900]&i)?1:0}return s+leapDays(y)}
      function toLunar(date){
        var offset=Math.floor((date-new Date(1900,0,31))/86400000);
        var y=1900,days;
        while(true){days=lYearDays(y);if(offset<days)break;offset-=days;y++}
        var leap=leapMonth(y),m=1,isLeap=false;
        while(true){
          if(leap>0&&m===leap+1&&!isLeap){isLeap=true;days=leapDays(y)}else{days=lMonthDays(y,m)}
          if(offset<days)break;
          offset-=days;
          if(isLeap&&m===leap+1){isLeap=false}
          if(!(isLeap&&m===leap)){m++}
        }
        return {year:y,month:m,day:offset+1,isLeap:isLeap};
      }
      var LUNAR_MONTH_NAMES=["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","冬月","腊月"];
      var STEMS="甲乙丙丁戊己庚辛壬癸", BRANCHES="子丑寅卯辰巳午未申酉戌亥";
      function ganzhiOf(lunarYear){return STEMS[(lunarYear-4)%10]+BRANCHES[(lunarYear-4)%12]}
      function lunarDayName(d){
        if(d===1)return "";
        var cn=["","一","二","三","四","五","六","七","八","九","十"];
        if(d<=10)return "初"+cn[d];
        if(d<20)return "十"+cn[d-10];
        if(d===20)return "二十";
        if(d<30)return "廿"+cn[d-20];
        return "三十";
      }
      function lunarText(l){
        if(l.day===1)return (l.isLeap?"闰":"")+LUNAR_MONTH_NAMES[l.month-1];
        return lunarDayName(l.day);
      }
      var FEST_SOLAR={"1-1":"元旦","2-14":"情人节","3-8":"妇女节","5-1":"劳动节","5-4":"青年节","6-1":"儿童节","7-1":"建党节","8-1":"建军节","9-10":"教师节","10-1":"国庆节","12-25":"圣诞节"};
      var FEST_LUNAR={"1-1":"春节","1-15":"元宵节","5-5":"端午节","7-7":"七夕","8-15":"中秋节","9-9":"重阳节","12-8":"腊八节"};
      function festivalOf(solarM,solarD,lunar){
        return FEST_SOLAR[solarM+"-"+solarD] || FEST_LUNAR[lunar.month+"-"+lunar.day] || null;
      }

      /* ================= 数据（本地保存） ================= */
      var STORE_KEY="xiaoyang-calendar-2027-v1";
      var store={version:1,owner:null,days:{}};
      /* ---- 容器 Storage 适配（小工具在线文档 §3.6/§3.7）----
         客户端 >= 9.46.0 用容器 Storage；明确低于该版本才走 localStorage 兼容路径；
         版本未知 / SDK 缺失时只用内存，不回退浏览器存储。 */
      var storageMode="pending";
      var mtRef=null;
      function readBuildVersion(launchOptions){
        var miniToolEnv=launchOptions&&launchOptions.miniToolEnv;
        var value=miniToolEnv&&miniToolEnv.buildVersion;
        if(typeof value!=="number"&&typeof value!=="string")return null;
        if(!/^[1-9]\d{6,}$/.test(String(value)))return null;
        var version=Number(value);
        return Number.isSafeInteger(version)?version:null;
      }
      async function getBuildVersion(){
        var xhs=window.xhs;
        var syncBv=readBuildVersion(xhs&&xhs.launchOptions);
        if(syncBv!==null)return syncBv;
        var miniTool=xhs&&xhs.miniTool;
        if(!miniTool||typeof miniTool.getLaunchOptions!=="function")return null;
        try{ var lo=await miniTool.getLaunchOptions(); return readBuildVersion(lo); }
        catch(e){ return null; }
      }
      function getClientVersion(bv){
        return (Number.isSafeInteger(bv)&&bv>0)?Math.floor(bv/1000):null;
      }
      function save(){
        var data; try{ data=JSON.stringify(store); }catch(e){ return; }
        if(storageMode==="container"&&mtRef){
          try{
            var p=mtRef.setStorage({key:STORE_KEY,data:data});
            if(p&&typeof p.then==="function")p.then(function(r){ if(!r||r.errMsg!=="setStorage:ok")console.warn("save not confirmed"); },function(){ console.warn("save failed"); });
          }catch(e){ console.warn("save failed"); }
        }else if(storageMode==="legacy"){
          try{ localStorage.setItem(STORE_KEY,data); }catch(e){}
        }
      }
      async function initStorage(){
        var bv=await getBuildVersion();
        var cv=getClientVersion(bv);
        var mt=window.xhs&&window.xhs.miniTool;
        if(cv!==null&&cv>=9460&&mt&&typeof mt.getStorage==="function"&&typeof mt.setStorage==="function"){
          storageMode="container"; mtRef=mt;
          try{
            var res=await mt.getStorage({key:STORE_KEY});
            var data=res&&res.data;
            if(data){ var parsed=JSON.parse(data); if(parsed&&parsed.days){ store=parsed; renderAll(false); } }
          }catch(e){ console.warn("storage read failed"); }
        }else if(cv!==null&&cv<9460){
          storageMode="legacy";
          try{ var raw=localStorage.getItem(STORE_KEY); if(raw){ var p2=JSON.parse(raw); if(p2&&p2.days){ store=p2; renderAll(false); } } }catch(e){}
        }else if(!window.xhs){
          storageMode="legacy";
          try{ var raw3=localStorage.getItem(STORE_KEY); if(raw3){ var p4=JSON.parse(raw3); if(p4&&p4.days){ store=p4; renderAll(false); } } }catch(e){}
        }else{
          storageMode="memory";
        }
      }
      var TAGS=[
        {id:"life", name:"日常", color:"#a3ba8f"},
        {id:"memo", name:"纪念", color:"#d99aa8"},
        {id:"birth",name:"生日", color:"#dcb26e"},
        {id:"work", name:"正事", color:"#93aecd"},
        {id:"mood", name:"心情", color:"#b3a1cc"}
      ];
      function tagById(id){for(var i=0;i<TAGS.length;i++)if(TAGS[i].id===id)return TAGS[i];return TAGS[0]}
      function entriesOf(key){return store.days[key]||[]}

      /* ================= 十二只小羊（定稿抠图 PNG + 同形象循环 GIF） =================
         羊的形象只用定稿素材：常驻展示用 GIF（（素材已外置为包内文件） … sheep-12.gif），
         每只按自己的动作循环动；系统要求减少动态时退回静态 PNG。
         下面是每只羊原图（PNG）与动图（GIF）的实际像素尺寸。实测 12 只 GIF 第一帧
         的内容包围盒四周都正好留 41px 透明边（GIF_PAD），摆放时按这个数把透明边
         补偿掉，让羊的可见大小、落点和静态版一致。 */
      var SHEEP=[
        {w:372,h:305,gw:442,gh:375},{w:383,h:304,gw:453,gh:374},
        {w:394,h:308,gw:464,gh:378},{w:385,h:242,gw:455,gh:312},
        {w:381,h:238,gw:451,gh:308},{w:395,h:286,gw:465,gh:356},
        {w:384,h:195,gw:454,gh:265},{w:365,h:325,gw:435,gh:395},
        {w:368,h:302,gw:438,gh:372},{w:368,h:332,gw:438,gh:405},
        {w:379,h:196,gw:449,gh:266},{w:373,h:325,gw:443,gh:399}
      ];
      var GIF_PAD = 41;
      var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      /* 牧场区宽高比：卡片 9:16、牧场占高 40% → 宽:高 = 9 : 6.4（换算 GIF 高度占比用） */
      var PEN_WH = 9 / 6.4;
      /* 每月主题色，跟当月新羊走——低饱和粉彩版：浅色底 + 同色系深字 */
      var THEMES=[
        {theme:"#f6d5cf", bar:"#e2a08f", deep:"#a9604f", on:"#5a2e24", dim:"rgba(90,46,36,0.55)",  selBg:"#fffdf8", selInk:"#a9604f"},
        {theme:"#f9dce6", bar:"#eaa3ba", deep:"#b06a82", on:"#5c2b3a", dim:"rgba(92,43,58,0.55)",  selBg:"#fffdf8", selInk:"#b06a82"},
        {theme:"#f9ecc8", bar:"#dec078", deep:"#a07f2c", on:"#5a4712", dim:"rgba(90,71,18,0.55)",  selBg:"#fffdf8", selInk:"#a07f2c"},
        {theme:"#fbe0d2", bar:"#e9ac84", deep:"#b06a45", on:"#5c3018", dim:"rgba(92,48,24,0.55)",  selBg:"#fffdf8", selInk:"#b06a45"},
        {theme:"#d8efdf", bar:"#9ec7ab", deep:"#4f7d63", on:"#24402f", dim:"rgba(36,64,47,0.55)",  selBg:"#fffdf8", selInk:"#4f7d63"},
        {theme:"#d3e6f5", bar:"#9dbcd8", deep:"#4f7396", on:"#22384c", dim:"rgba(34,56,76,0.55)",  selBg:"#fffdf8", selInk:"#4f7396"},
        {theme:"#e6def5", bar:"#b3a4d6", deep:"#715f9e", on:"#382b52", dim:"rgba(56,43,82,0.55)",  selBg:"#fffdf8", selInk:"#715f9e"},
        {theme:"#fbdcd2", bar:"#e9a189", deep:"#b05f45", on:"#572a1c", dim:"rgba(87,42,28,0.55)",  selBg:"#fffdf8", selInk:"#b05f45"},
        {theme:"#ddeeda", bar:"#abc794", deep:"#5d7f45", on:"#2f421f", dim:"rgba(47,66,31,0.55)",  selBg:"#fffdf8", selInk:"#5d7f45"},
        {theme:"#f3e3cb", bar:"#d9b678", deep:"#96682e", on:"#4a3312", dim:"rgba(74,51,18,0.55)",  selBg:"#fffdf8", selInk:"#96682e"},
        {theme:"#f2d9de", bar:"#dda0ac", deep:"#9e5f6d", on:"#4d2831", dim:"rgba(77,40,49,0.55)",  selBg:"#fffdf8", selInk:"#9e5f6d"},
        {theme:"#d8ecf7", bar:"#9dc2d6", deep:"#4a7290", on:"#203c4e", dim:"rgba(32,60,78,0.55)",  selBg:"#fffdf8", selInk:"#4a7290"}
      ];
      var DEFAULT_THEME={theme:"#dcead2", bar:"#a9c496", deep:"#5d7a4a", on:"#2f421f", dim:"rgba(47,66,31,0.55)", selBg:"#fffdf8", selInk:"#5d7a4a"};
      /* 12 只羊的固定位置：牧场图只有上方一道半弧栅栏，下方全是开阔草地。
         所有羊整只都必须在栅栏下方的草地上；这里记的是羊「可见部分」的落点，
         GIF 的透明边在 makeSheepBtn 里按真实像素补偿掉，不算进位置。
         错落三层：后排（b=37）最小、中排（b=24）居中、前排（b=7）最大。 */
      var POS=[
        {l:8.5, b:7, s:0.78},{l:7, b:24, s:0.67},{l:29, b:24, s:0.67},
        {l:15, b:37, s:0.50},{l:30, b:7, s:0.78},{l:53, b:24, s:0.67},
        {l:35, b:37, s:0.50},{l:51.5, b:7, s:0.78},{l:75, b:24, s:0.67},
        {l:53, b:37, s:0.50},{l:73, b:7, s:0.78},{l:71, b:37, s:0.50}
      ];
      /* ================= 状态 ================= */
      function pad(n){return (n<10?"0":"")+n}
      function keyOf(y,m,d){return y+"-"+pad(m)+"-"+pad(d)}
      var now=new Date();
      var TODAY={y:now.getFullYear(),m:now.getMonth()+1,d:now.getDate()};
      /* 羊的存续按农历羊年算：2027 年每月添一只；
         2028 年 1 月（农历腊月还没过完）12 只全员还在；
         农历年结束之后（2028 年 2 月起）和 2027 年之前，都是默认空牧场。 */
      function sheepCountFor(y,m){
        if(y===2027)return m;
        if(y===2028&&m===1)return 12;
        return 0;
      }
      var MONTHS=[];
      (function(){
        var y=2027,m=1;
        if(TODAY.y<2027){y=TODAY.y;m=TODAY.m}
        while(y<2028||(y===2028&&m<=2)){
          MONTHS.push({y:y,m:m,sheep:sheepCountFor(y,m)});
          m++;if(m>12){m=1;y++}
        }
      })();
      var viewIdx=MONTHS.length-1, selKey="2027-12-31", todayIdx=-1;
      for(var ti=0;ti<MONTHS.length;ti++){
        if(MONTHS[ti].y===TODAY.y&&MONTHS[ti].m===TODAY.m)todayIdx=ti;
      }
      /* 打开落点：今天所在月已经有羊才停在今天；羊还没来的月份（比如 2026 年内）
         直接落在 2027 年 1 月——第一只小羊在那儿，一打开就能看见羊。
         想看今天（空牧场）点右上角「回到今天」即可。 */
      if(todayIdx>=0){viewIdx=todayIdx;selKey=keyOf(TODAY.y,TODAY.m,TODAY.d)}
      var pickedTag="life";

      var $=function(id){return document.getElementById(id)};
      var gridEl=$("grid"), stageEl=$("sheepStage"), bubbleEl=$("bubble");
      var MONTH_SCRIPT=["January","February","March","April","May","June","July","August","September","October","November","December"];
      var WEEK_NAMES=["星期日","星期一","星期二","星期三","星期四","星期五","星期六"];
      /* 点小羊的祝福语按「当前查看的月份」取池：只有元旦所在的 1 月、春节所在的月份
         （2027 年春节在 2 月 16 日）才有「新年好」类祝福；其余月份用当月季节/节日
         主题的可爱祝福，再混上全年通用的几句。 */
      var BAA_COMMON=["咩～","咩咩！","今天也要开心","好运正在赶来","被小羊亲亲啦","摸摸头，顺顺毛"];
      var BAA_MONTH={
        1:["新年好呀","元旦快乐","新的一年，顺顺利利","新年新气象，咩！"],
        2:["新年好呀","春节快乐，团团圆圆","拜年啦，红包拿来","春暖花开，咩～"],
        3:["春风十里，不如咩","花开啦，一起去踏青","春天到，心情冒泡"],
        4:["草长莺飞，咩～","春雨贵如油，草最知道","青团的季节到啦"],
        5:["劳动最光荣，咩","初夏的风，软软的","五月天，晒晒太阳"],
        6:["六一快乐，永远是宝宝","端午安康，粽子甜不甜","夏天的草最香啦"],
        7:["夏日炎炎，吃瓜纳凉","蝉鸣里的夏天，咩","冰西瓜分你一半"],
        8:["七夕快乐，星星眨眼","秋天的第一口嫩草","晚风开始凉快啦"],
        9:["中秋快乐，月亮圆圆","开学季，加油呀","秋高气爽，去野餐"],
        10:["国庆快乐，出去玩呀","秋天的草，黄澄澄","登高望远，咩～"],
        11:["天冷啦，抱抱取暖","初冬的第一杯热奶","围巾戴好了吗"],
        12:["冬至快乐，吃饺子","圣诞快乐，叮叮当","这一年辛苦啦，抱抱"]
      };
      function baaPool(){
        var extra=BAA_MONTH[MONTHS[viewIdx].m]||[];
        return BAA_COMMON.concat(extra);
      }
      var SHEEP_TITLES=["红围巾","粉蝴蝶结","黄铃铛","桃花环","薄荷草帽","蓝墨镜","星星发夹","珊瑚耳机","绿书包","小皇冠","粉耳罩","毛线帽"];

      function todayKey(){return keyOf(TODAY.y,TODAY.m,TODAY.d)}
      function canAdd(key){ return key<=todayKey(); }

      /* ================= 主题色 ================= */
      function applyTheme(entry){
        var t = entry.sheep>0 ? THEMES[entry.sheep-1] : DEFAULT_THEME;
        var r=document.documentElement.style;
        r.setProperty("--theme",t.theme);
        r.setProperty("--theme-bar",t.bar);
        r.setProperty("--theme-deep",t.deep);
        r.setProperty("--on-theme",t.on);
        r.setProperty("--on-theme-dim",t.dim);
        r.setProperty("--sel-bg",t.selBg);
        r.setProperty("--sel-ink",t.selInk);
        var cardHex="#fffdf6";
        try{ var cv=getComputedStyle(document.documentElement).getPropertyValue("--card").trim(); if(/^#[0-9a-fA-F]{6}$/.test(cv)) cardHex=cv; }catch(e){}
        r.setProperty("--bar-top",mixHex(t.bar,"#ffffff",0.78));
        r.setProperty("--cell-sun",mixHex(t.bar,cardHex,0.27));
        r.setProperty("--cell-sel",mixHex(t.bar,cardHex,0.34));
        r.setProperty("--strip-bg",mixHex(t.bar,cardHex,0.15));
        r.setProperty("--strip-border",mixHex(t.bar,cardHex,0.55));
      }
      function mixHex(h1,h2,p){
        function ch(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
        var A=ch(h1),B=ch(h2),o="#";
        for(var i=0;i<3;i++){ var v=Math.round(A[i]*p+B[i]*(1-p)); o+=("0"+v.toString(16)).slice(-2); }
        return o;
      }

      /* ================= 渲染：牧场 ================= */
      function makeSheepBtn(idx,isNew,animate){
        var dim=SHEEP[idx], pos=POS[idx];
        /* GIF 四周有 41px 透明边：按内容盒（画布宽 − 2×41）反推显示宽度，
           再把左、下两侧的透明边从 left / bottom 里扣掉，羊的可见大小和落点
           与静态 PNG 版完全一致。减少动态偏好下用 PNG（内容即画布，不补偿）。 */
        var iw=dim.gw, ih=dim.gh, baseW=27*pos.s;
        var imgW=REDUCED_MOTION?baseW:baseW*iw/(iw-2*GIF_PAD);
        var imgH=imgW*PEN_WH*(REDUCED_MOTION?dim.h/dim.w:ih/iw);
        var padL=REDUCED_MOTION?0:imgW*GIF_PAD/iw;
        var padB=REDUCED_MOTION?0:imgH*GIF_PAD/ih;
        var b=document.createElement("button");
        b.type="button";
        b.className="sheep"+(isNew?" newbie":"")+(isNew&&animate?" pop":"");
        b.style.left=(pos.l-padL).toFixed(2)+"%";
        b.style.bottom=(pos.b-padB).toFixed(2)+"%";
        b.style.width=imgW.toFixed(2)+"%";
        b.style.zIndex=String(100-Math.round(pos.b));
        b.setAttribute("aria-label","第 "+(idx+1)+" 只小羊（"+SHEEP_TITLES[idx]+"）"+(isNew?"，本月新来的":""));
        b.innerHTML='<img src="assets/sheep-'+pad(idx+1)+(REDUCED_MOTION?".png":".gif")+'" alt="" draggable="false" />';
        b.addEventListener("click",function(){
          var pool=baaPool();
          bubbleEl.textContent=pool[Math.floor(Math.random()*pool.length)];
          bubbleEl.classList.add("show");
          clearTimeout(bubbleEl._t);
          bubbleEl._t=setTimeout(function(){bubbleEl.classList.remove("show")},1300);
        });
        return b;
      }
      function renderPen(entry,animate){
        stageEl.innerHTML="";
        var total=entry.sheep;
        if(total===0){
          $("penCount").textContent="牧场 · 空无一羊";
          return;
        }
        for(var i=0;i<total;i++){
          stageEl.appendChild(makeSheepBtn(i, i===total-1 && !(entry.y===2028), animate));
        }
        $("penCount").textContent="牧场 · "+total+" 只小羊";
      }

      /* ================= 渲染：日历格（阳历 + 农历双显） ================= */
      function renderGrid(){
        gridEl.innerHTML="";
        var cur=MONTHS[viewIdx];
        var first=new Date(cur.y,cur.m-1,1);
        var offset=(first.getDay()+6)%7;
        var dim=new Date(cur.y,cur.m,0).getDate();
        for(var i=0;i<offset;i++){
          var e=document.createElement("span");e.className="cell empty";gridEl.appendChild(e);
        }
        for(var d=1;d<=dim;d++){
          var dt=new Date(cur.y,cur.m-1,d);
          var key=keyOf(cur.y,cur.m,d);
          var lunar=toLunar(dt);
          var fest=festivalOf(cur.m,d,lunar);
          var cell=document.createElement("button");
          cell.type="button";
          var dow=dt.getDay();
          cell.className="cell"+(dow===0?" sun":"")+((key===todayKey())?" today":"")+((key===selKey)?" selected":"");
          cell.setAttribute("aria-label",cur.y+"年"+cur.m+"月"+d+"日 "+WEEK_NAMES[dow]);
          var dots=entriesOf(key).map(function(){return "<i></i>"}).join("");
          cell.innerHTML='<span class="d">'+d+'</span><span class="l'+(fest?" fest":"")+'">'+(fest||lunarText(lunar))+'</span><span class="dots">'+dots+'</span>';
          (function(k){cell.addEventListener("click",function(){selKey=k;renderGrid();renderPanel();});})(key);
          gridEl.appendChild(cell);
        }
        /* 行数按当月实际周数自适应：只补足到「本周数 × 7」格（5 周月 35 格、6 周月 42 格），
           并把周数写进 --rows 让 CSS 行模板跟着变——5 周的月份卡片就矮一行，
           不再用一整行固定空白把高度钉死 */
        var weeks=Math.ceil((offset+dim)/7);
        gridEl.style.setProperty("--rows",weeks);
        for(var p=offset+dim;p<weeks*7;p++){
          var pe=document.createElement("span");pe.className="cell empty";gridEl.appendChild(pe);
        }
        $("monthScript").textContent=MONTH_SCRIPT[cur.m-1];
        $("monthYearNum").textContent=cur.y;
        $("monthCnSmall").textContent=cur.m+"月";
        $("nextBtn").disabled=viewIdx>=MONTHS.length-1;
        $("barNextBtn").disabled=viewIdx>=MONTHS.length-1;
        $("prevBtn").disabled=viewIdx<=0;
      }

      /* ================= 渲染：右侧面板 ================= */
      function renderPanel(){
        var parts=selKey.split("-"), y=+parts[0], m=+parts[1], d=+parts[2];
        var dt=new Date(y,m-1,d);
        var lunar=toLunar(dt);
        var fest=festivalOf(m,d,lunar);
        $("pNum").textContent=m+"月"+d+"日";
        $("pWk").textContent=WEEK_NAMES[dt.getDay()];
        $("pToday").hidden=(selKey!==todayKey());
        var festEl=$("pFest");
        if(fest){festEl.hidden=false;festEl.textContent=fest}else{festEl.hidden=true}
        $("pLunar").textContent="农历 "+ganzhiOf(lunar.year)+"年 · "+(lunar.isLeap?"闰":"")+LUNAR_MONTH_NAMES[lunar.month-1]+(lunar.day===1?"初一":lunarDayName(lunar.day));

        var list=entriesOf(selKey);
        var ul=$("entryList");ul.innerHTML="";
        list.forEach(function(en){
          var li=document.createElement("li");li.className="entry";
          var tag=tagById(en.tag);
          li.innerHTML='<span class="dot" style="background:'+tag.color+'"></span><span class="txt"></span><span class="tagname">'+tag.name+'</span>';
          li.querySelector(".txt").textContent=en.text;
          var del=document.createElement("button");
          del.type="button";del.className="del";del.textContent="×";del.setAttribute("aria-label","删除这条记录");
          del.addEventListener("click",function(){
            var arr=entriesOf(selKey).filter(function(x){return x.id!==en.id});
            if(arr.length)store.days[selKey]=arr;else delete store.days[selKey];
            save();renderPanel();renderGrid();
          });
          li.appendChild(del);ul.appendChild(li);
        });
        $("emptyNote").style.display=list.length?"none":"block";
        $("pCount").textContent=list.length+" / 3 件";

        var editable=canAdd(selKey);
        $("lockNote").hidden=editable;
        $("addForm").hidden=!(editable&&list.length<3);
        $("fullNote").hidden=!(editable&&list.length>=3);
        /* 卡片下方记录条：选中日 + 这一天的全部小事逐条列全（带各自的标签色点），
           不再只露第一条、其余藏成「等 N 件」；点它弹出记录弹窗记一笔 */
        var stripTxt=$("stripTxt");
        stripTxt.innerHTML="";
        var headEl=document.createElement("span");
        var bEl=document.createElement("b");bEl.textContent=m+"月"+d+"日";
        headEl.appendChild(bEl);
        headEl.appendChild(document.createTextNode(list.length?(" · "+list.length+" 件小事"):" — 还没有记录"));
        stripTxt.appendChild(headEl);
        list.forEach(function(en){
          var tag=tagById(en.tag);
          var row=document.createElement("span");row.className="strip-entry";
          var dot=document.createElement("i");dot.style.background=tag.color;
          var tx=document.createElement("span");tx.textContent=en.text;
          row.appendChild(dot);row.appendChild(tx);
          stripTxt.appendChild(row);
        });
        $("stripAdd").textContent=editable?(list.length<3?"＋ 记一笔":"已记满 3 件"):"还没到这天";
        renderMonthList();
        updateTodayBtn();
      }
      function renderMonthList(){
        var cur=MONTHS[viewIdx];
        var ul=$("monthList");ul.innerHTML="";
        var prefix=cur.y+"-"+pad(cur.m)+"-";
        var keys=Object.keys(store.days).filter(function(k){return k.indexOf(prefix)===0}).sort();
        $("monthEmpty").style.display=keys.length?"none":"block";
        $("monthListTitle").textContent=cur.m+"月记录";
        keys.forEach(function(k){
          var items=store.days[k];
          var li=document.createElement("li");
          var b=document.createElement("button");b.type="button";
          var dd=+k.split("-")[2];
          b.innerHTML='<span class="ml-date">'+cur.m+'月'+dd+'日</span><span class="ml-items"></span>';
          b.querySelector(".ml-items").textContent=items.map(function(x){return x.text}).join(" · ");
          b.addEventListener("click",function(){selKey=k;renderGrid();renderPanel();closeModal()});
          li.appendChild(b);ul.appendChild(li);
        });
      }
      function updateTodayBtn(){
        var btn=$("todayBtn");
        if(todayIdx<0){btn.hidden=true;return}
        btn.hidden=(viewIdx===todayIdx&&selKey===todayKey());
      }

      /* ================= 月份切换（月份条两端花草按钮、右下角卷角、滑动、方向键） ================= */
      function renderAll(animate){
        var cur=MONTHS[viewIdx];
        applyTheme(cur);
        renderPen(cur,animate);
        renderGrid();
        renderPanel();
      }
      function goMonth(idx,dir){
        if(idx<0||idx>=MONTHS.length||idx===viewIdx)return;
        viewIdx=idx;
        var cur=MONTHS[idx];
        var dim=new Date(cur.y,cur.m,0).getDate();
        var sd=Math.min(+selKey.split("-")[2],dim);
        selKey=keyOf(cur.y,cur.m,sd);
        renderAll(true);
        /* 翻页反馈只给右下角卷角：往下翻时卷角自己掀一下，
           页面本体、牧场、日历格都不跟着动 */
        if(dir>0){
          var corner=$("nextBtn");
          corner.classList.remove("curling");void corner.offsetWidth;corner.classList.add("curling");
        }
      }
      $("nextBtn").addEventListener("click",function(){goMonth(viewIdx+1,1)});
      $("barNextBtn").addEventListener("click",function(){goMonth(viewIdx+1,1)});
      $("prevBtn").addEventListener("click",function(){goMonth(viewIdx-1,-1)});
      /* 记录弹窗：平时不显示，点日历下方记录条（记一笔）才打开；关闭回到日历 */
      function openModal(){
        $("modalOverlay").hidden=false;
        document.body.style.overflow="hidden";
        if(!$("addForm").hidden){
          setTimeout(function(){var inp=$("addInput");if(inp)inp.focus({preventScroll:true})},90);
        }
      }
      function closeModal(){
        $("modalOverlay").hidden=true;
        document.body.style.overflow="";
      }
      $("dayStrip").addEventListener("click",openModal);
      $("modalClose").addEventListener("click",closeModal);
      $("modalOverlay").addEventListener("click",function(e){ if(e.target===$("modalOverlay")) closeModal(); });
      document.addEventListener("keydown",function(e){
        if(e.key==="Escape"&&!$("modalOverlay").hidden){closeModal();return}
        if(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")return;
        if(e.key==="ArrowLeft")goMonth(viewIdx-1,-1);
        if(e.key==="ArrowRight")goMonth(viewIdx+1,1);
      });
      var touchX=null;
      $("tin").addEventListener("touchstart",function(e){touchX=e.changedTouches[0].clientX},{passive:true});
      $("tin").addEventListener("touchend",function(e){
        if(touchX===null)return;
        var dx=e.changedTouches[0].clientX-touchX;touchX=null;
        if(Math.abs(dx)>56)goMonth(viewIdx+(dx<0?1:-1),dx<0?1:-1);
      },{passive:true});
      $("todayBtn").addEventListener("click",function(){
        if(todayIdx<0)return;
        selKey=todayKey();
        if(viewIdx!==todayIdx){goMonth(todayIdx,todayIdx>viewIdx?1:-1);selKey=todayKey();renderGrid();renderPanel()}
        else{renderGrid();renderPanel()}
      });

      /* ================= 加记录 ================= */
      var tagRow=$("tagRow");
      TAGS.forEach(function(t){
        var b=document.createElement("button");
        b.type="button";b.className="tag-chip"+(t.id===pickedTag?" on":"");
        b.style.color=t.color;
        b.innerHTML='<i style="background:'+t.color+'"></i>'+t.name;
        b.addEventListener("click",function(){
          pickedTag=t.id;
          var all=tagRow.children;for(var i=0;i<all.length;i++)all[i].classList.toggle("on",TAGS[i].id===pickedTag);
        });
        tagRow.appendChild(b);
      });
      $("addForm").addEventListener("submit",function(e){
        e.preventDefault();
        var input=$("addInput");
        var text=input.value.trim();
        if(!text)return;
        var list=entriesOf(selKey).slice();
        if(list.length>=3)return;
        list.push({id:"e"+Date.now().toString(36)+Math.floor(Math.random()*999),text:text,tag:pickedTag});
        store.days[selKey]=list;
        save();input.value="";
        renderPanel();renderGrid();
      });

      /* ================= 初始化 ================= */
      renderAll(false);
      initStorage();

      /* ================= 声音（WebAudio 合成，无音频文件） ================= */
      var AC = null, bgmGain = null, sfxGain = null, bgmTimer = null, bgmStep = 0, audioStarted = false;
      var soundOn = !(store.settings && store.settings.muted);
      function midiHz(m){ return 440 * Math.pow(2, (m - 69) / 12); }
      function ensureAudio(){
        if(AC) return true;
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if(!Ctor) return false;
        try{
          AC = new Ctor();
          bgmGain = AC.createGain(); bgmGain.gain.value = 0.20; bgmGain.connect(AC.destination);
          sfxGain = AC.createGain(); sfxGain.gain.value = 0.65; sfxGain.connect(AC.destination);
          return true;
        }catch(e){ return false; }
      }
      function tone(dest, freq, t0, dur, type, vol, slideTo){
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
        if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
      }
      function sfxPop(){ if(!AC || !soundOn) return; var t = AC.currentTime; tone(sfxGain, 620, t, 0.09, "triangle", 0.32, 940); }
      function baaSyllable(t0, dur, f0, f1){
        var o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(), lfo = AC.createOscillator(), lg = AC.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.linearRampToValueAtTime(f1 * 1.12, t0 + dur * 0.35);
        o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        lfo.type = "sine"; lfo.frequency.value = 7; lg.gain.value = 22;
        lfo.connect(lg); lg.connect(o.frequency);
        f.type = "lowpass"; f.frequency.value = 1300;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.26, t0 + 0.055);
        g.gain.setValueAtTime(0.26, t0 + dur * 0.62);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(f); f.connect(g); g.connect(sfxGain);
        o.start(t0); o.stop(t0 + dur + 0.05); lfo.start(t0); lfo.stop(t0 + dur + 0.05);
      }
      var baaBuffer = null, baaBroken = false, baaDecoding = false;
      function decodeBaa(done){
        if(baaBuffer){ done(true); return; }
        if(baaDecoding) return;
        baaDecoding = true;
        try{
          var bin = atob(window.BAA_B64 || "");
          var bytes = new Uint8Array(bin.length);
          for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          AC.decodeAudioData(bytes.buffer, function(buf){ baaBuffer = buf; baaDecoding = false; done(true); }, function(){ baaBroken = true; baaDecoding = false; done(false); });
        }catch(e){ baaBroken = true; baaDecoding = false; done(false); }
      }
      function playBaaBuffer(){
        var src = AC.createBufferSource(); src.buffer = baaBuffer; src.connect(sfxGain); src.start();
      }
      function sfxBaa(){
        if(!soundOn) return;
        if(!ensureAudio()){ return; }
        if(AC.resume) AC.resume();
        if(baaBuffer){ playBaaBuffer(); return; }
        if(baaBroken){ synthBaa(); return; }
        decodeBaa(function(ok){ if(ok) playBaaBuffer(); else synthBaa(); });
      }
      function synthBaa(){
        if(!AC || !soundOn) return; var t = AC.currentTime;
        baaSyllable(t, 0.34, 470, 560);
        baaSyllable(t + 0.43, 0.46, 520, 430);
      }
      var MELODY = [67,71,74,79, 74,71,69,71, 67,71,74,71, 69,-1,62,-1,
                    67,71,74,79, 81,79,74,71, 74,71,69,71, 67,-1,-1,-1,
                    67,71,74,79, 74,71,69,71, 67,71,74,71, 69,-1,62,-1,
                    67,71,74,79, 81,79,74,71, 74,71,69,71, 67,-1,-1,-1];
      var BASS = [43, 48, 43, 50];
      function bgmTick(){
        if(!AC) return;
        var stepDur = 0.19, ahead = AC.currentTime + 0.06;
        var n = MELODY[bgmStep % MELODY.length];
        if(n > 0){
          tone(bgmGain, midiHz(n), ahead, 0.36, "triangle", 0.55);
          tone(bgmGain, midiHz(n) * 2, ahead, 0.2, "sine", 0.18);
        }
        if(bgmStep % 8 === 0){
          var b = BASS[(bgmStep / 8) % BASS.length | 0];
          tone(bgmGain, midiHz(b), ahead, 1.6, "sine", 0.35);
          tone(bgmGain, midiHz(b + 7), ahead, 1.6, "sine", 0.15);
        }
        bgmStep++;
      }
      function startBgm(){ if(bgmTimer || !AC) return; bgmTimer = setInterval(bgmTick, 190); }
      function stopBgm(){ if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; } }
      function refreshSoundBtn(){ var b = $("soundBtn"); if(b) b.textContent = soundOn ? "♪ 音乐：开" : "♪ 音乐：关"; }
      document.addEventListener("pointerdown", function(){
        if(audioStarted) return; audioStarted = true;
        if(ensureAudio()){ if(AC.resume) AC.resume(); if(soundOn) startBgm(); }
      });
      document.addEventListener("click", function(e){
        if(!AC || !soundOn) return;
        var t = e.target;
        if(t && t.closest && t.closest(".sheep")){ sfxBaa(); return; }
        if(t && t.closest && t.closest("button")){ sfxPop(); }
      });
      $("soundBtn").addEventListener("click", function(){
        soundOn = !soundOn;
        if(!store.settings) store.settings = {};
        store.settings.muted = !soundOn; save();
        if(soundOn){ if(ensureAudio()){ if(AC.resume) AC.resume(); startBgm(); sfxPop(); } }
        else stopBgm();
        refreshSoundBtn();
      });
      refreshSoundBtn();

      /* ================= 全网记录榜（§3.16 内测）+ 关注引导 ================= */
      var rankPeriod = "all", rankCache = {}, lastSubmitAt = 0, lastSubmitted = -1;
      function totalCount(){ var n = 0; for(var k in store.days){ var l = store.days[k]; if(l) n += l.length; } return n; }
      async function rankMt(){
        var bv = await getBuildVersion(); var cv = getClientVersion(bv);
        var mt = window.xhs && window.xhs.miniTool;
        if(cv !== null && cv >= 9510 && mt && typeof mt.submitScore === "function" && typeof mt.getRankList === "function" && typeof mt.getMyRank === "function") return mt;
        return null;
      }
      var rankOff = false;
      function rankDenied(){ rankOff = true; }
      async function initRank(){ /* 入口常驻显示，是否可用在打开榜单时判断 */ }
      async function submitMyScore(){
        if(rankOff) return;
        var n = totalCount(); if(n <= 0) return;
        var now = Date.now();
        if(n === lastSubmitted || now - lastSubmitAt < 45000) return;
        var mt = await rankMt(); if(!mt) return;
        try{
          await mt.submitScore({ board: 1, score: n });
          lastSubmitted = n; lastSubmitAt = now;
        }catch(e){ if(e && e.errCode === 1005) rankDenied(); }
      }
      function openOverlay(id){ $(id).hidden = false; document.body.style.overflow = "hidden"; }
      function closeOverlay(id){ $(id).hidden = true; document.body.style.overflow = ""; }
      async function loadRank(){
        var note = $("rankNote"), list = $("rankList"), my = $("rankMy");
        var cached = rankCache[rankPeriod];
        if(cached && Date.now() - cached.at < 45000){ renderRank(cached.list, cached.my); return; }
        note.hidden = false; note.textContent = "正在加载榜单…"; list.innerHTML = ""; my.textContent = "正在看看你的名次…";
        var mt = await rankMt();
        if(!mt){ note.textContent = "排行榜需要小红书 9.51 以上版本，这里暂时看不了。"; my.textContent = "我已记 " + totalCount() + " 件小事"; return; }
        for(var attempt = 0; attempt < 3; attempt++){
          try{
            var res = await Promise.all([ mt.getRankList({ board: 1, period: rankPeriod }), mt.getMyRank({ board: 1, period: rankPeriod }) ]);
            rankCache[rankPeriod] = { at: Date.now(), list: res[0], my: res[1] };
            renderRank(res[0], res[1]);
            return;
          }catch(e){
            if(e && e.errCode === 1005){ rankDenied(); note.hidden = false; note.textContent = "还没开通排行榜授权：上传新版时记得勾选「用户头像昵称授权」，勾上后榜单就能用了。"; my.textContent = "我已记 " + totalCount() + " 件小事"; return; }
            if(e && e.errCode === 2002 && attempt < 2){ await new Promise(function(r){ setTimeout(r, 800 * (attempt + 1)); }); continue; }
            note.textContent = "榜单加载失败，稍后再试试。";
            return;
          }
        }
      }
      function renderRank(listRes, myRes){
        var note = $("rankNote"), list = $("rankList"), my = $("rankMy");
        var rows = (listRes && listRes.data) || [];
        list.innerHTML = "";
        rows.forEach(function(r){
          var li = document.createElement("li");
          var no = document.createElement("span"); no.className = "rank-no"; no.textContent = r.rank;
          var nm = document.createElement("span"); nm.className = "rank-name"; nm.textContent = r.nickname || "小羊主人";
          var sc = document.createElement("span"); sc.className = "rank-score"; sc.textContent = r.score + " 件";
          li.appendChild(no); li.appendChild(nm); li.appendChild(sc); list.appendChild(li);
        });
        note.hidden = rows.length > 0;
        if(!rows.length) note.textContent = "还没有人上榜，快来记下第一件小事。";
        if(myRes){
          if(myRes.status === "EXACT") my.textContent = "我的排名：第 " + myRes.rank + " 名 · 共记 " + myRes.score + " 件";
          else if(myRes.status === "OVER_LIMIT") my.textContent = "我的排名：500 名外 · 共记 " + totalCount() + " 件，继续加油";
          else my.textContent = "我还没上榜 · 已记 " + totalCount() + " 件，记下小事就能上榜";
        }
      }
      $("rankBtn").addEventListener("click", function(){ openOverlay("rankOverlay"); loadRank(); });
      $("rankClose").addEventListener("click", function(){ closeOverlay("rankOverlay"); });
      $("rankOverlay").addEventListener("click", function(e){ if(e.target === $("rankOverlay")) closeOverlay("rankOverlay"); });
      $("rankTabs").addEventListener("click", function(e){
        var b = e.target.closest ? e.target.closest(".rank-tab") : null; if(!b) return;
        rankPeriod = b.getAttribute("data-period");
        var tabs = $("rankTabs").querySelectorAll(".rank-tab");
        for(var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("on", tabs[i] === b);
        loadRank();
      });
      $("followBtn").addEventListener("click", function(){ openOverlay("followOverlay"); });
      $("followClose").addEventListener("click", function(){ closeOverlay("followOverlay"); });
      $("followOverlay").addEventListener("click", function(e){ if(e.target === $("followOverlay")) closeOverlay("followOverlay"); });
      initRank();

      /* 榜单/关注弹窗关闭兜底：事件委托 + Esc */
      document.addEventListener("click", function(e){
        var t = e.target;
        if(t && t.id === "rankClose") closeOverlay("rankOverlay");
        if(t && t.id === "followClose") closeOverlay("followOverlay");
      });
      document.addEventListener("keydown", function(e){
        if(e.key === "Escape"){ closeOverlay("rankOverlay"); closeOverlay("followOverlay"); }
      });
