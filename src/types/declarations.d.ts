declare module 'react-native-sqlite-storage' {
  export interface SQLiteDatabase {
    executeSql(
      statement: string,
      params?: any[],
      success?: (results: any) => void,
      error?: (error: any) => void
    ): Promise<any>;
    transaction(
      scope: (tx: any) => void,
      error?: (error: any) => void,
      success?: () => void
    ): Promise<any>;
    close(): Promise<void>;
  }

  export function enablePromise(enable: boolean): void;
  export function openDatabase(
    params: {
      name: string;
      location?: string;
      createFromLocation?: string;
    } | string,
    version?: string,
    displayName?: string,
    size?: number
  ): Promise<SQLiteDatabase>;
}

declare module 'react-native-android-notification-listener' {
  export const RNAndroidNotificationListenerHeadlessJsName: string;
  export function getPermissionStatus(): Promise<string>;
  export function requestPermission(): void;
}
