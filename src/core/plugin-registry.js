// 插件注册中心：新增模块时，在这里导入并登记插件。
// enabled 控制模块是否启用；nav:false 的模块不出现在公共导航与首页。
import homePlugin from "../modules/home";
import screeningPlugin from "../modules/screening";
import educationPlugin from "../modules/education";
import referralPlugin from "../modules/referral";
import adminPlugin from "../modules/admin";

const pluginRegistry = [
  homePlugin,
  screeningPlugin,
  educationPlugin,
  referralPlugin,
  adminPlugin,
];

export const enabledPlugins = pluginRegistry.filter((plugin) => plugin.enabled);

export const publicPlugins = enabledPlugins.filter((plugin) => plugin.nav !== false);

export const pluginRoutes = enabledPlugins.flatMap((plugin) => plugin.routes);
