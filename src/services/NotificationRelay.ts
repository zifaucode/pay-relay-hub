import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDBConnection } from '../utils/database';

export const headlessNotificationListener = async ({ notification }: any) => {
    if (notification) {
        try {
            const savedPackage = await AsyncStorage.getItem('@target_package');
            const savedUrl = await AsyncStorage.getItem('@webhook_url');
            const savedHeadersStr = await AsyncStorage.getItem('@custom_headers');

            let customHeaders = {};
            try {
                if (savedHeadersStr) {
                    customHeaders = JSON.parse(savedHeadersStr);
                }
            } catch (e) { }

            let targetPackages: string[] = [];
            try {
                if (savedPackage) {
                    const parsed = JSON.parse(savedPackage);
                    if (Array.isArray(parsed)) {
                        targetPackages = parsed;
                    } else {
                        targetPackages = [savedPackage];
                    }
                }
            } catch (e) {
                if (savedPackage) targetPackages = [savedPackage];
            }

            // Cek apakah notifikasi yang masuk package name nya ada di dalam list yang dicari
            if (targetPackages.length > 0 && savedUrl && targetPackages.includes(notification.app)) {
                let httpStatus = 500;
                
                try {
                    const response = await fetch(savedUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...customHeaders
                        },
                        body: JSON.stringify({
                            package: notification.app,
                            title: notification.title,
                            body: notification.text,
                            raw: notification
                        })
                    });
                    httpStatus = response.status;
                } catch (e) {
                    httpStatus = 500; // Network error atau timeout
                }

                // Log ke SQLite lokal agar user bisa lihat riwayatnya di Dashboard/Logs
                const db = await getDBConnection();
                await db.executeSql(
                    'INSERT INTO logs (package_name, title, body, webhook_url, http_status) VALUES (?, ?, ?, ?, ?)',
                    [notification.app, notification.title, notification.text, savedUrl, httpStatus]
                );
            }
        } catch (err) {
            console.error('Error handling notification inside headless task', err);
        }
    }
};
