/** Short primary categories for the archive, plus case-folded tag labels. */

export const PRIMARY_CATEGORIES = [
  { name: "视觉", keys: ["视觉", "图像", "检测", "vision", "opencv", "yolo", "抓取", "相机", "摄像头", "巡线"] },
  { name: "语音", keys: ["语音", "voice", "麦克风", "whisper", "asr", "声音"] },
  { name: "AI", keys: ["ai", "agent", "深度学习", "机器学习", "神经网络", "llm", "大模型"] },
  { name: "机器人", keys: ["机器人", "robot", "ros", "底盘", "机械臂", "运动", "agv", "amr", "nav", "人形"] },
  { name: "嵌入式", keys: ["嵌入式", "esp32", "esp", "pcb", "传感器", "iot", "单片机", "stm32", "arduino", "硬件", "树莓派"] },
];

const CANONICAL = {
  "micro-ros": "Micro-ROS",
  microros: "Micro-ROS",
  ros: "ROS",
  ros2: "ROS 2",
  "ros 2": "ROS 2",
  ai: "AI",
  agv: "AGV",
  amr: "AMR",
  esp32: "ESP32",
  nav2: "Nav2",
};

export function normTag(tag) {
  return String(tag || "").trim().replace(/\s+/g, " ").toLowerCase();
}

export function canonicalTag(tag) {
  const trimmed = String(tag || "").trim().replace(/\s+/g, " ");
  return CANONICAL[normTag(trimmed)] || trimmed;
}

function tagHits(norm, key) {
  if (norm === key) return true;
  if (/[\u4e00-\u9fff]/.test(key)) return norm.includes(key);
  const tokens = norm.split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((token) => token === key || token.startsWith(key));
}

export function tagPrimary(tag) {
  const norm = normTag(canonicalTag(tag));
  for (const rule of PRIMARY_CATEGORIES) {
    if (norm === normTag(rule.name)) return rule.name;
    if (rule.keys.some((key) => tagHits(norm, key))) return rule.name;
  }
  return null;
}

export function canonicalizeTags(tags) {
  const seen = new Set();
  const out = [];
  for (const tag of Array.isArray(tags) ? tags : []) {
    const label = canonicalTag(tag);
    const key = normTag(label);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
}

export function projectMatchesCategory(tags, category) {
  if (!category || category === "全部") return true;
  const list = canonicalizeTags(tags);
  if (list.some((tag) => normTag(tag) === normTag(category))) return true;
  if (PRIMARY_CATEGORIES.some((rule) => rule.name === category)) {
    return list.some((tag) => tagPrimary(tag) === category);
  }
  return false;
}

export function partitionFilters(projects, tagsOf) {
  const primaryCounts = new Map(PRIMARY_CATEGORIES.map((rule) => [rule.name, 0]));
  const secondary = new Map();
  for (const project of projects) {
    const tags = canonicalizeTags(tagsOf(project));
    const hit = new Set();
    for (const tag of tags) {
      const primary = tagPrimary(tag);
      if (primary) hit.add(primary);
      if (primary !== tag) {
        secondary.set(tag, (secondary.get(tag) || 0) + 1);
      }
    }
    hit.forEach((name) => primaryCounts.set(name, primaryCounts.get(name) + 1));
  }
  return {
    primary: PRIMARY_CATEGORIES
      .map((rule) => ({ name: rule.name, count: primaryCounts.get(rule.name) || 0 }))
      .filter((item) => item.count > 0),
    secondary: Array.from(secondary, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh")),
  };
}
