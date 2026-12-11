const store = require('./utils/store.js');
const cloud = require('./utils/cloud.js');
const assetSync = require('./utils/asset-sync.js');

App({
    globalData: {
        appName: '悠悠工作台',
        store: store,
        version: '0.1.0',

        /**
         * 云开发环境 ID
         *
         * 填了才会启用「图片云备份」：饮食贴纸、书籍封面会上传到云存储，
         * 拿到 cloud:// 的 fileID 存进记录，换设备才能看到同一张图。
         *
         * 获取方式：微信开发者工具 → 云开发 → 设置 → 环境 ID（形如 xxx-1a2b3c）
         * 留空时全部走本地，功能不受影响，也不会报错。
         */
        cloudEnv: '',
    },

    onLaunch() {
        // 预留：升级时对本地数据结构做兼容处理
        store.ensureSchema();

        // 云环境没配就直接跳过，别让启动流程等它
        if (!cloud.init(this.globalData.cloudEnv)) {
            return;
        }

        // 等首屏渲染完再补传，避免和启动抢资源；
        // 内部有 6 小时节流，不会每次冷启都扫一遍
        const app = this;
        setTimeout(function () {
            assetSync.autoRun().then(function (status) {
                if (status && status.uploaded > 0) {
                    app.globalData.assetMoved = status.uploaded;
                }
            });
        }, 2000);
    },
});
