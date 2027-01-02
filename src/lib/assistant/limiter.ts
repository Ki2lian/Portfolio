// How many questions the assistant takes: the free quota of Workers AI is one for the whole site, and one visitor must not
// use it all. Counted in memory: a restart of the site starts over, and no address is written anywhere.

export interface IRefusal {
    reason: "day" | "visitor";
    retryAfter: number;
}

export type TLimiter = (visitor: string) => IRefusal | null;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// Counts the question and returns null, or says why it is refused.
export const createLimiter = ({ now = Date.now, perDay, perHour }: { now?: () => number; perDay: number; perHour: number }): TLimiter => {
    // The times of each visitor's questions of the last hour.
    const visitors = new Map<string, number[]>();
    let day = 0;
    let today = 0;

    return visitor => {
        const time = now();
        const seconds = (ms: number) => Math.ceil(ms / 1000);

        // Days of UTC, like the quota of Workers AI.
        if (Math.floor(time / DAY_MS) !== day) {
            day = Math.floor(time / DAY_MS);
            today = 0;
        }
        if (today >= perDay) return { reason: "day", retryAfter: seconds((day + 1) * DAY_MS - time) };

        const recent = (visitors.get(visitor) ?? []).filter(asked => time - asked < HOUR_MS);
        if (recent.length >= perHour) return { reason: "visitor", retryAfter: seconds(recent[0] + HOUR_MS - time) };

        // A new day is also the moment to forget the visitors of the day before.
        if (!today) visitors.clear();
        visitors.set(visitor, [ ...recent, time ]);
        today++;

        return null;
    };
};
