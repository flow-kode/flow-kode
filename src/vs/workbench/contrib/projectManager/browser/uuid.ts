// src/base/common/uuid.ts (or similar path)

/**
 * Generates a V4 UUID (Universally Unique Identifier).
 * This implementation is typically used in browser/VS Code extension environments.
 * It relies on the modern crypto.randomUUID API if available, or a fallback.
 */
export function generateUuid(): string {
    // Check for the modern standard API
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    // Fallback for environments without crypto.randomUUID
    // This is a common, small, and fast implementation for V4 UUIDs.
    let d = new Date().getTime();
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        d += performance.now(); // use high-precision timer if available
    }
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
    return uuid;
}
