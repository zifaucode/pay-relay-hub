import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDBConnection } from '../utils/database';

export const headlessNotificationListener = async ({ notification }: any) => {
    try {
        await AsyncStorage.setItem('@debug_last_run', new Date().toISOString());
        
        if (notification) {
            const parsedNotification = typeof notification === 'string' ? JSON.parse(notification) : notification;
            const savedPackage = await AsyncStorage.getItem('@target_package');
            const savedUrl = await AsyncStorage.getItem('@webhook_url');
            const savedHeadersStr = await AsyncStorage.getItem('@custom_headers');

            let customHeaders = {};
            try {
                if (savedHeadersStr) customHeaders = JSON.parse(savedHeadersStr);
            } catch (e) { }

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

            // Cek apakah notifikasi yang masuk package name nya ada di dalam list yang dicari
            let httpStatus = 0;
            if (targetPackages.length > 0 && savedUrl && targetPackages.includes(parsedNotification.app)) {
                try {
                    const response = await fetch(savedUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', ...customHeaders },
                        body: JSON.stringify({
                            package: parsedNotification.app,
                            title: parsedNotification.title,
                            body: parsedNotification.text,
                            raw: parsedNotification
                        })
                    });
                    httpStatus = response.status;
                } catch (e) {
                    httpStatus = 500;
                }

                try {
                    const db = await getDBConnection();
                    const appName = parsedNotification.app || 'UNKNOWN_APP';
                    const logTitle = parsedNotification.title || 'No Title';
                    const logBody = parsedNotification.text ? parsedNotification.text : JSON.stringify(parsedNotification).substring(0, 50);
                    
                    await db.executeSql(
                        'INSERT INTO logs (package_name, title, body, webhook_url, http_status) VALUES (?, ?, ?, ?, ?)',
                        [appName, logTitle, logBody, savedUrl || 'No Webhook', httpStatus]
                    );
                } catch (dbError: any) {
                    await AsyncStorage.setItem('@debug_db_error', String(dbError?.message || dbError));
                }
            }

            // Fallback log to AsyncStorage so we know it worked (DEBUG PURPOSE)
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
