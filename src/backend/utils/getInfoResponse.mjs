import { timeSince } from './time.mjs';

export default function(state) {
    return {
        processId: state.primaryProcessId,
        status: state.status,
        manifest: {
            lastUpdateAttempt: {
                timestamp: state.lastReloadTimestamp ? new Date(state.lastReloadTimestamp).toISOString() : null,
                success: state.lastReloadSuccess
            },
            lastHashChange: state.lastHashChange ? new Date(state.lastHashChange).toISOString() : null,
            currentMessage: state.messageCurrent
        },
        uptime: timeSince(state.launchTimestamp),
        version: process.env.npm_package_version
    };
}
