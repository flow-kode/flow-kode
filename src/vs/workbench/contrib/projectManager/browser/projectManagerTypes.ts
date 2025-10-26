/*---------------------------------------------------------------------------------------------
 * Types and Constants for Project Manager
 *--------------------------------------------------------------------------------------------*/

// --- Priority and Status Types ---
export type Priority = 'High' | 'Medium' | 'Low' | 'N/A';
export const PRIORITY_OPTIONS: Priority[] = ['High', 'Medium', 'Low'];
export const MILESTONE_STATUS_OPTIONS = ['Planned', 'In Progress', 'Completed', 'On Hold'];

export interface ProjectItem {
	text: string;
	description: string;
	url?: string;
	status?: string; // Used for Milestones/References status
	priority?: Priority; // Field for Tasks
	isCompleted?: boolean;
	dueDate?: string;
	id?: number;
}

// Define the colors for completion status and new PRIORITY DOT colors
export const COLOR_COMPLETED = 'var(--vscode-gitDecoration-addedResourceForeground)'; // Greenish color

// Updated Priority Colors (Red, Yellow, Green)
export const PRIORITY_COLOR: Record<Priority, string> = {
	'High': 'var(--vscode-errorForeground)',                          // Red
	'Medium': 'var(--vscode-notificationsWarningIcon-foreground)',    // Yellow/Warning
	'Low': 'var(--vscode-gitDecoration-addedResourceForeground)',     // Green
	'N/A': 'transparent'
};

// Milestone Status Colors
export const MILESTONE_STATUS_COLOR: Record<string, string> = {
	'Completed': 'var(--vscode-gitDecoration-addedResourceForeground)',
	'In Progress': 'var(--vscode-notificationsWarningIcon-foreground)',
	'Planned': 'transparent',
	'On Hold': 'transparent',
	'New': 'transparent'
};
