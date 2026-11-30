// 场景配置：滚动区间、视差强度、素材路径
// 素材就绪后，把 art 里的 null 换成图片路径并在组件中引用即可，无需改动画逻辑。

// 区间以“场景单位”计：0=首屏，1=数字章，2=三张卡片，3=模块，4=结尾
export const ranges = {
  star: { in: [0, 0], out: [0.55, 1.2] },
  cloud: { in: [0.5, 1.2], out: [2.05, 2.65] },
  dawn: { in: [1.35, 2.15], out: [9, 9] },
  mountain: { in: [2.05, 2.85], out: [9, 9] },
};

// 视差上限（px，按 1280 宽设计，层越近越大）
export const parallax = {
  nebula: 13,
  starFar: 26,
  starMid: 48,
  starNear: 86,
  cloud: 76,
  dawn: 32,
  ridgeFar: 26,
  ridgeMid: 45,
  ridgeNear: 70,
  mist: 48,
};

import nebulaDesktop from "../assets/images/scenes/star-nebula.webp";
import nebulaMobile from "../assets/images/scenes/star-nebula@sm.webp";
import nebulaAltDesktop from "../assets/images/scenes/atmosphere.webp";
import nebulaAltMobile from "../assets/images/scenes/atmosphere@sm.webp";
import cloudLeftDesktop from "../assets/images/scenes/cloud-left.webp";
import cloudLeftMobile from "../assets/images/scenes/cloud-left@sm.webp";
import cloudRightDesktop from "../assets/images/scenes/cloud-right.webp";
import cloudRightMobile from "../assets/images/scenes/cloud-right@sm.webp";
import mistDesktop from "../assets/images/scenes/mist.webp";
import mistMobile from "../assets/images/scenes/mist@sm.webp";
import ridgeFarDesktop from "../assets/images/scenes/mountain-far.webp";
import ridgeFarMobile from "../assets/images/scenes/mountain-far@sm.webp";
import ridgeMidDesktop from "../assets/images/scenes/mountain-mid.webp";
import ridgeMidMobile from "../assets/images/scenes/mountain-mid@sm.webp";
import ridgeNearDesktop from "../assets/images/scenes/mountain-near.webp";
import ridgeNearMobile from "../assets/images/scenes/mountain-near@sm.webp";
import grainDesktop from "../assets/images/scenes/paper-grain.webp";
import grainMobile from "../assets/images/scenes/paper-grain@sm.webp";

const smallScreen = typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches;
const pick = (desktop, mobile) => (smallScreen ? mobile : desktop);

// 素材槽位：留空则使用组件内的代码版绘制
// 图就绪后放到 src/assets/images/scenes/，命名如下：
//   star-nebula.webp  cloud-left.webp  cloud-right.webp  atmosphere.webp
//   mountain-far.webp  mountain-mid.webp  mountain-near.webp  mist.webp  paper-grain.png
// 接入方式（以星云为例）：
//   import nebula from "../assets/images/scenes/star-nebula.webp";
//   export const art = { nebula, ... };
export const art = {
  nebula: pick(nebulaDesktop, nebulaMobile),
  cloudLeft: pick(cloudLeftDesktop, cloudLeftMobile),
  cloudRight: pick(cloudRightDesktop, cloudRightMobile),
  atmosphere: pick(nebulaAltDesktop, nebulaAltMobile),
  ridgeFar: pick(ridgeFarDesktop, ridgeFarMobile),
  ridgeMid: pick(ridgeMidDesktop, ridgeMidMobile),
  ridgeNear: pick(ridgeNearDesktop, ridgeNearMobile),
  mist: pick(mistDesktop, mistMobile),
  grain: pick(grainDesktop, grainMobile),
};
