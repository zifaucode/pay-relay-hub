import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDBConnection } from '../utils/database';
import { buildDynamicPayload } from '../utils/payloadBuilder';
import WebSocketService from './WebSocketService';

export const headlessNotificationListener = async ({ notification }: any) => {
    try {
        await AsyncStorage.setItem('@debug_last_run', new Date().toISOString());

        if (notification) {
            const parsedNotification = typeof notification === 'string' ? JSON.parse(notification) : notification;
            const savedPackage = await AsyncStorage.getItem('@target_package');
            const savedUrl = await AsyncStorage.getItem('@webhook_url');
            const savedHttpMethod = (await AsyncStorage.getItem('@http_method')) || 'POST';
            const savedHeadersStr = await AsyncStorage.getItem('@custom_headers');
            const savedTemplate = await AsyncStorage.getItem('@payload_template');
            const savedWsUrl = await AsyncStorage.getItem('@websocket_url');
            const isWsEnabled = await AsyncStorage.getItem('@enable_websocket');
            const isWebhookEnabled = (await AsyncStorage.getItem('@enable_webhook')) !== 'false';

            let customHeaders: Record<string, string> = {};
            try {
                if (savedHeadersStr) customHeaders = JSON.parse(savedHeadersStr);
            } catch (e) {}

            let targetPackages: string[] = [];
            try {
                if (savedPackage) {
                    const parsed = JSON.parse(savedPackage);
                    if (Array.isArray(parsed)) targetPackages = parsed;
                    else targetPackages = [savedPackage];
                }
            } catch (e) {
                if (savedPackage) targetPackages = [savedPackage];
            }

            // Cek apakah notifikasi yang masuk package name-nya ada di dalam list yang dicari
            const appPackage = parsedNotification.app || '';
            const isTargetMatched = targetPackages.length === 0 || targetPackages.includes(appPackage);

            if (isTargetMatched && (savedUrl || (isWsEnabled === 'true' && savedWsUrl))) {
                // Generate dynamic payload based on user configuration / template
                const dynamicPayload = buildDynamicPayload(savedTemplate, parsedNotification);
                const payloadString = JSON.stringify(dynamicPayload);

                let httpStatus = 0;
                let errorDetails = '';

                // 1. HTTP Webhook Dispatch
                if (isWebhookEnabled && savedUrl) {
                    try {
                        const response = await fetch(savedUrl, {
                            method: savedHttpMethod.toUpperCase(),
                            headers: {
                                'Content-Type': 'application/json',
                                ...customHeaders
                            },
                            body: payloadString
                        });
                        httpStatus = response.status;
                    } catch (httpErr: any) {
                        httpStatus = 500;
                        errorDetails = `HTTP Error: ${httpErr?.message || httpErr}`;
                    }
                }

                // 2. WebSocket Dispatch (Real-time)
                let wsSuccess = false;
                if (isWsEnabled === 'true' && savedWsUrl) {
                    try {
                        const wsResult = await WebSocketService.send(dynamicPayload);
                        wsSuccess = wsResult.success;
                        if (!wsResult.success) {
                            errorDetails += (errorDetails ? ' | ' : '') + `WS Error: ${wsResult.error}`;
                        }
                    } catch (wsErr: any) {
                        errorDetails += (errorDetails ? ' | ' : '') + `WS Exception: ${wsErr?.message || wsErr}`;
                    }
                }

                // Log to SQLite Database
                try {
                    const db = await getDBConnection();
                    const appName = parsedNotification.app || 'UNKNOWN_APP';
                    const logTitle = parsedNotification.title || 'No Title';
                    const logBody = parsedNotification.text
                        ? parsedNotification.text
                        : (parsedNotification.bigText || JSON.stringify(parsedNotification).substring(0, 100));
                    
                    const destinationSummary = [
                        savedUrl ? `HTTP ${savedHttpMethod}` : null,
                        isWsEnabled === 'true' && savedWsUrl ? 'WebSocket' : null
                    ].filter(Boolean).join(' + ') || 'None';

                    const finalStatus = httpStatus !== 0 ? httpStatus : (wsSuccess ? 200 : 500);

                    await db.executeSql(
                        'INSERT INTO logs (package_name, title, body, webhook_url, http_status) VALUES (?, ?, ?, ?, ?)',
                        [appName, logTitle, logBody, destinationSummary, finalStatus]
                    );
                } catch (dbError: any) {
                    await AsyncStorage.setItem('@debug_db_error', String(dbError?.message || dbError));
                }

                if (errorDetails) {
                    await AsyncStorage.setItem('@debug_relay_error', errorDetails);
                }
            }

            // Fallback log to AsyncStorage for debug purposes
            const debugObj = {
                app: parsedNotification.app,
                title: parsedNotification.title,
                time: new Date().toISOString()
            };
            await AsyncStorage.setItem('@debug_last_notif', JSON.stringify(debugObj));
        } else {
            await AsyncStorage.setItem('@debug_error', 'Notification object is null/undefined');
        }
    } catch (err: any) {
        await AsyncStorage.setItem('@debug_error', String(err?.message || err));
        console.error('Error handling notification inside headless task', err);
    }
};
