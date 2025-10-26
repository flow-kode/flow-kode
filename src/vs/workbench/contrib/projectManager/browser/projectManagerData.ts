/*---------------------------------------------------------------------------------------------
 * Project Manager Data Store
 *--------------------------------------------------------------------------------------------*/

import { ProjectItem, Priority } from './projectManagerTypes.js';
import { ISupabaseClient } from './supabaseClient.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { ILogService } from '../../../../platform/log/common/log.js';
import { URI } from '../../../../base/common/uri.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';

export class ProjectManagerDataStore {
	private nextTaskId: number = 1000;
	private nextMilestoneId: number = 2000;
	private nextReferenceId: number = 3000;
	private isInitialized: boolean = false;
	private projectId: string | null = null;

	public readonly projectItemsStore: { tasks: ProjectItem[], milestones: ProjectItem[], references: ProjectItem[] } = {
		tasks: [],
		milestones: [],
		references: []
	};

	constructor(
		private readonly supabaseClient: ISupabaseClient,
		private readonly fileService: IFileService,
		private readonly logService: ILogService,
		private readonly workspaceContextService: IWorkspaceContextService
	) { }

	/**
	 * Initialize data from Supabase - called once at startup
	 */
	public async initialize(): Promise<void> {
		if (this.isInitialized) {
			return;
		}

		try {
			// Get project ID from .projo file
			this.projectId = await this.getProjectId();
			if (!this.projectId) {
				this.logService.error('[ProjectManager] Cannot initialize without project ID');
				return;
			}

			this.logService.info(`[ProjectManager] Initializing with project ID: ${this.projectId}`);

			// Fetch all data from Supabase
			await Promise.all([
				this.fetchTasks(),
				this.fetchMilestones(),
				this.fetchReferences()
			]);

			this.isInitialized = true;
			this.logService.info('[ProjectManager] Data initialized successfully');
		} catch (error) {
			this.logService.error('[ProjectManager] Failed to initialize data:', error);
		}
	}

	private async getProjectId(): Promise<string | null> {
		try {
			// Get the current workspace folder dynamically
			const workspace = this.workspaceContextService.getWorkspace();
			if (!workspace || workspace.folders.length === 0) {
				this.logService.error('[ProjectManager] No workspace folder found');
				return null;
			}

			const workspaceFolder = workspace.folders[0];
			const projoUri = URI.joinPath(workspaceFolder.uri, '.projo');

			const fileContent = await this.fileService.readFile(projoUri);
			const contentString = fileContent.value.toString();
			const projoData = JSON.parse(contentString);

			if (!projoData.projectId || typeof projoData.projectId !== 'string') {
				this.logService.error(`[ProjectManager] No valid projectId in .projo file`);
				return null;
			}

			return projoData.projectId;
		} catch (error) {
			this.logService.error('[ProjectManager] Error reading .projo file:', error);
			return null;
		}
	}

	private async fetchTasks(): Promise<void> {
		try {
			const tasks = await this.supabaseClient.select('tasks', {
				project_id: `eq.${this.projectId}`
			});

			if (tasks) {
				this.projectItemsStore.tasks = tasks.map((task: any) => ({
					id: task.id,
					text: task.name,
					description: task.description || '',
					priority: this.mapPriority(task.priority),
					// isCompleted: task.status === 'completed',
					dueDate: task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'
				}));
			}

			this.logService.info(`[ProjectManager] Loaded ${this.projectItemsStore.tasks.length} tasks`);
		} catch (error) {
			this.logService.error('[ProjectManager] Error fetching tasks:', error);
		}
	}

	private async fetchMilestones(): Promise<void> {
		try {
			const milestones = await this.supabaseClient.select('milestones', {
				project_id: `eq.${this.projectId}`
			});

			if (milestones) {
				this.projectItemsStore.milestones = milestones.map((milestone: any) => ({
					id: milestone.id,
					text: milestone.name,
					description: milestone.description || '',
					status: milestone.status || 'Planned',
					// dueDate: milestone.due_date ? new Date(milestone.due_date).toLocaleDateString() : 'N/A',
					// isCompleted: milestone.status === 'completed'
				}));
			}

			this.logService.info(`[ProjectManager] Loaded ${this.projectItemsStore.milestones.length} milestones`);
		} catch (error) {
			this.logService.error('[ProjectManager] Error fetching milestones:', error);
		}
	}

	private async fetchReferences(): Promise<void> {
		try {
			const references = await this.supabaseClient.select('references', {
				project_id: `eq.${this.projectId}`
			});

			if (references) {
				this.projectItemsStore.references = references.map((reference: any) => ({
					id: reference.id,
					text: reference.title,
					description: reference.description || '',
					// url: reference.url || '#'
				}));
			}

			this.logService.info(`[ProjectManager] Loaded ${this.projectItemsStore.references.length} references`);
		} catch (error) {
			this.logService.error('[ProjectManager] Error fetching references:', error);
		}
	}

	private mapPriority(priority: string | null | undefined): Priority {
		if (!priority) {
			return 'N/A';
		}
		const lower = priority.toLowerCase();
		if (lower === 'high') {
			return 'High';
		}
		if (lower === 'medium') {
			return 'Medium';
		}
		if (lower === 'low') {
			return 'Low';
		}
		return 'N/A';
	}

	/**
	 * Custom sorting logic based on item type.
	 */
	public sortItems(items: ProjectItem[], type: 'Task' | 'Milestone' | 'Reference'): ProjectItem[] {
		if (type === 'Reference') {
			return items; // References have no special sorting requirements
		}

		// Clone array to avoid mutating the original store during sort
		const sorted = [...items];

		if (type === 'Task') {
			const priorityOrder: Record<Priority, number> = { 'High': 3, 'Medium': 2, 'Low': 1, 'N/A': 0 };

			sorted.sort((a, b) => {
				// 1. Completed tasks go to the bottom (1 means a goes after b)
				if (a.isCompleted && !b.isCompleted) { return 1; }
				if (!a.isCompleted && b.isCompleted) { return -1; }

				// 2. Sort uncompleted tasks by priority (High > Medium > Low)
				if (!a.isCompleted && !b.isCompleted) {
					const priA = priorityOrder[a.priority ?? 'N/A'];
					const priB = priorityOrder[b.priority ?? 'N/A'];
					if (priA !== priB) {
						return priB - priA; // Higher priority comes first
					}
				}

				return 0;
			});
		}

		if (type === 'Milestone') {
			// Milestones: Completed go to bottom
			sorted.sort((a, b) => {
				if (a.isCompleted && !b.isCompleted) { return 1; }
				if (!a.isCompleted && b.isCompleted) { return -1; }
				return 0;
			});
		}

		return sorted;
	}

	public getNextTaskId(): number {
		return ++this.nextTaskId;
	}

	public getNextMilestoneId(): number {
		return ++this.nextMilestoneId;
	}

	public getNextReferenceId(): number {
		return ++this.nextReferenceId;
	}

	public addTask(task: ProjectItem): void {
		this.projectItemsStore.tasks.push(task);
	}

	public addMilestone(milestone: ProjectItem): void {
		this.projectItemsStore.milestones.push(milestone);
	}

	public addReference(reference: ProjectItem): void {
		this.projectItemsStore.references.push(reference);
	}

	public removeTask(id: number): void {
		const idx = this.projectItemsStore.tasks.findIndex(t => t.id === id);
		if (idx !== -1) {
			this.projectItemsStore.tasks.splice(idx, 1);
		}
	}

	public removeMilestone(id: number): void {
		const idx = this.projectItemsStore.milestones.findIndex(m => m.id === id);
		if (idx !== -1) {
			this.projectItemsStore.milestones.splice(idx, 1);
		}
	}

	public removeReference(id: number): void {
		const idx = this.projectItemsStore.references.findIndex(r => r.id === id);
		if (idx !== -1) {
			this.projectItemsStore.references.splice(idx, 1);
		}
	}
}
