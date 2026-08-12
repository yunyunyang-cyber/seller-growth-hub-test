# Seller Growth Hub

本项目继续使用 GitHub Pages 的纯静态架构，无需构建工具或服务器。

## 页面

- `index.html`：邀请品机会池，读取同目录的 `data.csv`。
- `self-selection.html`：自主上新品选品指南。
- `listing-guide.html`：Listing 优化指南与高价品专属建议。
- `guide-content.js`：两份指南的文字、图片和模块数据。
- `guide.js`：将指南数据生成图文页面。
- `assets/ppt/`：从企划案 PPT 提取的案例图片。

## 日常更新

商品更新时仅替换 `data.csv`。请保持现有 17 列的字段顺序，保存为 UTF-8，并确保标题与规格中不含换行。`modelid`、`itemid` 建议按文本格式导出。

页面会自动忽略标题、邀请 ID 缺失及价格小于等于 0 的异常记录。内部核价字段仍保留在 CSV 中，但不会在商家页面展示。

## 发布

将本目录所有文件提交到 GitHub 仓库的 `main` 分支。GitHub Pages 仍从仓库根目录发布，不需要改变现有 Pages 设置。

本地预览必须通过静态网页服务器打开，直接双击 `index.html` 时浏览器可能阻止读取 `data.csv`。

## 使用新版 PPT 更新指南

页面展示层和指南内容已经分离。以后更新企划案时：

1. 从新版 PPT 对应页面提取案例图片，放入 `assets/ppt/`。
2. 在 `guide-content.js` 中更新模块文字和图片文件名。
3. 不需要重写 `self-selection.html`、`listing-guide.html` 或页面样式。

如果图片沿用相同文件名，只需覆盖图片并提交即可。若版式或内容模块发生明显变化，再同步调整 `guide-content.js`。
