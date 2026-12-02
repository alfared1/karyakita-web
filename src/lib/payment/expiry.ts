import { getPaymentMethodByCode } from "@/config/payment-methods";

export function getMethodExpiryMinutes(methodCode?: string | null): number {
  const def = getPaymentMethodByCode(methodCode);
  if (def.category === "ewallet") {
    return 60; // 1 jam untuk dompet digital (GoPay, DANA, OVO, ShopeePay, LinkAja)
  }
  return 1440; // 24 jam untuk BSI Direct & Virtual Account Bank
}

export function computePaymentExpiresAt(
  minutes: number,
  fromDate: Date = new Date()
): string {
  return new Date(fromDate.getTime() + minutes * 60 * 1000).toISOString();
}

export function resolveOrderExpiresAt(order: {
  createdAt: string | Date;
  fulfillmentJson?: {
    paymentExpiresAt?: string;
    selectedPaymentMethod?: string;
  } | null;
}): string {
  if (order.fulfillmentJson?.paymentExpiresAt) {
    return order.fulfillmentJson.paymentExpiresAt;
  }
  const baseDate =
    order.createdAt instanceof Date
      ? order.createdAt
      : new Date(order.createdAt);
  const mins = getMethodExpiryMinutes(
    order.fulfillmentJson?.selectedPaymentMethod
  );
  return computePaymentExpiresAt(mins, baseDate);
}

export function formatDeadlineWib(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";
  return (
    date.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

export interface RemainingTimeParts {
  totalMs: number;
  isExpired: boolean;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getRemainingTimeParts(
  expiresAtIso: string,
  nowMs: number = Date.now()
): RemainingTimeParts {
  const targetMs = new Date(expiresAtIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { totalMs: 0, isExpired: true, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, targetMs - nowMs);
  if (diff <= 0) {
    return { totalMs: 0, isExpired: true, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    isExpired: false,
    hours,
    minutes,
    seconds,
  };
}
