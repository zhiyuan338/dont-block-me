# 千万别把我拉黑呀！

[打开定型文生成器](https://zhiyuan338.github.io/dont-block-me/)

> 天庭千万别把花果山拉黑呀！
>
> 本人大闹天宫次年 fall，准备石头裂开后入读花果山，想把握时间猛猛积累养马经验！这次事件过后，其他天庭的太白金星会对花果山背景的石猴有所顾虑吗？以后天庭在招安的时候会对花果山的石猴提出更高的服从调剂的觉悟要求吗？我还没蹦出来呢怎么就多了一层隐形进体制门槛

从[港中深求职](https://zhiyuan338.github.io/dont-block-me/#id=cuhksz)到[天塌了还保研吗](https://zhiyuan338.github.io/dont-block-me/#id=sky)，共 55 个剧本。全部是套用句式写的二创，纯属玩梗。

- 用关键词搜剧本，或点「随机反串」抽一篇。
- 点蓝色词语改写，同一处填空在全文同步更新。也可以借别的剧本的梗，或用「自定义填写」一次改完 11 个词。
- 复制纯文本、下载 PNG 或复制分享链接。改过的剧本在当前页面内保留，刷新后可用分享链接恢复对应文案。
- 想让自己的 AI 写一篇？在[页面底部](https://zhiyuan338.github.io/dont-block-me/#prompt)输入主题或关键词，按回车可以换行。点「复制提示词」后粘贴给 AI。提示词包含原始模板，要求只替换 11 种占位符，保留固定文字和空行，全文以“门槛”结尾。

文字、图片和提示词都在浏览器内生成，页面不会请求 AI 服务。分享链接的 `#` 后包含剧本编号和你修改的词条，拿到链接的人都能看到。主题输入框里的内容不会进入分享链接。

## 本地运行

直接用浏览器打开 [docs/index.html](docs/index.html) 即可使用。分享链接指向线上生成器。也可以启动静态服务器后打开 [本地页面](http://127.0.0.1:8000/)。

```sh
uv run --no-project python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

在 [docs/text.js](docs/text.js) 修改模板和词条，在 [docs/presets.js](docs/presets.js) 添加剧本。剧本编号用于分享链接，请保持唯一且稳定。

运行 `node test.mjs` 检查模板、各剧本的字段替换和分享链接。每次推送到 `main` 时，[GitHub Actions](.github/workflows/pages.yml) 会运行测试，通过后将 `docs/` 发布到 GitHub Pages。
