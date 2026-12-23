/** Duboka kopija podataka koji se čuvaju kao JSON */
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
