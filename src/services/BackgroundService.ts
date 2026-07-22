import BackgroundJob from 'react-native-background-actions';

const sleep = (time: number) => new Promise<void>((resolve) => setTimeout(() => resolve(), time));

const backgroundTask = async (taskDataArguments: any) => {
    // Keep it running forever
    await new Promise(async (resolve) => {
        for (let i = 0; BackgroundJob.isRunning(); i++) {
            await sleep(1000);
        }
    });
};

const options = {
    taskName: 'PayRelayHubService',
    taskTitle: 'PayRelayHub is running',
    taskDesc: 'Aplikasi aktif mendengarkan notifikasi di latar belakang.',
    taskIcon: {
        name: 'ic_launcher',
        type: 'mipmap',
    },
    color: '#0D9488',
    parameters: {
        delay: 1000,
    },
};

export const startBackgroundService = async () => {
    try {
        await BackgroundJob.start(backgroundTask, options);
        return true;
    } catch (e) {
        console.error('Failed to start service', e);
        return false;
    }
};

export const stopBackgroundService = async () => {
    try {
        await BackgroundJob.stop();
        return true;
    } catch (e) {
        return false;
    }
};

export const isServiceRunning = () => {
    return BackgroundJob.isRunning();
};
