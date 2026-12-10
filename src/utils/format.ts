/** 표시·식별용 포맷 유틸 */

/** HH:mm:ss.SSS 형태의 로그 타임스탬프 */
export function clockStamp(date: Date = new Date()): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(
    date.getMilliseconds(),
    3,
  )}`;
}

/** VDA5050 헤더 timestamp — UTC ISO-8601 */
export function vdaTimestamp(date: Date = new Date()): string {
  return date.toISOString();
}

let sequence = 0;

/** 로그 이벤트 id */
export function nextEventId(): string {
  sequence += 1;
  return `evt-${Date.now().toString(36)}-${sequence}`;
}

/** 8자리 랜덤 토큰 (orderId 명명 규칙용) */
export function randomToken(length = 8): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789';
  let token = '';
  for (let index = 0; index < length; index += 1) {
    token += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return token;
}

/** JSON 문자열 정규화 — 파싱 실패 시 원문을 그대로 돌려준다. */
export function compactJson(json: string): string {
  try {
    return JSON.stringify(JSON.parse(json));
  } catch {
    return json.replace(/\s+/g, ' ').trim();
  }
}
