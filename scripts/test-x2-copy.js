const test = require("node:test");
const assert = require("node:assert/strict");
const { publicX2Copy } = require("../lib/x2-copy");
const x2 = require("../data/projects.json").find(p => p.id === "zhiyuan-x2-edu-humanoid");

test("show current SoC1 status without changing saved content or unrelated edits", () => {
  const old = {
    id: x2.id,
    summary: "运动和语音已有代码，SoC1 仓库仍为空；演示需看护。",
    content: "<p>自定义介绍</p><p>SoC1 打算承担智能体和交互：理解当前要做的事，再和运动、语音配合。这块对应的代码仓库<strong>目前是空的</strong>，还没有可运行的智能体实现。交互能力还没接上。</p>",
  };
  const result = publicX2Copy(old);
  assert.match(result.summary, /SoC1 已有智能体与交互数据/);
  assert.match(result.content, /自定义介绍.*已有相关数据/);
  assert.doesNotMatch(result.content, /空的/);
  assert.match(old.content, /空的/);
  assert.deepEqual(publicX2Copy(result), result);
  assert.deepEqual(publicX2Copy(x2), x2);
  assert.deepEqual(publicX2Copy({ ...old, id: "other" }), { ...old, id: "other" });
});
