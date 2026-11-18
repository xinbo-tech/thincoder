import { loadSkills, readSkill } from "../skills.mjs"
import { escapeXml } from "../agent.mjs"
import { DESC } from "../tools/shared.mjs"
// C 段（累积内容）载体：按名字追加、同名替换——技能块每请求都在（`CONTEXT-COMPACTION.md` §1.1 注入三段）。
import { retain } from "../context.mjs"

// ─── skill loader 注入缝（#88——「同步 loader 面按核内结构归一」的端侧覆盖范围）──────────
/**
 * skill loader 注入位（**缺省不覆盖** = 核内异步 loader——CLI 语义，零行为变；端装配层
 * 可覆盖为端形态（如核内同步面 `loadSkillsSync` / `readSkillSync` 的绑定）。核内零端名分支
 * （契约 5——本档只认 `loadSkills` / `readSkill` 两函数名）。
 * 契约：两键均可选；给了就用，缺键回核内默认；同步 / 异步返回值均可（内部 await）。
 */
let injectedLoader = null
export function configureSkillLoader(impl) {
  injectedLoader = impl && typeof impl === "object" ? impl : null
}
/** 撤销注入（测试与端装配生命周期用——缺省态 = 核内异步 loader）。 */
export function resetSkillLoader() { injectedLoader = null }

/**
 * skill tool: load project skill files on demand (.thincoder/skills/*.md).
 * 描述面 = `tool-docs/skill.md`（DESC() 加载）；加载内容经 <skill-loaded> 注入会话。
 */
export const skillTool = {
  name: "skill",
  description: DESC("skill"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: ["list", "load"], description: "'list' to see available skills, 'load' to activate one" },
      name: { type: "string", description: "Skill name (for 'load' action)" },
    },
    required: ["action"],
  },
  readonly: true,
  async execute(args, ctx) {
    const loadSkillsFn = typeof injectedLoader?.loadSkills === "function" ? injectedLoader.loadSkills : loadSkills
    const readSkillFn = typeof injectedLoader?.readSkill === "function" ? injectedLoader.readSkill : readSkill
    const skills = await loadSkillsFn(ctx.agent.cwd)
    if (args.action === "list") {
      if (skills.length === 0) return "No project skills found in .thincoder/skills/."
      return skills.map((s) => `- ${s.name}: ${s.description}`).join("\n")
    }
    if (!args.name) return "Error: skill name required for 'load' action."
    // 已加载判据按名字读 C 段（不扫机读线——注入不在线上）；压缩后找不到是原语义（块随累积段一直在，
    // 本就与机读线无关）。
    if (ctx.agent._retained?.some?.((e) => e?.name === args.name)) {
      return `Skill "${args.name}" is already loaded in this conversation — follow the instructions in the existing <skill-loaded> block above. Do not reload it.`
    }
    const content = await readSkillFn(ctx.agent.cwd, args.name)
    if (!content) {
      const available = skills.map((s) => s.name).join(", ")
      return `Error: skill "${args.name}" not found. Available: ${available || "(none)"}`
    }
    // 技能内容进 C 段累积载体（按名字追加、同名替换——装配时每请求都在）
    retain(ctx.agent, args.name, `<skill-loaded name="${args.name}" source=".thincoder/skills/${args.name}.md">\n${escapeXml(content)}\n</skill-loaded>\n\nFollow the skill's instructions above for the current task.`)
    return `Skill "${args.name}" loaded. Instructions will appear in the next message.`
  },
}
