<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./home.js";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import HomeBackdrop from "../components/HomeBackdrop.vue";

import x2Diagram from "../components/x2-diagram.html?raw";
import "../styles/x2.css";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <SiteHeader :overlay="false" />

  <HomeBackdrop />
  <div class="page-scroll">
  <main id="top">
    <section class="section hero">
      <section>
        <div class="eyebrow">Personal Blog</div>
        <h1 aria-label="Heisd.Stark">Heisd.<br>Stark</h1>
        <p class="lead">一名来自中国的机器人方向学生。我用这个博客记录自己在机器人控制、<span class="phrase">AI 辅助编程、</span>软件实验和技术成长过程中的思考与实践。</p>
        <p class="lead">当前主要在做<span class="phrase">智元 X2 教育人形机器人。</span><span class="phrase">这里既是作品展示页，</span><span class="phrase">也是持续学习的数字空间。</span></p>
        <div class="hero-actions">
          <a class="button button-primary" href="/projects">浏览项目</a>
        </div>
      </section>
      <aside class="hero-panel">
        <div class="ironman">
          <div class="im-dial" aria-hidden="true"></div>
          <div class="im-tilt" id="im-tilt">
            <div class="im-stage" id="im-stage" role="button" tabindex="0" aria-label="钢铁侠飞行模式" aria-pressed="false">
              <svg class="im-figure" id="im-figure" viewBox="0 0 200 480" role="img" aria-label="钢铁侠 Mark 85 全身飞行模型">
                <defs>
                  <linearGradient id="imG" x1="0.15" y1="0" x2="0.45" y2="1"><stop offset="0%" stop-color="#ffeebf"/><stop offset="32%" stop-color="#f6c54b"/><stop offset="66%" stop-color="#d49a25"/><stop offset="100%" stop-color="#9a6912"/></linearGradient>
                  <linearGradient id="imR" x1="0.15" y1="0" x2="0.4" y2="1"><stop offset="0%" stop-color="#e8463a"/><stop offset="45%" stop-color="#c11d14"/><stop offset="100%" stop-color="#7a0e07"/></linearGradient>
                  <linearGradient id="imRd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b81a11"/><stop offset="100%" stop-color="#6c0c06"/></linearGradient>
                  <linearGradient id="imJet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/><stop offset="35%" stop-color="#cfeaff" stop-opacity="0.92"/><stop offset="100%" stop-color="#6cc0ff" stop-opacity="0"/></linearGradient>
                </defs>
                <!-- 速度线（仅飞行时显示） -->
                <g class="im-speed" stroke="#9fd8ff" stroke-width="3" stroke-linecap="round">
                  <line x1="150" y1="60" x2="120" y2="150"/>
                  <line x1="186" y1="120" x2="150" y2="220"/>
                  <line x1="118" y1="40" x2="98" y2="110"/>
                  <line x1="202" y1="190" x2="168" y2="280"/>
                  <line x1="90" y1="48" x2="78" y2="108"/>
                </g>
                <!-- 站立地面阴影（飞行时隐去） -->
                <g class="im-shadow"><ellipse cx="100" cy="470" rx="56" ry="9" fill="#000" opacity="0.12"/></g>
                <!-- 脚底推进器喷焰（仅飞行时显示；置于身体之下） -->
                <g class="im-jet"><path fill="url(#imJet)" d="M72,420 Q84,453 84,487 Q84,453 96,420 Z"/></g>
                <g class="im-jet"><path fill="url(#imJet)" d="M104,420 Q116,453 116,487 Q116,453 128,420 Z"/></g>
                <!-- 颈部 -->
                <path fill="url(#imRd)" d="M86,74 L114,74 L117,112 L83,112 Z"/>
                <!-- 大腿（红） -->
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M82,256 C74,274 72,298 76,320 L96,322 L98,300 L99,258 Z"/>
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M118,256 C126,274 128,298 124,320 L104,322 L102,300 L101,258 Z"/>
                <!-- 膝甲（金） -->
                <path fill="url(#imG)" stroke="#7a5210" stroke-width="0.9" d="M76,316 L98,318 L98,338 L78,338 C74,330 74,323 76,316 Z"/>
                <path fill="url(#imG)" stroke="#7a5210" stroke-width="0.9" d="M124,316 L102,318 L102,338 L122,338 C126,330 126,323 124,316 Z"/>
                <!-- 小腿（红） -->
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M78,336 L98,336 L98,398 L84,402 C78,396 76,384 76,368 C76,352 76,342 78,336 Z"/>
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M122,336 L102,336 L102,398 L116,402 C122,396 124,384 124,368 C124,352 124,342 122,336 Z"/>
                <!-- 靴（金） -->
                <path fill="url(#imG)" stroke="#7a5210" stroke-width="1" d="M74,398 L98,398 L100,414 C100,421 92,425 82,425 L70,425 C66,421 66,410 70,404 Z"/>
                <path fill="url(#imG)" stroke="#7a5210" stroke-width="1" d="M126,398 L102,398 L100,414 C100,421 108,425 118,425 L130,425 C134,421 134,410 130,404 Z"/>
                <!-- 骨盆（红） -->
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M80,232 L120,232 L126,250 C124,260 114,266 100,266 C86,266 76,260 74,250 Z"/>
                <!-- 腹甲（金，分段） -->
                <path fill="url(#imG)" stroke="#7a5210" stroke-width="1" d="M78,188 L122,188 C126,198 126,212 122,224 L118,234 L82,234 L78,224 C74,212 74,198 78,188 Z"/>
                <path fill="none" stroke="#7a5210" stroke-width="0.9" opacity="0.55" d="M82,202 L118,202 M84,216 L116,216 M100,188 L100,234"/>
                <!-- 胸甲（红） -->
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.2" d="M60,108 C78,100 122,100 140,108 C146,124 146,142 140,158 L132,178 C126,188 116,194 100,194 C84,194 74,188 68,178 L60,158 C54,142 54,124 60,108 Z"/>
                <path fill="none" stroke="#5a0a05" stroke-width="0.9" opacity="0.45" d="M100,110 L100,150 M70,150 Q86,166 100,168 Q114,166 130,150"/>
                <!-- 肩甲 -->
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.2" d="M58,108 C44,100 28,104 22,118 C18,128 20,140 28,148 C36,154 50,154 60,148 Z"/>
                <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.2" d="M142,108 C156,100 172,104 178,118 C182,128 180,140 172,148 C164,154 150,154 140,148 Z"/>
                <!-- 左臂（飞行时绕肩抬起）：上臂红 / 护手金 / 拳红 + 手心推进器 -->
                <g class="im-arm-l">
                  <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M48,144 C38,152 32,168 32,188 C32,202 36,212 42,218 L54,214 L56,190 L58,150 Z"/>
                  <path fill="url(#imG)" stroke="#7a5210" stroke-width="1" d="M36,216 C34,230 36,246 42,256 L54,256 L56,234 L52,214 Z"/>
                  <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1" d="M38,254 C33,258 33,268 40,272 C49,276 57,271 56,262 L54,253 Z"/>
                  <g class="im-jet"><path fill="url(#imJet)" d="M38,266 Q47,290 47,309 Q47,290 56,266 Z"/></g>
                  <g class="im-glow"><ellipse cx="47" cy="266" rx="7" ry="3.4" fill="#eaffff"/></g>
                </g>
                <!-- 右臂（飞行时绕肩抬起） -->
                <g class="im-arm-r">
                  <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1.1" d="M152,144 C162,152 168,168 168,188 C168,202 164,212 158,218 L146,214 L144,190 L142,150 Z"/>
                  <path fill="url(#imG)" stroke="#7a5210" stroke-width="1" d="M164,216 C166,230 164,246 158,256 L146,256 L144,234 L148,214 Z"/>
                  <path fill="url(#imR)" stroke="#5a0a05" stroke-width="1" d="M162,254 C167,258 167,268 160,272 C151,276 143,271 144,262 L146,253 Z"/>
                  <g class="im-jet"><path fill="url(#imJet)" d="M144,266 Q153,290 153,309 Q153,290 162,266 Z"/></g>
                  <g class="im-glow"><ellipse cx="153" cy="266" rx="7" ry="3.4" fill="#eaffff"/></g>
                </g>
                <!-- 头盔 -->
                <svg x="67" y="10" width="66" height="78" viewBox="0 0 220 260">
                  <defs>
                    <linearGradient id="imHG" x1="0.1" y1="0" x2="0.42" y2="1"><stop offset="0%" stop-color="#ffeebf"/><stop offset="30%" stop-color="#f6c54b"/><stop offset="66%" stop-color="#d49a25"/><stop offset="100%" stop-color="#9a6912"/></linearGradient>
                    <linearGradient id="imHR" x1="0.1" y1="0" x2="0.32" y2="1"><stop offset="0%" stop-color="#e8463a"/><stop offset="45%" stop-color="#c11d14"/><stop offset="100%" stop-color="#7a0e07"/></linearGradient>
                    <linearGradient id="imHRd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b81a11"/><stop offset="100%" stop-color="#6c0c06"/></linearGradient>
                    <radialGradient id="imEyeG" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#e6f6ff"/><stop offset="100%" stop-color="#86cdf7"/></radialGradient>
                    <filter id="imEyeF" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                  </defs>
                  <path fill="url(#imHR)" stroke="#5a0a05" stroke-width="1.4" d="M110,18 C134,16 156,22 170,42 C180,58 183,78 182,98 C181,120 176,140 166,160 C156,178 146,194 130,206 C123,212 117,216 110,217 C103,216 97,212 90,206 C74,194 64,178 54,160 C44,140 39,120 38,98 C37,78 40,58 50,42 C64,22 86,16 110,18 Z"/>
                  <path fill="url(#imHG)" stroke="#7a5210" stroke-width="1.1" d="M110,40 C131,39 149,46 158,66 C166,84 167,106 162,128 C157,148 149,166 138,184 C129,198 120,210 110,214 C100,210 91,198 82,184 C71,166 63,148 58,128 C53,106 54,84 62,66 C71,46 89,39 110,40 Z"/>
                  <path fill="#000000" opacity="0.07" d="M110,40 C131,39 149,46 158,66 C166,84 167,106 162,128 C157,148 149,166 138,184 C129,198 120,210 110,214 L110,40 Z"/>
                  <polygon fill="url(#imHRd)" points="104,42 116,42 114,88 106,88"/>
                  <polygon fill="url(#imHRd)" points="106,88 114,88 110,99"/>
                  <polygon fill="#9a150c" points="68,98 103,107 103,112 70,106"/>
                  <polygon fill="#9a150c" points="152,98 117,107 117,112 150,106"/>
                  <polygon class="im-eye" fill="url(#imEyeG)" filter="url(#imEyeF)" points="71,111 102,117 102,126 74,123"/>
                  <polygon class="im-eye" fill="url(#imEyeG)" filter="url(#imEyeF)" points="149,111 118,117 118,126 146,123"/>
                  <polygon fill="#ffeebf" opacity="0.5" points="107,119 113,119 112,170 108,170"/>
                  <path fill="none" stroke="#7a5210" stroke-width="1.1" opacity="0.55" d="M74,138 C84,162 95,182 108,202"/>
                  <path fill="none" stroke="#7a5210" stroke-width="1.1" opacity="0.55" d="M146,138 C136,162 125,182 112,202"/>
                  <path fill="none" stroke="#7a5210" stroke-width="1.4" opacity="0.7" d="M92,186 Q110,194 128,186"/>
                  <path fill="#fff6db" opacity="0.22" d="M110,40 C92,42 80,54 74,80 C81,58 94,48 110,45 Z"/>
                </svg>
                <!-- 胸口电弧反应堆 -->
                <svg x="84" y="120" width="32" height="32" viewBox="0 0 60 60">
                  <defs><radialGradient id="imReac" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#eaffff"/><stop offset="50%" stop-color="#9fe7ff"/><stop offset="100%" stop-color="#2f7fae"/></radialGradient></defs>
                  <circle cx="30" cy="30" r="26" fill="#15161a" stroke="#0e0f12" stroke-width="2"/>
                  <g class="im-ring"><circle cx="30" cy="30" r="20" fill="none" stroke="#7fd6ff" stroke-width="3" stroke-dasharray="3 5" opacity="0.9"/></g>
                  <circle cx="30" cy="30" r="13" fill="none" stroke="#bfefff" stroke-width="1.4" opacity="0.6"/>
                  <g class="im-core"><circle cx="30" cy="30" r="8.5" fill="url(#imReac)"/><polygon points="30,25 34,33 26,33" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round" opacity="0.9"/></g>
                </svg>
                <!-- 脚底推进器发光点（仅飞行时显示） -->
                <g class="im-glow"><ellipse cx="84" cy="422" rx="12" ry="5.5" fill="#eaffff"/></g>
                <g class="im-glow"><ellipse cx="116" cy="422" rx="12" ry="5.5" fill="#eaffff"/></g>
              </svg>
            </div>
          </div>
          <div class="im-quote" id="im-quote" aria-live="polite"></div>
          <div class="stark-label">MARK 85</div>
          <p class="stark-tagline"><span>待命 · 点击装甲起飞</span><span>飞行中 · 点击装甲降落</span></p>
        </div>
        <h2 class="hero-panel-title">欢迎来到我的博客</h2>
        <ul>
          <li>记录机器人控制、计算机视觉和 AI 辅助开发里的实践</li>
          <li>公开项目可以直接阅读，当前重点是智元 X2 教育人形机器人</li>
          <li>欢迎留言交流；登录后可以使用论坛和我的空间</li>
        </ul>
      </aside>
    </section>

    <section id="about" class="section">
      <div class="section-head">
        <div class="section-kicker">About Me</div>
        <h2>AI、代码与学习一起向前。</h2>
        <p class="section-desc">我喜欢把 AI 当成副手，也喜欢把想法快速做成能运行的东西。我的兴趣交叉在机器人、嵌入式、计算机视觉，以及把复杂事情一步一步做通的过程里。</p>
      </div>
      <div class="two-col">
        <div class="panel">
          <p>作为一名在中国学习机器人方向的学生，我更偏好实用工具、结构化思考和直接迭代。相比只谈概念，我更在意一个系统能不能真正跑起来、有没有可维护性、有没有足够清晰的工程边界。</p>
          <p>这个博客的定位不是单纯展示结果，而是记录“我如何把一个想法做成一个可运行项目”。因此你会在这里看到项目笔记、技术拆解、以及一些与学习方法相关的反思。</p>
        </div>
        <div class="panel">
          <h3>我关注的方向</h3>
          <ul>
            <li>机器人控制与 ROS / Micro-ROS</li>
            <li>计算机视觉与智能交互</li>
            <li>嵌入式系统与软硬件协同</li>
            <li>AI 辅助开发与个人效率系统</li>
          </ul>
        </div>
      </div>
    </section>

    <section id="study" class="section">
      <div class="section-head">
        <div class="section-kicker">Study</div>
        <h2>我目前主要在学什么。</h2>
        <p class="section-desc">当前的学习和实践重点集中在机器人控制、视觉智能以及让机器拥有更自然的人机交互方式。</p>
      </div>
      <div class="study-grid">
        <article class="topic-card">
          <h3>Micro-ROS 机器人控制</h3>
          <p>把上位机 ROS 2 规划和底层执行接起来。我用 ESP32 / ESP32-S3、PCA9685 和 micro-ROS 做控制器，经 WiFi 与 ROS 2 通信：MoveIt2 的轨迹由 trajectory_bridge 转成舵机角度，再经 micro-ROS Agent 发到硬件，关节状态再回传上层。这一层也要处理 WiFi 是否稳定、Agent 会话恢复、topic 桥接和真机调试。</p>
        </article>
        <article class="topic-card">
          <h3>视觉机器人系统</h3>
          <p>先看到物体，再让机器人过去完成动作。摄像头图像、YOLO 检测、深度和目标的 3D 坐标会交给 MoveIt2 和底盘视觉伺服，机械臂与移动底盘共用这套感知，用来接近、抓取、搬运或导航。</p>
        </article>
        <article class="topic-card">
          <h3>语音交互能力</h3>
          <p>让机器人听一句自然语言，再去做任务。当前先接好麦克风，把 48kHz 立体声转成 16kHz 单声道，用 Whisper 识别后发到 ROS 2。后面再把意图解析接到视觉抓取、底盘靠近和机械臂执行，从“听懂一句话”走到“完成一个动作任务”。</p>
        </article>
      </div>
    </section>

    <section id="projects-show" class="section">
      <div class="section-head">
        <div class="section-kicker">Projects</div>
        <h2>我正在构建什么。</h2>
        <p class="section-desc">放在最前面的是智元 X2 教育人形机器人。后面三项是更早的控制、视觉和语音练习，仍然可以打开。</p>
      </div>
      <div class="project-grid">
        <a class="project-card project-card-lead" href="/project/zhiyuan-x2-edu-humanoid" data-project-title="智元 X2 教育人形机器人">
          <div class="x2-copy">
            <span class="project-tag">当前重点</span>
            <h3><span class="phrase">智元 X2</span> <span class="phrase">教育人形机器人</span></h3>
            <p>控制台通过 HTTP 连接三块板。运动和语音模块已有代码，<span class="phrase">SoC1 已有智能体与交互数据。</span></p>
            <p class="x2-note">演示需专人看护，可随时急停。</p>
            <span class="project-more">查看项目 →</span>
          </div>
          <div class="x2-visual" v-html="x2Diagram"></div>
        </a>
        <a class="project-card" href="/project/micro-ros-robot-control-system" data-project-title="Micro-ROS 机器人控制系统">
          <span class="project-tag">机器人控制</span>
          <h3>Micro-ROS 机器人控制系统</h3>
          <p>基于 micro-ROS 的轻量控制栈，用来传递运动指令、遥测，并做嵌入式端协同。</p>
          <span class="project-more">查看项目 →</span>
        </a>
        <a class="project-card" href="/project/ai-vision-grasping-system" data-project-title="AI 视觉抓取系统">
          <span class="project-tag">视觉抓取</span>
          <h3>AI 视觉抓取系统</h3>
          <p>结合 OpenCV 与深度学习的抓取流程：识别物体、估计抓取点，并引导机械臂完成可重复的拾取。</p>
          <span class="project-more">查看项目 →</span>
        </a>
        <a class="project-card" href="/project/voice-controlled-robot-assistant" data-project-title="语音控制机器人助手">
          <span class="project-tag">语音交互</span>
          <h3>语音控制机器人助手</h3>
          <p>为服务机器人做的语音命令接口，把说出的意图对应到导航、物体查找和简单任务执行。</p>
          <span class="project-more">查看项目 →</span>
        </a>
      </div>
    </section>

    <section id="topics" class="section">
      <div class="section-head">
        <div class="section-kicker">Blog Topics</div>
        <h2>这个博客围绕的三个主题。</h2>
        <p class="section-desc">我希望这个站点不仅展示项目成果，也持续沉淀硬件、软件和个人成长这三条主线。</p>
      </div>
      <div class="topics-grid">
        <article class="topic-card">
          <h3>硬件开发</h3>
          <p>记录嵌入式实验、机器人控制链路与软硬件接口设计，重点关注 ESP32 / ESP32-S3、micro-ROS、PCA9685、摄像头与执行器之间的协同，以及 WiFi 通信、供电分轨、舵机控制、状态回传和真实硬件调试中的关键细节。我希望把“硬件能运行”进一步做成“系统能稳定运行”。</p>
        </article>
        <article class="topic-card">
          <h3>软件开发</h3>
          <p>记录 AI 辅助编程、工具选择与自动化实践，重点关注如何用大模型、RPA、视觉理解和脚本工具提升开发效率，并把这些能力真正落到项目架构中。这里不仅写代码本身，也记录系统拆分、接口设计、调试策略和在真实项目中形成的工程经验。</p>
        </article>
        <article class="topic-card">
          <h3>个人成长</h3>
          <p>记录学习节奏、执行方法与长期成长中的思考，关注如何把兴趣转化为持续行动，把复杂任务拆成可推进的步骤，并在技术积累、英语学习和项目实践中不断复盘。对我来说，个人成长不是脱离技术的附属话题，而是支撑长期进步的底层能力。</p>
        </article>
      </div>
    </section>

    <section id="contact" class="section">
      <div class="contact-grid">
        <div class="section-head">
          <div class="section-kicker">Contact</div>
          <h2><span class="contact-phrase">欢迎就</span><span class="contact-phrase">机器人</span><span class="contact-phrase">与</span><span class="contact-phrase">人工智能</span><span class="contact-phrase">方向</span><span class="contact-phrase">进行交流。</span></h2>
          <p class="section-desc">如希望讨论教育人形机器人、AI 辅助开发，或一项具体的项目合作，可通过邮件联系，也可以在线留言。</p>
        </div>
        <div class="contact-actions">
          <article class="contact-card">
            <h3>邮箱</h3>
            <p><a href="mailto:2284610019@qq.com">2284610019@qq.com</a></p>
          </article>
          <a class="button button-primary" href="/contact">联系</a>
        </div>
      </div>
    </section>
  </main>

  <SiteFooter />
  </div>
</template>

<style>
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.9);
      --card: #fffdf8;
      --ink: #1f1f1f;
      --muted: #6b625b;
      --accent: #cc6a2d;
      --accent-dark: #8e4317;
      --line: #e5dbcf;
      --shadow: 0 22px 50px rgba(68, 48, 30, 0.08);
    }

    * { box-sizing: border-box; }

    html, body {
      height: 100%;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      margin: 0;
      height: 100dvh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      font-family: var(--font-body);
      color: var(--ink);
      background:
        radial-gradient(circle at top left, rgba(204,106,45,0.14), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
    }

    .topbar {
      position: relative;
      flex: none;
      z-index: 20;
      background: #f7f3ec;
      border-bottom: 1px solid rgba(229, 219, 207, 0.95);
    }

    .page-scroll {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      scroll-behavior: smooth;
    }

    .topbar-inner {
      max-width: 1160px;
      margin: 0 auto;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
    }

    .brand {
      font-weight: 700;
      color: var(--accent-dark);
      text-decoration: none;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-size: 0.95rem;
    }

    .nav {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .nav a {
      color: var(--muted);
      text-decoration: none;
      font-size: 0.96rem;
      font-weight: 700;
    }

    .nav a:hover {
      color: var(--accent-dark);
    }

    .section {
      max-width: 1160px;
      margin: 0 auto;
      padding: 80px 24px;
    }

    .hero {
      min-height: calc(100dvh - var(--site-bar-h, 64px));
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 32px;
      align-items: center;
    }

    .eyebrow {
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--accent-dark);
      font-size: 12px;
      margin-bottom: 18px;
      font-weight: 700;
    }

    .hero h1 {
      font-family: var(--font-heading);
      margin: 0 0 18px;
      font-size: clamp(3rem, 7vw, 6rem);
      line-height: 0.92;
    }

    .lead + .lead { margin-top: 0.8em; }

    .lead {
      text-wrap: balance;
      margin: 0;
      color: var(--muted);
      max-width: 34em;
      line-height: 1.9;
      font-size: 1.05rem;
    }

    .hero-actions {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: 30px;
    }

    .button {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 22px;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 700;
      transition: transform 200ms ease, box-shadow 200ms ease, filter 200ms ease;
      will-change: transform;
    }

    .button::after {
      content: "";
      position: absolute;
      top: 0;
      left: -130%;
      width: 60%;
      height: 100%;
      background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.55), transparent);
      transform: skewX(-20deg);
      transition: left 600ms ease;
      pointer-events: none;
    }

    .button:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 16px 32px rgba(31, 31, 31, 0.16);
      filter: brightness(1.04);
    }

    .button:hover::after {
      left: 140%;
    }

    .button:active {
      transform: translateY(0) scale(0.97);
      box-shadow: 0 6px 14px rgba(31, 31, 31, 0.12);
    }

    .button:focus-visible {
      outline: 3px solid rgba(204, 106, 45, 0.45);
      outline-offset: 3px;
    }

    .button-primary {
      background: linear-gradient(120deg, #cc6a2d, #e0883f, #8e4317, #cc6a2d);
      background-size: 300% 100%;
      color: #fff;
      animation: btn-flow 6s ease infinite;
    }

    .button-primary:hover {
      box-shadow: 0 18px 40px rgba(204, 106, 45, 0.45);
      animation-duration: 2.2s;
    }

    .button-secondary {
      background: rgba(255, 255, 255, 0.76);
      border: 1px solid var(--line);
      color: var(--ink);
    }

    @keyframes btn-flow {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .ripple {
      position: absolute;
      border-radius: 50%;
      transform: scale(0);
      background: rgba(255, 255, 255, 0.55);
      animation: ripple-anim 600ms linear;
      pointer-events: none;
    }

    @keyframes ripple-anim {
      to { transform: scale(4); opacity: 0; }
    }

    .hero-panel,
    .panel,
    .topic-card,
    .project-card,
    .contact-card {
      background: var(--paper);
      border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 26px;
      box-shadow: var(--shadow);
    }

    .hero-panel {
      padding: 28px;
      display: grid;
      gap: 18px;
    }

    .hero-panel-title {
      margin: 0;
      font-size: 1.25rem;
    }

    .hero-panel ul {
      margin: 0;
      padding-left: 18px;
      color: var(--muted);
      line-height: 1.8;
    }

    /* 钢铁侠胸口电弧反应堆 / 通用反应堆徽标样式。 */
    .arc-reactor {
      width: 132px;
      height: 132px;
    }
    .arc-reactor .ring-rotate {
      transform-origin: 60px 60px;
      animation: arc-spin 9s linear infinite;
    }
    .arc-reactor .arc-core {
      transform-origin: 60px 60px;
      animation: arc-pulse 2.8s ease-in-out infinite;
    }
    @keyframes arc-spin { to { transform: rotate(360deg); } }
    @keyframes arc-pulse {
      0%, 100% { opacity: 0.85; filter: drop-shadow(0 0 4px rgba(204, 106, 45, 0.55)); }
      50% { opacity: 1; filter: drop-shadow(0 0 16px rgba(224, 136, 63, 0.95)); }
    }
    .ironman {
      --hud: #80eaff;
      position: relative;
      isolation: isolate;
      display: grid;
      justify-items: center;
      padding: 28px 0 16px;
      border-radius: 20px;
      perspective: 950px;
      background:
        linear-gradient(#97dfff0c 1px, transparent 1px) center / 28px 28px,
        linear-gradient(90deg, #97dfff0c 1px, transparent 1px) center / 28px 28px,
        radial-gradient(ellipse at 50% 42%, #214663, #0b1c30 60%, #070f1c);
    }
    .stark-label {
      position: absolute;
      top: 16px;
      left: 16px;
      font: bold 12px monospace;
      letter-spacing: .18em;
      color: var(--hud);
    }
    .ironman .stark-tagline {
      margin: 0;
      padding: 6px 14px;
      border: 1px solid #80eaff55;
      border-radius: 24px;
      color: #daf7ff;
      background: #102c41;
      font: var(--body-weight) 13px/1.5 var(--font-body);
      pointer-events: none;
    }
    .stark-tagline::before {
      content: "";
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 8px;
      border-radius: 50%;
      background: var(--hud);
      box-shadow: 0 0 10px var(--hud);
    }
    .ironman:has(.flying) { --hud: #78ffce; }
    .ironman:has(.flying) .stark-tagline span:first-child,
    .ironman:not(:has(.flying)) .stark-tagline span:last-child { display: none; }
    .im-dial {
      position: absolute;
      top: 43%;
      translate: 0 -50%;
      width: min(88%, 320px);
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid #80eaff50;
      box-shadow: inset 0 0 36px #39cfff20, 0 0 0 10px #80eaff08;
      pointer-events: none;
    }
    .im-dial::before, .im-dial::after {
      content: "";
      position: absolute;
      inset: 4%;
      border-radius: 50%;
    }
    .im-dial::before {
      background: repeating-conic-gradient(var(--hud) 0 1deg, transparent 1deg 6deg);
      mask: radial-gradient(closest-side, transparent 94%, #000 95%);
      opacity: .55;
    }
    .im-dial::after {
      inset: 12%;
      border: 2px solid var(--hud);
      border-inline-color: transparent;
      opacity: .45;
    }
    .im-stage:focus-visible { outline: 2px solid var(--hud); border-radius: 16px; }
    @media (prefers-reduced-motion: no-preference) {
      .im-dial::before { animation: dial-turn 45s linear infinite; }
      .im-dial::after { animation: dial-turn 14s linear infinite reverse; }
      .ironman:has(.flying) .im-dial::after { animation-duration: 5s; }
      .im-stage::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(transparent, #80eaff33 95%, var(--hud)) center top / 100% 12% no-repeat;
        animation: armor-scan 6s ease-in-out infinite;
      }
    }
    @keyframes dial-turn { to { transform: rotate(360deg); } }
    @keyframes armor-scan {
      0%, 50%, 100% { opacity: 0; }
      10%, 38% { opacity: .65; }
      50%, 100% { background-position: center bottom; }
    }
    .im-tilt {
      transform-style: preserve-3d;
      transition: transform 180ms ease;
      will-change: transform;
    }
    .im-stage {
      position: relative;
      width: 178px;
      transform-style: preserve-3d;
      animation: im-bob 5s ease-in-out infinite;
      cursor: pointer;
    }
    .im-stage.flying { animation: im-flysway 3.4s ease-in-out infinite; }
    .im-figure {
      width: 178px;
      height: auto;
      display: block;
      transform: translateZ(0);
      filter: drop-shadow(0 12px 16px #030913aa);
      transition: transform 600ms cubic-bezier(0.2, 0.8, 0.3, 1);
    }
    .im-stage.flying .im-figure { transform: translateZ(0) rotate(-12deg); }
    .im-eye { animation: im-eye 3.6s ease-in-out infinite; }
    .im-ring { transform-origin: 30px 30px; animation: arc-spin 9s linear infinite; }
    .im-core { transform-origin: 30px 30px; animation: im-core-pulse 2.8s ease-in-out infinite; }
    /* 手臂：站立垂放，飞行时绕肩关节抬起（起飞姿势） */
    .im-arm-l, .im-arm-r { transform-box: view-box; transition: transform 650ms cubic-bezier(0.2, 0.8, 0.3, 1); }
    .im-arm-l { transform-origin: 50px 150px; }
    .im-arm-r { transform-origin: 150px 150px; }
    .im-stage.flying .im-arm-l { transform: rotate(-122deg); }
    .im-stage.flying .im-arm-r { transform: rotate(122deg); }
    @keyframes im-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    @keyframes im-flysway {
      0%, 100% { transform: translateY(2px) rotate(-1.8deg); }
      50% { transform: translateY(-16px) rotate(1.8deg); }
    }
    @keyframes im-eye { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
    @keyframes im-core-pulse {
      0%, 100% { opacity: 0.85; filter: drop-shadow(0 0 2px rgba(150, 230, 255, 0.7)); }
      50% { opacity: 1; filter: drop-shadow(0 0 7px rgba(150, 230, 255, 0.95)); }
    }
    /* 推进器喷焰 + 发光点（仅飞行时显示） */
    .im-jet { transform-box: fill-box; transform-origin: center top; opacity: 0; transition: opacity 300ms ease; }
    .im-glow { transform-box: fill-box; transform-origin: center; opacity: 0; transition: opacity 300ms ease; filter: drop-shadow(0 0 5px rgba(150, 230, 255, 0.95)); }
    .im-stage.flying .im-jet { opacity: 1; animation: im-jetflick 200ms ease-in-out infinite alternate; }
    .im-stage.flying .im-glow { opacity: 1; animation: im-glowpulse 200ms ease-in-out infinite alternate; }
    @keyframes im-jetflick {
      from { transform: scaleY(0.8); opacity: 0.6; }
      to { transform: scaleY(1.18); opacity: 1; }
    }
    @keyframes im-glowpulse {
      from { opacity: 0.7; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1.05); }
    }
    /* 站立地面阴影（飞行时隐去）+ 速度线（仅飞行时显示） */
    .im-shadow { transition: opacity 400ms ease; }
    .im-stage.flying .im-shadow { opacity: 0; }
    .im-speed { opacity: 0; }
    .im-stage.flying .im-speed { animation: im-streak 0.55s linear infinite; }
    @keyframes im-streak {
      0% { opacity: 0; transform: translate(14px, -34px); }
      35% { opacity: 0.6; }
      100% { opacity: 0; transform: translate(-12px, 30px); }
    }
    /* 飞行时：眼睛 / 反应堆更亮 */
    .im-stage.flying .im-eye { filter: brightness(1.5) drop-shadow(0 0 5px #d6f2ff); }
    .im-stage.flying .im-ring { filter: drop-shadow(0 0 4px #9fe7ff); }
    .im-stage.flying .im-core { animation: im-core-fly 1.5s ease-in-out infinite; }
    @keyframes im-core-fly {
      0%, 100% { opacity: 1; filter: drop-shadow(0 0 6px rgba(170, 235, 255, 0.95)); }
      50% { opacity: 1; filter: drop-shadow(0 0 15px rgba(195, 245, 255, 1)); }
    }
    /* 起飞动作：蓄力下蹲 → 窜起 → 落定到飞行前倾 */
    .im-stage.launch .im-figure { animation: im-launch 0.78s cubic-bezier(0.2, 0.8, 0.3, 1); }
    @keyframes im-launch {
      0% { transform: translateZ(0) translateY(11px) rotate(0deg) scaleY(0.9); }
      32% { transform: translateZ(0) translateY(7px) rotate(-4deg) scaleY(1.02); }
      62% { transform: translateZ(0) translateY(-36px) rotate(-17deg) scaleY(1.05); }
      100% { transform: translateZ(0) translateY(0) rotate(-12deg); }
    }
    /* 落地缓冲：俯冲下降 → 触地下蹲 → 回弹 → 落定站立 */
    .im-stage.landing .im-figure { animation: im-land 0.72s cubic-bezier(0.25, 0.9, 0.35, 1); }
    @keyframes im-land {
      0% { transform: translateZ(0) translateY(-26px) rotate(-12deg); }
      45% { transform: translateZ(0) translateY(0) rotate(-3deg) scaleY(1.02); }
      70% { transform: translateZ(0) translateY(9px) rotate(0deg) scaleY(0.9); }
      86% { transform: translateZ(0) translateY(-3px) scaleY(1.03); }
      100% { transform: translateZ(0) translateY(0) rotate(0deg) scaleY(1); }
    }
    /* 点击钢铁侠：眼睛闪光 */
    @keyframes im-eye-flash {
      0% { opacity: 1; filter: brightness(1); }
      28% { opacity: 1; filter: brightness(2.6) drop-shadow(0 0 7px #cdeeff); }
      100% { opacity: 0.85; filter: brightness(1); }
    }
    .im-figure.flash .im-eye { animation: im-eye-flash 680ms ease; }
    /* 点击钢铁侠：弹出台词气泡 */
    .im-quote {
      position: absolute;
      left: 50%;
      bottom: 5px;
      transform: translateX(-50%) translateY(10px);
      margin-bottom: 8px;
      max-width: 220px;
      width: max-content;
      padding: 9px 13px;
      background: #15161a;
      color: #eaf6ff;
      border: 1px solid #2f7fae;
      border-radius: 12px;
      box-shadow: 0 12px 26px rgba(15, 22, 30, 0.35);
      font-size: 0.86rem;
      line-height: 1.55;
      text-align: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 200ms ease, transform 200ms ease;
      z-index: 5;
    }
    .im-quote.show ~ .stark-tagline { visibility: hidden; }
    @media (prefers-reduced-motion: reduce) {
      .ironman .im-quote { transition: none; }
    }
    .im-quote.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    .section-head {
      display: grid;
      gap: 10px;
      margin-bottom: 28px;
    }

    .section-kicker {
      color: var(--accent-dark);
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 12px;
      font-weight: 700;
    }

    .section h2 {
      margin: 0;
      font-size: clamp(2rem, 4vw, 3.2rem);
      line-height: 1.3;
      text-wrap: balance;
    }

    .section .hero-panel-title {
      margin: 0;
      font-size: clamp(1.45rem, 2.4vw, 1.85rem);
      line-height: 1.35;
      white-space: nowrap;
    }

    .section-desc {
      margin: 0;
      color: var(--muted);
      line-height: 1.8;
      max-width: 68ch;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1fr 0.95fr;
      gap: 24px;
      align-items: start;
    }

    .panel {
      padding: 26px;
    }

    .panel p,
    .panel li,
    .topic-card p,
    .project-card p,
    .contact-card p {
      color: var(--muted);
      line-height: 1.85;
    }

    .study-grid,
    .topics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }

    .topic-card {
      padding: 24px;
    }
    .study-grid .topic-card p {
      line-height: 1.95;
    }

    .topic-card h3,
    .project-card h3,
    .contact-card h3 {
      margin-top: 0;
      margin-bottom: 12px;
      font-size: 1.18rem;
    }

    .project-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }

    .project-card {
      padding: 22px;
      display: grid;
      gap: 12px;
    }

    a.project-card {
      color: inherit;
      text-decoration: none;
    }

    a.project-card:hover {
      transform: translateY(-3px);
    }

    a.project-card:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 3px;
    }

    .project-card-lead {
      grid-column: 1 / -1;
      grid-template-columns: 1fr 1fr;
      padding: 0;
      gap: 0;
      overflow: hidden;
      border-color: var(--line);
      background: var(--card);
    }
    .x2-copy { padding: clamp(22px, 3vw, 40px); }
    .x2-copy .project-tag { background: var(--bg); }
    .x2-copy h3 { margin: 14px 0; font-size: clamp(1.4rem, 2.2vw, 2rem); line-height: 1.45; }
    .x2-copy .x2-note { font-size: .9rem; margin-top: .6em; }
    .x2-copy .project-more { display: inline-block; margin-top: 20px; }
    .x2-visual { display: grid; }
    @media (max-width: 760px) {
      .project-card-lead { grid-template-columns: 1fr; }
      .x2-visual { grid-row: 1; }
    }

    .project-more {
      color: var(--accent-dark);
      font-weight: 700;
      font-size: 0.95rem;
    }

    .contact-card a {
      color: var(--accent-dark);
    }

    .project-tag {
      display: inline-flex;
      width: fit-content;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(204,106,45,0.12);
      color: var(--accent-dark);
      font-size: 0.86rem;
      font-weight: 700;
    }

    .contact-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      gap: 24px;
      align-items: start;
    }

    #contact .section-head {
      margin-bottom: 0;
    }

    #contact h2 {
      line-height: 1.18;
    }

    #contact h2 .contact-phrase {
      display: inline-block;
      white-space: nowrap;
    }

    .contact-actions {
      display: grid;
      gap: 18px;
      align-content: start;
      justify-items: start;
    }

    .contact-actions .contact-card {
      width: 100%;
    }

    .contact-card {
      padding: 22px;
    }

    .page-scroll { scroll-padding-top: 12px; }

    @media (max-width: 980px) {
      .hero,
      .two-col,
      .study-grid,
      .topics-grid,
      .project-grid,
      .contact-grid {
        grid-template-columns: 1fr;
      }

      .section .hero-panel-title {
        white-space: normal;
        text-wrap: balance;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .button,
      .button::after {
        transition: none;
      }
      .button:hover {
        transform: none;
      }
      .button:hover::after {
        left: -130%;
      }
      .button-primary {
        animation: none;
      }
      .ripple {
        display: none;
      }
      .arc-reactor .ring-rotate,
      .arc-reactor .arc-core,
      .im-stage,
      .im-eye,
      .im-ring,
      .im-core,
      .im-jet,
      .im-glow,
      .im-speed,
      .im-stage.flying,
      .im-stage.flying .im-jet,
      .im-stage.flying .im-glow,
      .im-stage.flying .im-speed,
      .im-stage.flying .im-core,
      .im-stage.launch .im-figure,
      .im-stage.landing .im-figure,
      .im-figure.flash .im-eye {
        animation: none;
      }
      .im-tilt,
      .im-figure,
      .im-arm-l,
      .im-arm-r {
        transition: none;
      }
    }
</style>
