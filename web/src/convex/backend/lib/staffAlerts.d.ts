import type { Permission } from "./permissions";
export type CriticalAlert = {
    /** What the email list on My account calls it */
    label: string;
    /** Who gets it: approved staff whose role has this permission */
    permission: Permission;
    /** Emailed by its own flow, not by notifyStaff */
    ownEmail?: true;
};
export declare const CRITICAL_ALERTS: Record<string, CriticalAlert>;
export declare const criticalAlert: (kind: string) => CriticalAlert | undefined;
export declare const ALERT_EMAIL_WINDOW_MS: number;
