# CakeCraft 前端說明

這個資料夾是客製化蛋糕訂購平台的前端展示。直接開啟 `index.html`，填寫姓名和電話後，就能進入菜單並體驗訂購流程。

## 頁面與檔案

```text
CakeCraft/
├── README.md
└── forntend/
    ├── index.html                 首頁與姓名、電話表單
    ├── menu.html                  蛋糕分類與菜單
    ├── customize.html             客製需求與取貨日期表單
    ├── success.html               送出完成頁
    ├── orders.html                我的訂單
    ├── admin.html                 管理後台畫面示意
    ├── FRONTEND.md                本說明文件
    └── assets/
        ├── css/style.css          共用樣式
        ├── js/app.js               頁面互動與示範資料
        └── images/                 蛋糕示意插畫
```

## 操作流程

1. 在 `index.html` 輸入姓名與 09 開頭的 10 碼手機號碼。
2. 在 `menu.html` 選擇蛋糕分類與款式。
3. 在 `customize.html` 填寫尺寸、口味、祝福文字與取貨日期，再送出需求。
4. 在 `success.html` 查看送出結果，或到 `orders.html` 查詢相同姓名與電話的訂單。

`admin.html` 可直接開啟，用來預覽訂單搜尋、篩選和狀態調整畫面。

## 目前的資料保存方式

- 姓名、電話與最近送出的訂單編號保存在瀏覽器的 `sessionStorage`。
- 示範訂單保存在同一瀏覽器的 `localStorage`。
- 資料不會跨瀏覽器或裝置同步。清除瀏覽器資料後，示範訂單也會消失。
- 管理後台目前只有畫面與前端互動，沒有登入或伺服器權限控管。

這是純前端版本。正式使用時，訂單建立與查詢、身分驗證及後台權限都需要由後端與資料庫處理。
