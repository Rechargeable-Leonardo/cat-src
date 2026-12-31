# 黑猫暴食夜 · Midnight Munch

黑猫恰人小游戏。组装一只圆头黑猫，冲进夜市，看看一分钟能吞掉多少人。

**[在线试玩](https://griffin-grid.gmbh/cat-src/)** · [GitHub Pages 备用入口](https://rechargeable-leonardo.github.io/cat-src/) · [Vercel 直达](https://cat-src.vercel.app/) · [下载单文件游戏](https://github.com/Rechargeable-Leonardo/cat-src/raw/refs/heads/main/docs/index.html)

将 `index.html` 保存到本地即可离线游玩，也可以改名为 `黑猫暴食夜.html` 发给朋友。部分手机聊天软件的文件预览不执行网页脚本，请保存文件后用浏览器打开。

![圆头耄耋和吞天巨口](poses.png)

## 玩法

选择嘴、爪和尾巴，也可以随机组装。点首页的圆头耄耋能看到大嘴动作。

- 电脑用 WASD、方向键或按住鼠标移动，空格或 Shift 冲刺。按 Esc 或 P 切换暂停，升级时按 1、2、3 选择强化。
- 手机上拖动移动，另一只手点右下角闪电冲刺。
- 靠近路人就能吞噬。运动员可以刷新冲刺，金帽富豪增加两秒时间。2.45 秒内接着吃可以保持连吞，每连吞 8 人有机会触发暴食。
- 躲避巡警，或在冲刺、暴食期间反吃。被电晕的巡警也可以吃。每局基础倒计时 60 秒，七名富豪与一次加时强化至多延长 19 秒。生命耗尽会提前结束。
- 最高纪录、音效开关和上次组装保存在当前浏览器可用的本地存储中。

## 维护

运行 `node build.cjs` 将本目录的模块和素材打包为 `docs/index.html`。加上 `--offline` 还会在仓库上一级目录写入 `黑猫暴食夜.html`。游戏本身不需要 Node 或网络。

GitHub Pages 和 Vercel 都跟随 `main` 分支自动发布。修改源码后请运行打包命令，把源码和生成的 HTML 一起提交。GitHub Pages 直接发布 `/docs`。Vercel 在发布同一目录前会运行 `node build.cjs --check`，核对源码与成品是否一致。

主站 Vercel 项目将 `/cat-src` 补全为 `/cat-src/`，再把该路径下的请求转发到 `https://cat-src.vercel.app/`。更新游戏无需重新部署主站。如果以后拆分网页资源，请使用相对路径，保持主站和 GitHub Pages 子目录都能访问。

浏览器测试需要本机 Chrome 与 Playwright。

- `node qa.cjs` 检查离线运行、16 个视口、27 种组合、键鼠及双指操作、偏好与纪录。
- `node qa.cjs --url https://griffin-grid.gmbh/cat-src/` 对主站入口执行同一套测试，并逐字节核对线上页面与本地成品。可将网址换成 GitHub Pages 或 Vercel 直达地址。
- `node poses.cjs` 检查 162 个猫咪姿势、鼠标移动和升级。
- `node balance.cjs` 用 27 局可复现的模拟检查碰撞、升级、超时、加时和耗尽生命。
- `node preview.cjs` 在浏览器中用游戏角色绘制上方预览图。

## 美术

黑猫两种姿势根据群友给的参考图用 Canvas 像素绘制。部件、路人、街区、图标与主标题均由代码绘制。音效使用 Web Audio 合成。屋顶背景 [rooftop.png](rooftop.png) 已内嵌入成品，使用内置 imagegen 生成。下方是该背景的完整提示词。

```text
Use case: stylized-concept. Asset type: a full-bleed 16:9 horizontal retro pixel art VIDEO GAME BACKGROUND ONLY. A breathtaking nocturnal rooftop view in a playful Halloween Japanese city, from an elevated position. Beautiful rich indigo twilight sky full of pinprick stars and occasional four point pixel stars, two thin diagonal shooting stars, small distant groups of flying bats, fine wispy mauve pixel clouds, a warm low pink-violet glow along the horizon. A large luminous pale buttery golden full moon with a few subtle pixel craters suspended in the sky centered at x=23% y=45% of the frame, diameter 31% of image HEIGHT, behind a couple of thin clouds. Distant layered atmospheric perspective of blue violet and purple apartment buildings, rooftop aerials and water tanks and a spindly illuminated red and purple Tokyo radio tower at x=49%, twinkling windows in warm gold and rose. At the extreme left edge dark silhouetted utility pole with thin drooping overhead wires, an illuminated hot pink neon fishbone pictogram sign on side of building at the far left edge. In the near foreground a wide completely empty HORIZONTAL rooftop ledge, with a broad flat clean lavender-blue moonlit top surface running from 78% down to 88% of image height, below that the front face is dark navy bricks with moss and trailing vines. A few silhouetted small weeds, pipes, and vents only at far left and far right edges. A perfectly flat empty surface at the bottom center to stand a game character on. NO characters or animals. Upper 30% of sky mostly clear dark indigo starry sky for UI added later. Keep dramatic and stylish, magical, nostalgic. Authentic hand-pixeled 16-bit video game illustration, crisp visible square pixels and stair stepping, restrained palette, pixel clusters, beautiful layering, subtle dither, feels like native 480x270 art upscaled, highly art-directed arcade game. Saturated jewel colors, dark cool night. Flat side scroller camera. NO text, no writing, no interface, no frames, no logos, no border, no watermarks.
```
