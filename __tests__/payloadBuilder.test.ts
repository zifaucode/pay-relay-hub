import { extractAmount, buildDynamicPayload, DEFAULT_PAYLOAD_TEMPLATE } from '../src/utils/payloadBuilder';

describe('Payload Builder & Amount Extractor', () => {
  describe('extractAmount', () => {
    it('should extract amount from standard Rupiah format', () => {
      expect(extractAmount('Transfer masuk Rp 50.000 dari Budi')).toBe(50000);
      expect(extractAmount('Pembayaran sebesar Rp 1.500.000 berhasil')).toBe(1500000);
      expect(extractAmount('Rp10.000 telah diterima')).toBe(10000);
    });

    it('should extract amount with IDR or decimal format', () => {
      expect(extractAmount('IDR 250,000 received')).toBe(250000);
      expect(extractAmount('Dana masuk Rp 75.000,00 ke rekening')).toBe(75000);
    });

    it('should return null if no amount present', () => {
      expect(extractAmount('Login baru terdeteksi di perangkat lain')).toBeNull();
      expect(extractAmount('')).toBeNull();
    });
  });

  describe('buildDynamicPayload', () => {
    const mockNotification = {
      app: 'com.bca',
      title: 'Transfer Masuk',
      text: 'Dana Rp 100.000 dari John Doe'
    };

    it('should build default payload if template is empty or default', () => {
      const payload = buildDynamicPayload(DEFAULT_PAYLOAD_TEMPLATE, mockNotification);
      expect(payload.package).toBe('com.bca');
      expect(payload.title).toBe('Transfer Masuk');
      expect(payload.body).toBe('Dana Rp 100.000 dari John Doe');
      expect(payload.amount).toBe(100000);
      expect(payload.status).toBe('SUCCESS');
      expect(payload.raw).toEqual(mockNotification);
    });

    it('should interpolate custom JSON template dynamically without hardcoding', () => {
      const customTemplate = JSON.stringify({
        event_name: 'PAYMENT_RECEIVED',
        sender_app: '{{package}}',
        msg: '{{body}}',
        nominal: '{{amount}}',
        state: '{{status}}'
      });

      const payload = buildDynamicPayload(customTemplate, mockNotification);
      expect(payload).toEqual({
        event_name: 'PAYMENT_RECEIVED',
        sender_app: 'com.bca',
        msg: 'Dana Rp 100.000 dari John Doe',
        nominal: 100000,
        state: 'SUCCESS'
      });
    });
  });
});
