/**
 * ddl-v27.mjs — v27 增段（`agent_chats.mode` 增列 — 会话工作档位；语义单源 = store/STORE.md §2 v27 段）。
 *
 * 为什么要有这一列：上下文压缩线按**有效窗口** `min(模型窗口, 档位上限)` 派生（CONTEXT-COMPACTION.md §2.1），
 * 而服务端原本不知道会话在哪个档上——压缩垫片的 `config` 没有 `agent` 段，三档的线一模一样。
 * 列级 ALTER = 表不重建；`NULL` = 未设（读面按 `normal` 判，与客户端 `resolveWorkMode` 的缺省同值）。
 */
export const DDL_V27 = `ALTER TABLE agent_chats ADD COLUMN mode TEXT;`