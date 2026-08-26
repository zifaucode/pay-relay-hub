import AsyncStorage from '@react-native-async-storage/async-storage';

class WebSocketService {
  private static instance: WebSocketService;
  private ws: WebSocket | null = null;
  private url: string = '';
  private isConnected: boolean = false;
  private isConnecting: boolean = false;
  private reconnectTimer: any = null;
  private listeners: Set<(event: { type: string; data?: any }) => void> = new Set();

  private constructor() {}

  public static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  public subscribe(listener: (event: { type: string; data?: any }) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(type: string, data?: any) {
    this.listeners.forEach(listener => {
      try {
        listener({ type, data });
      } catch (e) {
        console.error('Error notifying websocket listener:', e);
      }
    });
  }

  public getStatus(): { isConnected: boolean; isConnecting: boolean; url: string } {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      url: this.url
    };
  }

  public async connect(overrideUrl?: string): Promise<boolean> {
    try {
      const targetUrl = overrideUrl || (await AsyncStorage.getItem('@websocket_url'));
      const isEnabled = await AsyncStorage.getItem('@enable_websocket');

      if (!targetUrl || (!overrideUrl && isEnabled !== 'true')) {
        this.disconnect();
        return false;
      }

      if (this.ws && this.isConnected && this.url === targetUrl) {
        return true;
      }

      this.disconnect();
      this.url = targetUrl.trim();
      this.isConnecting = true;
      this.notify('connecting', { url: this.url });

      return new Promise<boolean>((resolve) => {
        try {
          this.ws = new WebSocket(this.url);

          const timeoutId = setTimeout(() => {
            if (this.isConnecting && !this.isConnected) {
              this.isConnecting = false;
              this.disconnect();
              this.notify('error', { error: 'Connection timeout' });
              resolve(false);
            }
          }, 8000);

          this.ws.onopen = () => {
            clearTimeout(timeoutId);
            this.isConnected = true;
            this.isConnecting = false;
            this.notify('connected', { url: this.url });
            resolve(true);
          };

          this.ws.onmessage = (event) => {
            this.notify('message', event.data);
          };

          this.ws.onerror = (error: any) => {
            clearTimeout(timeoutId);
            this.notify('error', error?.message || 'WebSocket Error');
            if (this.isConnecting) {
              this.isConnecting = false;
              resolve(false);
            }
          };

          this.ws.onclose = (event) => {
            clearTimeout(timeoutId);
            this.isConnected = false;
            this.isConnecting = false;
            this.notify('disconnected', { code: event.code, reason: event.reason });
            this.scheduleReconnect();
          };
        } catch (e: any) {
          this.isConnecting = false;
          this.notify('error', e?.message || 'Failed to create WebSocket');
          resolve(false);
        }
      });
    } catch (e: any) {
      this.isConnecting = false;
      return false;
    }
  }

  public disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.onmessage = null;
        this.ws.onopen = null;
        this.ws.close();
      } catch (e) {}
      this.ws = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.notify('disconnected');
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      const isEnabled = await AsyncStorage.getItem('@enable_websocket');
      if (isEnabled === 'true') {
        this.connect();
      }
    }, 5000);
  }

  /**
   * Send payload via WebSocket
   */
  public async send(payload: any): Promise<{ success: boolean; error?: string }> {
    const dataStr = typeof payload === 'string' ? payload : JSON.stringify(payload);

    // If not connected, try connecting first
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      const connected = await this.connect();
      if (!connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return { success: false, error: 'WebSocket is not connected' };
      }
    }

    try {
      this.ws.send(dataStr);
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to send WebSocket message' };
    }
  }
}

export default WebSocketService.getInstance();
