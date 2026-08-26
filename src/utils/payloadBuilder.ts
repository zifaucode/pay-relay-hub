/**
 * Utility to parse notification text and build dynamic payloads
 * supports placeholders: {{package}}, {{title}}, {{body}}, {{text}}, {{amount}}, {{timestamp}}, {{status}}, {{raw}}
 */

export interface ParsedNotificationData {
  app?: string;
  title?: string;
  text?: string;
  subText?: string;
  bigText?: string;
  [key: string]: any;
}

/**
 * Intelligently extracts numerical amount / currency from notification text
 * Examples: "Rp 50.000", "IDR 1,500,000", "Rp150.000,00", "diterima 25000"
 */
export const extractAmount = (text: string = ''): number | null => {
  if (!text) return null;

  // Regex matches Rp 50.000, IDR 50,000, 50.000,00 etc.
  const regex = /(?:Rp\.?|IDR|IDR\.?)\s*([0-9.,]+)|(?:sebesar|sejumlah|masuk|berhasil|bayar|nominal)\s*(?:Rp\.?|IDR)?\s*([0-9.,]+)/i;
  const match = text.match(regex);

  if (match) {
    const rawVal = match[1] || match[2];
    if (rawVal) {
      // Remove thousand separators and normalize decimal
      // If contains comma as decimal e.g. 50.000,00 -> 50000
      let cleaned = rawVal.replace(/\s+/g, '');
      if (cleaned.includes(',') && cleaned.includes('.')) {
        if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
          // European/Indonesian format: 50.000,00
          cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else {
          // US format: 50,000.00
          cleaned = cleaned.replace(/,/g, '');
        }
      } else if (cleaned.includes('.')) {
        // Could be 50.000 (Indonesian thousands)
        // If 3 digits after dot, treat as thousands separator
        const parts = cleaned.split('.');
        if (parts.length > 1 && parts[parts.length - 1].length === 3) {
          cleaned = cleaned.replace(/\./g, '');
        }
      } else if (cleaned.includes(',')) {
        // Could be 50,000
        const parts = cleaned.split(',');
        if (parts.length > 1 && parts[parts.length - 1].length === 3) {
          cleaned = cleaned.replace(/,/g, '');
        }
      }

      const parsedNum = parseFloat(cleaned);
      if (!isNaN(parsedNum)) {
        return parsedNum;
      }
    }
  }

  // Fallback: search for stand-alone numbers formatted like currency (e.g. 50.000)
  const fallbackMatch = text.match(/\b\d{1,3}(?:[.,]\d{3})+\b/);
  if (fallbackMatch) {
    const cleaned = fallbackMatch[0].replace(/[.,]/g, '');
    const num = parseInt(cleaned, 10);
    if (!isNaN(num)) return num;
  }

  return null;
};

export const DEFAULT_PAYLOAD_TEMPLATE = JSON.stringify(
  {
    package: '{{package}}',
    title: '{{title}}',
    body: '{{body}}',
    amount: '{{amount}}',
    status: '{{status}}',
    timestamp: '{{timestamp}}',
    raw: '{{raw}}'
  },
  null,
  2
);

/**
 * Builds the final JSON payload by interpolating variables into the template
 */
export const buildDynamicPayload = (
  template: string | null | undefined,
  notification: ParsedNotificationData
): any => {
  const appPackage = notification.app || 'UNKNOWN_PACKAGE';
  const title = notification.title || '';
  const body = notification.text || notification.bigText || '';
  const timestampIso = new Date().toISOString();
  const extracted = extractAmount(`${title} ${body}`);
  const amount = extracted !== null ? extracted : 0;
  const status = 'SUCCESS';

  if (!template || template.trim() === '') {
    return {
      package: appPackage,
      title: title,
      body: body,
      amount: amount,
      status: status,
      timestamp: timestampIso,
      raw: notification
    };
  }

  try {
    let replaced = template;

    // Helper to safely escape string for JSON insertion
    const safeString = (str: string) => JSON.stringify(str).slice(1, -1);

    // Replace object placeholders
    replaced = replaced.replace(/"\{\{raw\}\}"/g, JSON.stringify(notification));
    replaced = replaced.replace(/"\{raw\}"/g, JSON.stringify(notification));

    // Replace number placeholders (so "amount": "{{amount}}" becomes "amount": 50000 or "{{amount}}" -> 50000)
    replaced = replaced.replace(/"\{\{amount\}\}"/g, String(amount));
    replaced = replaced.replace(/"\{amount\}"/g, String(amount));
    replaced = replaced.replace(/\{\{amount\}\}/g, String(amount));
    replaced = replaced.replace(/\{amount\}/g, String(amount));

    // Replace string placeholders
    replaced = replaced.replace(/\{\{package\}\}/g, safeString(appPackage));
    replaced = replaced.replace(/\{package\}/g, safeString(appPackage));

    replaced = replaced.replace(/\{\{title\}\}/g, safeString(title));
    replaced = replaced.replace(/\{title\}/g, safeString(title));

    replaced = replaced.replace(/\{\{body\}\}/g, safeString(body));
    replaced = replaced.replace(/\{body\}/g, safeString(body));

    replaced = replaced.replace(/\{\{text\}\}/g, safeString(body));
    replaced = replaced.replace(/\{text\}/g, safeString(body));

    replaced = replaced.replace(/\{\{timestamp\}\}/g, safeString(timestampIso));
    replaced = replaced.replace(/\{timestamp\}/g, safeString(timestampIso));

    replaced = replaced.replace(/\{\{status\}\}/g, safeString(status));
    replaced = replaced.replace(/\{status\}/g, safeString(status));

    // Parse to ensure valid JSON
    return JSON.parse(replaced);
  } catch (err) {
    console.warn('Failed to parse dynamic template, falling back to default structure', err);
    return {
      package: appPackage,
      title: title,
      body: body,
      amount: amount,
      status: status,
      timestamp: timestampIso,
      raw: notification
    };
  }
};
