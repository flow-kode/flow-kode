/*---------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { ILogService } from '../../../../platform/log/common/log.js';
import { createDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { registerSingleton, InstantiationType } from '../../../../platform/instantiation/common/extensions.js';

export const ISupabaseClient = createDecorator<ISupabaseClient>('supabaseClient');

// **Constants:**
const SUPABASE_URL = 'https://bkkeqalnjgxdumdesqxd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJra2VxYWxuamd4ZHVtZGVzcXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzNDY3NzIsImV4cCI6MjA3NjkyMjc3Mn0.jQEKnTbrT3CC51td3HMW4fZIKkIUIcyREdh317FmzI0';
const BASE_API_PATH = '/rest/v1';

// --- Interface Definition ---
export interface ISupabaseClient {
    readonly _serviceBrand: undefined;
    select<T>(table: string, query?: object): Promise<T[] | null>;
    insert<T>(table: string, data: T): Promise<T | null>;
    update<T>(table: string, data: Partial<T>, match: object): Promise<T | null>;
    delete(table: string, match: object): Promise<void>;
}

// --- Implementation ---
export class SupabaseClient implements ISupabaseClient {
    public readonly _serviceBrand!: undefined;

    constructor(
        @ILogService private readonly logService: ILogService
    ) { }

    // Helper to construct the full URL with query parameters
    private buildUrl(table: string, queryParams?: object): string {
        let url = `${SUPABASE_URL}${BASE_API_PATH}/${table}`;
        if (queryParams && Object.keys(queryParams).length > 0) {
            const params = new URLSearchParams();
            Object.entries(queryParams).forEach(([key, value]) => {
                params.append(key, String(value));
            });
            url += `?${params.toString()}`;
        }
        return url;
    }

    /**
     * SELECT operation (GET)
     */
    public async select<T>(table: string, query?: object): Promise<T[] | null> {
        const effectiveQuery = { 'select': '*', ...query };
        const url = this.buildUrl(table, effectiveQuery);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            this.logService.error(`Supabase SELECT failed: ${response.status} ${response.statusText}`);
            throw new Error(`Select operation failed: ${response.statusText}`);
        }

        return (await response.json()) as T[];
    }

    /**
     * INSERT operation (POST)
     */
    public async insert<T>(table: string, data: T): Promise<T | null> {
        const url = this.buildUrl(table);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            this.logService.error(`Supabase INSERT failed: ${response.status} ${response.statusText}`);
            throw new Error(`Insert operation failed: ${response.statusText}`);
        }

        const result = await response.json() as T[];
        return result.length > 0 ? result[0] : null;
    }

    /**
     * UPDATE operation (PATCH)
     */
    public async update<T>(table: string, data: Partial<T>, match: object): Promise<T | null> {
        // 'match' is used as the query parameters for filtering the update
        const url = this.buildUrl(table, match);

        const response = await fetch(url, {
            method: 'PATCH',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            this.logService.error(`Supabase UPDATE failed: ${response.status} ${response.statusText}`);
            throw new Error(`Update operation failed: ${response.statusText}`);
        }

        const result = await response.json() as T[];
        return result.length > 0 ? result[0] : null;
    }

    /**
     * DELETE operation (DELETE)
     */
    public async delete(table: string, match: object): Promise<void> {
        // 'match' is used as the query parameters for filtering the delete
        const url = this.buildUrl(table, match);

        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            }
        });

        if (!response.ok && response.status !== 204) { // 204 is successful for DELETE with no return
            this.logService.error(`Supabase DELETE failed: ${response.status} ${response.statusText}`);
            throw new Error(`Delete operation failed: ${response.statusText}`);
        }
    }
}

// Register the Supabase client as a singleton service
registerSingleton(ISupabaseClient, SupabaseClient, InstantiationType.Delayed);
