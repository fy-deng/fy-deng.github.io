---
name: Nox
description: Nox｜AI 自动化与自托管记录。墨黑底、单一信号青柠色、电光青渐变搭档。
colors:
  primary: "#C6F432"
  on-primary: "#0E1217"
  primary-ink: "#3E6B00"
  secondary: "#5BE7F0"
  neutral: "#0E1217"
  dark:
    surface: "#0E1217"
    surface-container: "#171C23"
    on-surface: "#E8ECEF"
    on-surface-variant: "#97A1AB"
    outline: "#2E3640"
  light:
    surface: "#F6F7F2"
    surface-container: "#FFFFFF"
    on-surface: "#14181D"
    on-surface-variant: "#5B646E"
    outline: "#D9DCD2"
typography:
  heading: { fontFamily: Noto Sans SC, fontWeight: 700, lineHeight: 1.3 }
  body: { fontFamily: Noto Sans SC, fontSize: 17px, lineHeight: 1.75 }
rounded: { sm: 6px, DEFAULT: 10px, lg: 20px, full: 9999px }
spacing: { unit: 8px, gutter: 24px }
---

## 用法

- 标记：墨夜圆角方块 + 青柠到电光青信号环 + 青柠中心点（`public/favicon.svg`）。深浅模式都用同一枚，不反色。
- 青柠色只给信号用：结论、通过、可点状态。页面其余部分保持安静的墨色或纸色。
- 浅底正文不用 `#C6F432` 写字（对比度不够），需要绿色文字时用 `#3E6B00`。
- 图标最小 16px；页眉 28px、首页标题 40–48px。不要拉伸、不要加投影、不要换渐变方向（左下青柠 → 右上电光青）。
- OG 默认图 `public/default-og.jpg`（1200×630），动态 OG 保持关闭。
