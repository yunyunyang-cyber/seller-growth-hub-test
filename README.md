# Seller Growth Hub

通过 GitHub Pages 从 main 分支根目录发布。index.html 是邀请品机会池，product.html 是商品详情，listing-guide.html 是 Listing 指南。

更新商品时替换 UTF-8 data.csv，保留列顺序和文本 ID。末尾四列为 brand、itemImgUrl、source_type_new、similarPrice。Top 款使用 A 标记，相似款参考价只用于优先寻100%同款的规格。第 10 列 final_1688_link 用于 1688 找款入口。

改 Listing 文案或动态图片请编辑 guide-content.js。图片放在 assets/ppt/。调整页面模块需要移动 listing-guide.html 中的完整 section，同时保留模块 ID。

## 同款聚拢推荐（similar.json）

详情页「查看更多相似款热销机会品」的用途是**给已有货源的卖家集中提报**：池内同一个商品常被不同卖家、不同规格、新旧包装反复收录，这个区块把同一款的其他机会聚到一起，配「复制这一组同款的邀请 ID」一次填进 SCS。

判定顺序（硬门槛在前）：

1. **同品牌**：brand 列归一化后（去空格标点、别名合并，如 "rom&nd, romand"）必须一致；品牌为空或标为「无品牌」时才跳过这一条，只按首图主体判断。
2. **同品类**：l4 归入品类家族，l4 缺失时用标题品类词兜底。
3. **首图主体相似 ≥0.80**：rembg 抠掉背景后取 DINOv2 外形特征；同一张首图直接判为同款（得分 1.0）。
4. 配色不参与——同款不同色号是常态，卡颜色会误杀。相似度分值只在生成阶段使用，不上页面。

- 生成：`python tools/build_similar.py --out similar.json --top 6 --threshold 0.80`（首次需 numpy / pillow / torch / torchvision / transformers / rembg / onnxruntime）
- 抽样验证：`--limit 200 --out similar_test.json`
- 前端只读 similar.json；读不到或某商品无记录时退回「同一张首图」的精确匹配，再没有就不显示该区块，不报错。
- 每次替换 data.csv 后重新生成一次，避免新商品没有推荐。

## 品牌筛选

品牌是带模糊搜索的输入框（index.html 的 #brandFilter），输入前几个字母即可带出候选，候选右侧显示该品牌商品数。品牌列表与数量都由 data.csv 的 brand 列实时统计，无需额外维护。

## 其他

detail 页只保留一个 1688 入口：已选规格卡下方的「1688 找相似货源」细横条，跟随当前规格取 final_1688_link，没有链接时整条隐藏。顶部原有裸链接已移除。筛选器「平台要求」的两个选项显示为「相似款 / 优先上100% 同款」，对应 data.csv 的原值不变。
