/*---------------------------------------------------------------------------------------------
 * Project Manager Data Store
 *--------------------------------------------------------------------------------------------*/

import { ProjectItem, Priority } from './projectManagerTypes.js';

export class ProjectManagerDataStore {
	private nextTaskId: number = 1000;
	private nextMilestoneId: number = 2000;
	private nextReferenceId: number = 3000;

	public readonly projectItemsStore: { tasks: ProjectItem[], milestones: ProjectItem[], references: ProjectItem[] } = {
		tasks: [
			{ id: 1001, text: 'Fix navigation bug (#101)', description: 'The user profile dropdown disappears on mobile devices. Needs immediate attention.', priority: 'High', isCompleted: false, dueDate: 'N/A' },
			{ id: 1002, text: 'Write unit tests for checkout', description: 'Cover payment processing and coupon logic with 90% coverage.', priority: 'Medium', isCompleted: false, dueDate: '1 week' },
			{ id: 1003, text: 'Review PR #55', description: 'Check @userA\'s code for performance bottlenecks in the API gateway.', priority: 'Low', isCompleted: true, dueDate: 'Done' },
		],
		milestones: [
			{ id: 2001, text: 'Feature X complete', description: 'Deliver all components of the new user dashboard functionality.', status: 'In Progress', dueDate: 'Nov 1', isCompleted: false },
			{ id: 2002, text: 'Alpha Release', description: 'Stable build ready for internal QA and stress testing.', status: 'Planned', dueDate: 'Dec 15', isCompleted: false },
			{ id: 2003, text: 'Documentation Freeze', description: 'All public documentation must be complete and reviewed.', status: 'Completed', dueDate: 'Oct 1', isCompleted: true }
		],
		references: [
			{ id: 3001, text: 'Design Specs', description: 'Figma link for the entire application UI/UX.', url: '#' },
			{ id: 3002, text: 'API Documentation', description: 'Swagger documentation for the backend endpoints.', url: '#' },
		]
	};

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
