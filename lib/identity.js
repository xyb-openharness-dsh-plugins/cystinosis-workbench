/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（胱氨酸贮积症 · 小胱宝 CystiPal · R3 #21）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（cystinosis-main）。
 * `API_PREFIX` 必须为包名 slug（cystinosis-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'cystinosis-main'
export const PACKAGE_NAME = '@xyb-community/cystinosis-workbench'
export const API_PREFIX = 'cystinosis'
export const HOME_DIR = 'cystinosis'
export const DB_FILE = 'cystinosis_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7871
