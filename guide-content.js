/*
 * 指南内容数据层。
 * PPT 更新时，重新提取图片到 assets/ppt，并在本文件中替换文字与 image 路径即可。
 * 页面结构与样式无需重写。
 */
window.GUIDE_CONTENT={
  selection:{
    categories:[
      {name:"眼妆",range:"0–4 CNY",tag:"低门槛 · 新手友好",summary:"从使用简单、功能明确的单品开始，避免一次铺太多色号。",points:["极细眼线胶笔","双色懒人眼影棒","带刷眉粉 / 定型眉胶","自然纤长睫毛膏"],images:["image25.png","image14.png"]},
      {name:"唇妆",range:"0–5 CNY",tag:"高频刚需 · 色号驱动",summary:"重点看持久、防水、丰唇与韩系浅色；图片必须让色号差异一眼可见。",points:["Mini 唇釉","染唇液 / 镜面唇釉","唇线笔","亮面唇蜜"],images:["image39.jpg","image34.png"]},
      {name:"面部彩妆",range:"0–5 CNY",tag:"实用功能 · 多肤色",summary:"低价带靠清晰功能和多色号承接，新手优先做需求容易理解的单品。",points:["多色遮瑕","定妆散粉","Mini 腮红","修容 / 腮红棒"],images:["image49.jpg","image45.png"]},
      {name:"进阶套装",range:"6–20 CNY",tag:"组合价值 · 包材升级",summary:"不是简单加件数，要围绕完整妆效、礼物或便携场景建立组合。",points:["唇线笔 + 唇釉","腮红高光一体盘","多色眼影盘","底妆 + 定妆"],images:["image55.png","image110.png"]}
    ],
    premium:[
      {title:"礼赠型美妆礼盒",answer:"完整内容 + 节日氛围 + 可送礼包装",image:"image112.png",check:["首图完整展示盒内全部内容","标题前置件数、容量和节日场景","包装能支撑更高客单价"]},
      {title:"低价多件套",answer:"件数明确 + 性价比直观 + 组合合理",image:"image111.png",check:["用 X PCS 明确件数","不是重复无价值的小样堆叠","主图看得清每件商品"]},
      {title:"综合彩妆盘",answer:"X in 1 + 完整妆效 + 统一视觉",image:"image108.png",check:["说明能完成哪些妆容步骤","颜色与工具组合合理","画面有质感、功能一眼可懂"]}
    ]
  },
  listing:{
    steps:[
      {num:"01",title:"视频：第一镜就看见商品和效果",why:"商品第一镜就要入画。美妆看的是上脸效果，至少给手部试色。",good:"前几镜讲清商品和效果，节奏不拖；画面优先，可配英文字幕强化关键卖点；别出现小语种语言；无拍摄能力可去 TikTok、Instagram 找热销素材。",bad:"图拼成 PPT，没有实测画面；搬运别人的视频拼贴自己产品图，没有自己产品的镜头，无法建立消费者信任。",videos:[{src:"listing-video-1.mp4",poster:"listing-video-1.jpg",verdict:"do"},{src:"listing-video-2.mp4",poster:"listing-video-2.jpg",verdict:"dont"},{src:"listing-video-3.mp4",poster:"listing-video-3.jpg",verdict:"do"},{src:"listing-video-4.mp4",poster:"listing-video-4.jpg",verdict:"dont"}]},
      {num:"02",title:"首图：3 秒看懂卖什么",why:"买家先看图再读文字。主体、效果和核心差异必须同时清楚。",good:"产品主体大、效果明确、风格统一；多色号选主推吸睛色。",bad:"商品主体不突出、背景乱、只放模特或堆满卖点ai味过强。",images:[{src:"s1-do-1.jpg",verdict:"do"},{src:"s1-dont-1.jpg",verdict:"dont"},{src:"s1-do-2.jpg",verdict:"do"},{src:"s1-dont-2.jpg",verdict:"dont"}]},
      {num:"03",title:"英文标题：先说品类和关键规格",why:"新人最容易把中文直译或重复堆词，导致用户看不懂、搜索权重受影响。",good:"Brand + Product + Key Feature + Use Case；套装前置件数，彩妆盘前置颜色数。",bad:"全大写、中文网络词直译、同一关键词重复两次以上。",images:["image91.png","image100.png"]},
      {num:"04",title:"商详：用图解释效果与使用方法",why:"纯文字参数无法建立信任，特别是白牌商品更需要视觉证明。",good:"核心卖点 → 适用人群 → 参数 → 使用方法 → 包装清单；英文约 500 字符内。",bad:"复制标题凑字数、整段机翻、只写基础参数、图片与主图完全重复。",images:["image98.png","image95.png"]},
      {num:"05",title:"变体：不点图片也能选对",why:"只写 A01、A02 会让用户逐个试错，直接增加流失。",good:"色号描述、规格等精准翻译，能让用户直接获取产品关键效果和卖点",bad:"仅使用内部代码，颜色、容量和数量信息不清。",images:["image101.png","image94.png"]}
    ],
    premium:[
      {title:"美妆礼盒",headline:"完整展示内容，先卖“礼物感”",image:"image112.png",formula:"节日场景 + X PCS + 核心品类 + Gift Set"},
      {title:"低价套装",headline:"突出件数和性价比",image:"image118.png",formula:"X PCS 前置 + 品类组合 + Value Set"},
      {title:"综合彩妆盘",headline:"强调多功能和完整妆效",image:"image121.png",formula:"X in 1 + Full Makeover + Multifunctional"}
    ]
  }
};
