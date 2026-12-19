/** Display-time editorial tidy. Replacements stay inside text already stored for that project. */

function normSpace(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const MICRO_CONTENT = "<p>这个项目围绕 micro-ROS 做了一套紧凑的机器人控制系统，让嵌入式控制器能和上层 ROS 2 干净地通信。</p><p>通信层会发布轮式里程计、IMU 读数和电池遥测，并订阅导航管线发来的速度指令。控制回路跑在微控制器上，时序是确定的，无线流量变大时运动仍然平稳。</p><h3>主要工作</h3><p>关键步骤包括：为差速运动调节 PID，定义用于诊断的自定义 ROS 消息，以及在指令丢失和电机故障时用看门狗做安全停止。</p><p>结果是一套便于从仿真迁到硬件的控制系统，嵌入式层仍然可观察、可维护。</p>";

const VISION_CONTENT = "<p>这套系统把 RGB 相机输入、OpenCV 预处理和轻量神经网络检测结合起来，用来识别桌面上可抓取的物体。</p><p>流程会分割工作区、检测物体轮廓、估计朝向，再通过标定过的相机到机械臂变换，把图像坐标换成机械臂位置。</p><h3>技术重点</h3><p>主要改进来自图像归一化、轮廓过滤，以及一套抓取排序：拒绝杂乱边缘附近不稳定的抓取。机械臂控制器再按接近、夹持、撤离执行得分最高的候选。</p><p>测试里，混合光照下的小型日用物体，首次抓取成功率明显提高。</p>";

const VOICE_CONTENT = "<p>这个项目是在已有的导航和任务模块上加一层语音命令，让移动机器人更好用。</p><p>语音识别接到意图解析，把「去充电站」或「把工具箱带来」这类说法变成结构化命令。分发服务会校验这些意图，再触发对应的 ROS 动作：移动、查找物品或报告状态。</p><h3>关键点</h3><p>主要工作是处理嘈杂语音、确认含糊的请求，以及在机器人不能安全执行时做回退。也加了语音反馈，让操作的人知道系统在做什么。</p><p>最后的助手很简单，但说明自然语言交互可以减少日常服务任务里的操作摩擦。</p>";

const RULES = {
  h1: {
    from: "这是基于宇树科技H1的机器人SDK开发的我们的Gazebo仿真",
    summary: "基于宇树科技 H1 机器人 SDK 开发的 Gazebo 仿真。",
  },
  amr: {
    from: "AMR仓存储系统，使用真值跟随回退导航",
    summary: "AMR 仓储系统，使用真值跟随回退导航。",
  },
  "myselfarm-esp32-ros2": {
    from: "基于 树莓派 5B + ESP32-S3 + ROS2 Jazzy 的桌面机械臂视觉抓取系统。 摄像头实时识别目标物体颜色，通过 micro-ROS WiFi 驱动 PCA9685 舵机控制器完成抓取动作。 内置 **Web 仪表盘**，浏览器即可实时查看画面并控制机械臂。",
    summary: "基于树莓派 5B、ESP32-S3 与 ROS 2 Jazzy 的桌面机械臂视觉抓取系统。摄像头实时识别目标物体颜色，通过 micro-ROS WiFi 驱动 PCA9685 舵机控制器完成抓取。内置 Web 仪表盘，浏览器即可实时查看画面并控制机械臂。",
  },
  esp32: {
    from: "这个是我ESP32工程的源码",
    summary: "ESP32 工程的源码。",
  },
  agv: {
    from: "这个是我在Gazebo里面写的一个有关于我们的AGV小车，本代码库，提供一个最小的情况，就是两个车出现路径规划的时候，谁让谁的问题",
    summary: "在 Gazebo 里写的 AGV 小车。这个代码库给出一个最小例子：两车路径规划时，谁让谁。",
  },
  "wheeltec-s300-pro": {
    from: "这个是我学习我们WheelTec机器人的记录",
    summary: "学习 WheelTec 机器人的记录。",
  },
  "project-1780553416255": {
    from: "这个是我开发乐白机械臂和使用乐白机械臂的有关资料",
    summary: "开发和使用乐白机械臂的相关资料。",
  },
  "micro-ros-robot-control-system": {
    titleFrom: "Micro-ROS Robot Control System",
    title: "Micro-ROS 机器人控制系统",
    summary: "基于 micro-ROS 的轻量控制栈，用来传递运动指令、遥测，并做嵌入式端协同。",
    contentFrom: "This project focused on building a compact robot control system",
    content: MICRO_CONTENT,
  },
  "ai-vision-grasping-system": {
    titleFrom: "AI Vision Grasping System",
    title: "AI 视觉抓取系统",
    summary: "结合 OpenCV 与深度学习的抓取流程：识别物体、估计抓取点，并引导机械臂完成可重复的拾取。",
    contentFrom: "This system combined RGB camera input",
    content: VISION_CONTENT,
  },
  "voice-controlled-robot-assistant": {
    titleFrom: "Voice-Controlled Robot Assistant",
    title: "语音控制机器人助手",
    summary: "为服务机器人做的语音命令接口，把说出的意图对应到导航、物体查找和简单任务执行。",
    contentFrom: "This project explored how to make a mobile robot easier to use",
    content: VOICE_CONTENT,
  },
};

function tidyX2(project) {
  if (project.id !== "zhiyuan-x2-edu-humanoid") return project;
  const summary = normSpace(project.summary)
    .replace(/，SoC1 仓库仍为空；/g, "。")
    .replace(/。{2,}/g, "。");
  const content = String(project.content || "").replace(
    "语音代码已经在仓库里，SoC1 的智能体仓库仍然是空的，这两件事要分开看。",
    "语音代码已经在仓库里。"
  );
  return { ...project, summary, content };
}

export function presentProject(project) {
  if (!project || typeof project !== "object") return project;
  const next = { ...project, summary: normSpace(project.summary) };
  const rule = RULES[next.id];
  if (rule) {
    if (rule.from && normSpace(project.summary) === rule.from && rule.summary) {
      next.summary = rule.summary;
    }
    if (rule.titleFrom && project.title === rule.titleFrom) {
      next.title = rule.title;
      if (rule.summary) next.summary = rule.summary;
    }
    if (rule.contentFrom && String(project.content || "").includes(rule.contentFrom) && rule.content) {
      next.content = rule.content;
    }
  }
  return tidyX2(next);
}

export function summaryHtml(text) {
  const escaped = escapeHtml(normSpace(text));
  return escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,，。])/g, "$1<em>$2</em>");
}

export function usesX2Diagram(project) {
  return project.id === "zhiyuan-x2-edu-humanoid" || /(?:^|\/)x2-cover\.svg(?:$|\?)/.test(project.coverImage || "");
}

// Only shorten the original seed copy. Keep author edits and the detail page intact.
export function cardSummaryHtml(project) {
  if (project.id === "zhiyuan-x2-edu-humanoid" &&
      project.summary === "教育场景下的人形机器人：网页控制台通过 HTTP 连接 SoC0 运动、SoC1 智能体与 SoC2 语音。运动和语音已有代码。动作在人监督下进行并保留急停，不做无人值守自主导航。") {
    return '<span class="phrase">通过网页调试动作和语音。</span><span class="phrase">演示需专人看护，</span><span class="phrase">可随时急停。</span><span class="phrase">不支持无人值守导航。</span>';
  }
  return summaryHtml(project.summary);
}
