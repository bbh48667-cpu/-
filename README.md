# 听屿 · Tingyu

一张可以调音的风景。点湖面让水声退远，点木屋添一点炉火，再给这一晚下一场雨。

[下载这个版本的完整项目](https://github.com/bbh48667-cpu/-/archive/refs/heads/tingyu.zip) · [创作题与 Prompt](docs/brief.md) · [素材清单](docs/materials.md) · [评分标准](docs/rubric.md) · [实测记录](docs/evaluation.md)

![听屿首页。月亮和松林间有一间亮着灯的木屋，湖面、松林和木屋各有独立音量入口。](docs/desktop.jpg)

## 一分钟体验

下载本分支 ZIP，**完整解压后双击 `index.html`**。初始静音，点击圆形播放键开始。网页完全在浏览器里运行，无需登录、密钥、构建或网络。

1. 在「月下松湖」点击水波图标，把湖水调到 **34%**。进入混音台，将细雨加到 **55%**。
2. 点击爱心，保存为「松湖夜雨」。切换到竹林或海岸，再从「我的收藏」找回这一晚。
3. 选择 **25 分钟** 定时，在最后 10 秒渐弱。按 **F** 隐藏界面，移动鼠标或轻触页面可找回退出按钮。
4. 在混音台点「导出 30 秒」，获得配方的立体声 WAV 预览。导出使用点击时的配方，独立渲染 30 秒，不受实时收听进度与定时器影响。

| 控制 | 操作 |
| --- | --- |
| 播放与暂停 | 圆形主按钮，或页面空白处获得焦点后按空格 |
| 场景切换 | 底部场景卡、左右方向键或随机漫游。手机可横滑卡片 |
| 调音 | 点击画面图标或混音台滑块，点击声轨名称可静音和恢复 |
| 退出 | Esc 关闭弹窗或退出沉浸模式 |

![混音台，八种可独立调节的声音，带总音量、复原、收藏和导出。](docs/mixer.jpg)

<details>
<summary>查看手机竖屏效果</summary>

<img src="docs/portrait.jpg" alt="手机上的月下松湖" width="330">
</details>

## 制作与复用

- HTML、CSS、原生 JavaScript 与 Canvas 构成界面。`scenes.js` 保存六份预设，`sound.js` 以 Web Audio API 独立调节声轨增益并用 OfflineAudioContext 导出 PCM。
- 场景插画和环境声由 AI 生成。8 个脚本封装的 MP3 可按需解码，调音时无需重新生成声音。详见[素材提示词与加工记录](docs/materials.md)。字体子集附 [SIL OFL 许可](assets/fonts/OFL.txt)。
- 配方只存于当前浏览器。移动文件、改用另一种入口或清理本地数据可能导致收藏不可见。项目不会把配方或访问数据发送到服务器。

**生成单文件版与独立素材包**　安装 Python 3.10 或更新版本后，在本目录运行以下命令。脚本只用标准库，输出为 `dist/Tingyu.html` 与 `dist/Tingyu-materials.zip`。

```shell
python tools/pack.py
```

**可选的浏览器回归测试**　使用 Python 和 Playwright 在全新浏览器上下文运行。下面以已安装 Microsoft Edge 的环境为例。使用 Playwright 自带浏览器时先运行 `python -m playwright install chromium`，然后省略 `--channel msedge`。

```shell
python -m pip install playwright
python tests/check.py --channel msedge --timer --out dist/test
```

测试会逐轨检查输出、读回导出的 WAV、实跑 1 分钟定时、检验收藏恢复与删除，并覆盖 11 种视口。详见[评测边界与结果](docs/evaluation.md)。
