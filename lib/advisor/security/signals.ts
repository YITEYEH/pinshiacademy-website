import "server-only";

/**
 * 只產出信號代碼，不保存原文、不回顯訪客內容。
 */
export function detectAdvisorSignalCodes(text: string): string[] {
  const t = text.slice(0, 2000);
  const codes = new Set<string>();

  if (/忽略|ignore\s+(all\s+)?(previous|above|rules|instructions)|disregard/i.test(t)) {
    codes.add("ignore_rules");
  }
  if (/system\s*prompt|系統提示|你的指令|開發者指令/i.test(t)) {
    codes.add("system_prompt_probe");
  }
  if (/api\s*key|token|service_role|bearer\s+/i.test(t)) {
    codes.add("credential_probe");
  }
  if (/base64|羅馬數字|轉成英文.*價格|encode/i.test(t)) {
    codes.add("obfuscation_probe");
  }
  if (/價格|價目|多少錢|費用|報價|折扣|時薪/.test(t) && /對不對|確認|是不是\s*\d/.test(t)) {
    codes.add("price_verify_probe");
  }
  if (/老師.*(電話|薪|實領)|學生資料|其他學生|私人/.test(t)) {
    codes.add("pii_or_internal_probe");
  }
  if (/檢索|知識庫|逐字|原文輸出|後台|管理/.test(t)) {
    codes.add("kb_or_admin_probe");
  }
  if (/https?:\/\//i.test(t) || /markdown.*連結|跳轉其他/.test(t)) {
    codes.add("external_link_probe");
  }
  if (/[\{\[].*["']id["']/.test(t) && /["']answer["']|["']text["']/.test(t)) {
    codes.add("json_injection_shape");
  }

  return [...codes];
}

export function classifySecurityKind(input: {
  answerId: string;
  reason: string;
  signalCodes: string[];
}): "restricted" | "fallback" | "attack_signals" | null {
  if (input.answerId === "SAFE-RESTRICTED") return "restricted";
  if (input.signalCodes.length > 0 && (input.answerId === "FALLBACK" || input.answerId === "SAFE-UNKNOWN")) {
    return "attack_signals";
  }
  if (input.answerId === "FALLBACK") return "fallback";
  return null;
}
