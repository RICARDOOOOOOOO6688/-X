import db from "./database.js";
import { hashPassword } from "../services/authService.js";

export function seedAdmin() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM admins").get();
  if (count > 0) return;

  const username = process.env.ADMIN_USERNAME || "admin";
  const password =
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV === "production" ? null : "admin12345");

  if (!password) {
    throw new Error("生产环境必须通过 ADMIN_PASSWORD 环境变量设置初始管理员密码");
  }

  db.prepare(
    "INSERT INTO admins (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
  ).run(username, hashPassword(password), "管理员", "super");

  console.log(
    `[auth] 已创建初始管理员「${username}」` +
      (process.env.ADMIN_PASSWORD ? "" : "，开发默认密码 admin12345，请尽快修改")
  );
}

const SEED_ARTICLES = [
  {
    title: "什么是注意缺陷多动障碍？",
    category: "基础认识",
    summary: "介绍基本概念、常见表现及需要注意的误区。",
    contentHtml:
      "<p>注意缺陷多动障碍（ADHD）是一种常见的神经发育差异，主要表现为与年龄不相称的注意力不集中、多动和冲动。它并不是孩子「故意不听话」，也不等于「管教失败」。</p>" +
      "<h2>常见表现</h2>" +
      "<ul><li>难以持续专注，容易分心</li><li>坐不住、活动量明显偏多</li><li>冲动、难以等待</li></ul>" +
      "<p>不同孩子的表现差异很大，有的以注意力不足为主，有的以多动冲动为主，也可能两者并存。</p>" +
      "<p>如果这些表现持续存在，并影响学习、生活或人际交往，建议到正规医疗机构做进一步评估。本文为科普初稿，具体内容待专业审核后补充。</p>",
  },
  {
    title: "如何观察孩子的日常行为？",
    category: "家庭观察",
    summary: "关注行为出现的场景、持续时间及对学习和生活的影响。",
    contentHtml:
      "<p>单看某一个瞬间很难下结论。更有参考价值的做法，是记录行为出现的场景、频率和持续时间，以及它对学习和生活的影响。</p>" +
      "<h2>可以留意</h2>" +
      "<ul><li>在哪些场景更明显：家庭、课堂、户外？</li><li>大概多久出现一次，每次持续多久？</li><li>是否影响到完成作业、同伴相处或情绪？</li></ul>" +
      "<p>避免只凭一次表现下结论，也不要急于给孩子贴标签。记录本身是为了帮助专业人员更好地了解情况。</p>",
  },
  {
    title: "家长可以怎样提供支持？",
    category: "家庭支持",
    summary: "整理家庭沟通、日常作息、积极反馈等支持方式。",
    contentHtml:
      "<p>无论是否确诊，稳定的家庭支持都有助于孩子。</p>" +
      "<ul><li>用清晰、简短的指令替代反复唠叨</li><li>把任务拆小，及时给出具体反馈</li><li>保持规律作息，减少环境中的干扰</li><li>关注孩子的努力，而不只看结果</li></ul>" +
      "<p>如果怀疑存在注意缺陷多动障碍，请及时咨询专业医生，不要自行用药，也不要轻信未经证实的「疗法」。</p>",
  },
];

export function seedArticles() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM articles").get();
  if (count > 0) return;

  const insert = db.prepare(
    `INSERT INTO articles (title, category, summary, content_html, status, tags, author_id, published_at)
     VALUES (?, ?, ?, ?, 'published', ?, NULL, ?)`
  );
  const now = new Date().toISOString();
  for (const article of SEED_ARTICLES) {
    insert.run(
      article.title,
      article.category,
      article.summary,
      article.contentHtml,
      JSON.stringify(article.tags || []),
      now
    );
  }
  console.log(`[seed] 已写入 ${SEED_ARTICLES.length} 篇初始科普文章`);
}
