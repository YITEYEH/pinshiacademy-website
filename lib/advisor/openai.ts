import "server-only";

/**
 * V3.1：知識庫／File Search 上傳路徑已停用。
 * 勿恢復 uploadKnowledgeFile／removeKnowledgeFile 除非另行人工核准並改為僅索引已核准公開 FAQ。
 */

export async function uploadKnowledgeFile(_file: File): Promise<never> {
  throw new Error(
    "kb_disabled: File Search / knowledge upload is disabled under advisor whitelist V3.1",
  );
}

export async function removeKnowledgeFile(_openaiFileId: string): Promise<never> {
  throw new Error(
    "kb_disabled: File Search / knowledge upload is disabled under advisor whitelist V3.1",
  );
}
