import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://fy-deng.github.io/",
    title: "Nox",
    description: "Nox｜AI 自动化与自托管记录：亲测和资料整理分开标注。",
    author: "Nox",
    profile: "https://fy-deng.github.io/",
    ogImage: "default-og.jpg",
    lang: "zh-CN",
    timezone: "Asia/Shanghai",
    dir: "ltr",
  },
  posts: {
    perPage: 10,
    perIndex: 6,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: { enabled: false },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/fy-deng" },
    { name: "x",        url: "https://x.com/fydeng" },
    { name: "telegram", url: "https://t.me/iailabs" },
  ],
  shareLinks: [
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail",     url: "mailto:?subject=%E6%8E%A8%E8%8D%90%E4%B8%80%E7%AF%87%E6%96%87%E7%AB%A0&body=" },
  ],
});