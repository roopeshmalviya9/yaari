export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

export function generateMessageId(): string {
  return `msg_${generateId()}`;
}

export function generateCallId(): string {
  return `call_${generateId()}`;
}
