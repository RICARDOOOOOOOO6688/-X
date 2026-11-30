// 插件注册中心：新增模块时，在这里导入并登记插件。
// enabled 控制模块是否出现在导航和路由中。
import homePlugin from "../modules/home";
import screeningPlugin from "../modules/screening";
import educationPlugin from "../modules/education";
import referralPlugin from "../modules/referral";

const pluginRegistry = [
  homePlugin,
  screeningPlugin,
  educationPlugin,
  referralPlugin,
];

export const enabledPlugins = pluginRegistry.filter((plugin) => plugin.enabled);

export const pluginRoutes = enabledPlugins.flatMap((plugin) => plugin.routes);