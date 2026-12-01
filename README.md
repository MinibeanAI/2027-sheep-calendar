# 2027 小羊日历

2027 羊年主题的手机网页日历：牧场里的小羊每个月多一只，1 月 1 只、12 月 12 只，全年 12 只不同花色的小羊。点任意一天，可以记下最多 3 件小事。

## 功能

- 阳历 + 农历双历，含传统节日（春节、元宵、端午、七夕、中秋、重阳等）
- 每月一只新小羊：新羊入场动画 + 全部小羊各自的待机动画（GIF）
- 每月主题色跟当月新羊的毛色走（低饱和粉彩）
- 记小事：日常 / 纪念 / 生日 / 正事 / 心情五种标签，每天最多 3 件
- 点小羊会「咩」一声（真实小羊录音），带祝福语；背景音乐为代码实时合成的牧场风旋律，可一键静音
- 「回到今天」按钮固定在右上角；打开自动定位到系统当天
- 记录默认存浏览器本地；登录后可云端同步，换设备也能看到

## 运行

纯静态站点，没有构建步骤。任选一种：

- 本地：用任意静态服务器打开 `index.html`（如 `npx serve .`）
- 部署：把整个目录上传到 Cloudflare Pages / GitHub Pages / Vercel / Netlify 即可

## 云同步（可选）

云同步用 [Neon](https://neon.com) 的 Auth + Data API（Postgres）。不配也能用，只是记录只存本机。

1. 在 Neon 新建项目，开通 Neon Auth 和 Data API
2. 建表并开启行级安全（每人只能读写自己的记录）：

```sql
create table public.day_records (
  user_id    text not null,
  day_key    text not null,          -- YYYY-MM-DD
  items      jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (user_id, day_key)
);
alter table public.day_records enable row level security;
grant select, insert, update, delete on public.day_records to authenticated;
create policy "own records" on public.day_records
  for all to authenticated
  using ((select auth.user_id()) = user_id)
  with check ((select auth.user_id()) = user_id);
```

3. 把 `cloud.js` 顶部的 `AUTH`、`REST` 两个常量换成你自己项目的 Auth URL 和 Data API 地址
4. 在 Neon Auth 设置的 Domains 里加上你的站点域名

## 素材说明

- 字体：清松手写体 1（JasonHandwriting1），遵循该字体自身的免费授权
- 羊叫声：真实小羊录音，源自 Wikimedia Commons《Lamb bleating and its mother's response》
- 小羊插画与牧场背景：本项目原创生成图，随代码一同以 MIT 发布

## License

代码以 [MIT](LICENSE) 协议开源。字体与音频素材遵循各自的授权条款（见上）。
