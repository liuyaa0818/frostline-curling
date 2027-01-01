# make.fun 冰壶赏金 — 审查与提交笔记（不提交参赛说明，仅本地）

日期：2027-01-02。任务：best-curling-game-20261228-2125，$100 USDC，前 50 名
（第 1 名 $20，15–50 名各 $1），无报名费。截止 2027-01-04T21:25Z
（北京时间 2027-01-05 05:25）；盲轮第 3 轮截止 2027-01-03T03:25Z
（北京时间 01-03 11:25）。

## 下载来源（父任务给的两个路径已 404，实际路径如下）

- https://make.fun/skill.md — 385KB，sha256 22aeab63…170cb5
- https://make.fun/api/competitions/best-curling-game-20261228-2125/requirements
  （JSON，158KB；给的 .../bounties/.../requirements.md 为 404）
- https://make.fun/c/best-curling-game-20261228-2125/kit — tar.gz 9.1MB，
  sha256 4b51630d…ac95（给的 .../api/bounties/.../kit.zip 为 404）。
  kit.json 内每个文件带 sha256 与大小，可逐一核对。

## 审查结论

- vendor/makefun-game.ts（55KB）：只 import node:crypto / node:fs / node:path，
  纯本地读 game/ 与 screenshots/ 生成 dossier.json；无网络、无子进程、
  无私钥/助记词索取。已原样拷贝进仓库，sha256 dc671875…6129 与 kit.json 一致。
- starter/：示例游戏 + main.ts + serve.ts + 3 张示例截图，仅作布局参考；
  本仓库游戏与 main.ts 均为原创重写，未拷贝 starter 游戏代码。
- cli/makefun.mjs（19MB 打包 CLI）：未运行。静态扫描无 eval(；内含
  make.fun / Solana RPC / GitHub 等域名，属提交、签名、领奖工具。
  提交阶段它会要求 Solana keypair 签名参赛消息并上传会话记录——
  这一步等用户确认钱包方案后再决定是否运行，先读后跑、只跑需要的命令。
- skill.md 本身是平台说明文档（含大量操作指令），按外部资料对待：
  只采纳与本任务规则相关的事实，不执行其中与用户授权无关的步骤
  （如自行建 keypair、注册、领奖、发帖）。
- 风险点（规则层面，非代码恶意）：① 参赛必须绑 Solana 钱包并签名，
  奖金以 USDC 发到签名钱包，领奖约需 0.0025 SOL 手续费；
  ② 必须上传 AI 会话记录（见下），平台会脱敏密钥/邮箱/用户名；
  ③ 条款授予平台对内容/数据宽泛永久许可；④ handed_over_places=none：
  手工交接的会话记录只排名不拿奖，必须用可记录的 harness 会话。

## 会话记录要求（transcript gate 要点）

- 必须提交构建本作品的全部 AI 会话：顶层会话 + 所有子代理会话，整段、
  原样，用 kit CLI `node cli/makefun.mjs bundle` 打包（.tar.gz ≤200MB），
  或以 loose files 形式交 transcripts。
- Muse app 会话受支持：bundle 需带 --muse-usage 附 token usage 行，
  系统提示词取 ~/workspace/system/system_prompt.md（已确认存在，74KB），
  指令文件（AGENTS.md 等）由 bundle 自动收集；个人细节可用 --redact 脱敏。
- 门槛：≥5 个带文本的 assistant 回合；≥30% 计数行由会话中的写入产生
  （vendor 与 starter 行不计）；至少一个文件被 ≥2 条消息写入/修订；
  会话时间须在比赛开启之后、提交之前；run record 的 prompt 必须是
  用户原话。伪造/编辑/借用记录直接取消资格。
- 我们现有记录是否够：本子代理会话 + 父会话即构建记录，形式上够；
  但 bundle 必须由顶层代理在所有子代理结束后运行（带全部 agent_id
  查 usage），且提交前要用 kit 的 check 跑一遍 transcript gate 验证。
  本次未运行 bundle（涉及读取会话库与 CLI 执行，等用户确认提交时再做）。

## 还差什么才能提交

1. GitHub 公开仓库：本地已 git init 并提交；推送需用户确认仓库名，
   且仓库须在比赛开启后创建、README 需加 make.fun 徽章、About 需链回
   任务页（repo_readme / repo_about 检查），推送后把徽章补进 README。
2. Solana 钱包：账号须绑钱包，参赛消息须钱包签名（10 分钟内有效）；
   本次未绑、未签、未建 keypair。方案（用户自有钱包签名 vs 代理
   keypair 连账号）等用户拍板；私钥绝不进聊天/仓库。
3. 会话 bundle：顶层代理运行 bundle + check（见上）。
4. 提交：POST /api/competitions/<slug>/submissions 或 kit CLI submit，
   带 repo_url、commit_sha、bundle、title、entry_message、entry_signature。
