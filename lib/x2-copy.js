// Normalize only known legacy text on public reads, without rewriting admin edits.
const seed = require("../data/projects.json").find(p => p.id === "zhiyuan-x2-edu-humanoid");
const previousSummary = "教育场景下的人形机器人：网页控制台通过 HTTP 连接 SoC0 运动、SoC1 智能体与 SoC2 语音。运动和语音已有代码。动作在人监督下进行并保留急停，不做无人值守自主导航。";
const legacySummary = previousSummary.replace("已有代码。", "已有代码，SoC1 仓库仍为空；");
const agent = seed?.content.match(/<h2>SoC1：智能体与交互<\/h2><p>(.*?)<\/p>/)?.[1];
const previousAgent = "SoC1 打算承担智能体和交互：理解当前要做的事，再和运动、语音配合。这块对应的代码仓库<strong>目前是空的</strong>，还没有可运行的智能体实现。交互能力还没接上。";

function publicX2Copy(project) {
  if (!seed || project.id !== seed.id) return project;
  const result = { ...project };
  if (project.summary === previousSummary || project.summary === legacySummary) result.summary = seed.summary;
  else if (project.summary) {
    result.summary = project.summary.replace("，SoC1 仓库仍为空；", "，SoC1 已有智能体与交互数据；");
  }
  if (project.content) {
    result.content = project.content
      .replace(previousAgent, agent || previousAgent)
      .replace("语音代码已经在仓库里，SoC1 的智能体仓库仍然是空的，这两件事要分开看。", "语音代码已经在仓库里。");
  }
  return result;
}

module.exports = { publicX2Copy };
