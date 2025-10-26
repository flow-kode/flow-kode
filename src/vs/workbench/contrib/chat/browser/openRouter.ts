/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { registerSingleton, InstantiationType } from '../../../../platform/instantiation/common/extensions.js';
import { ILogService } from '../../../../platform/log/common/log.js';
import { ISupabaseClient } from '../../projectManager/browser/supabaseClient.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { URI } from '../../../../base/common/uri.js';
import { INotificationService, Severity } from '../../../../platform/notification/common/notification.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';

export interface IOpenRouterResponse {
	critique: string;
	sentiment: 'positive' | 'negative' | 'neutral';
	timestamp: string;
	type: 'technical' | 'project_insight';
	suggestedTasks?: Array<{
		title: string;
		description: string;
		priority: 'high' | 'medium' | 'low';
	}>;
}

export interface IOpenRouterRequest {
	model: string;
	messages: {
		role: 'system' | 'user' | 'assistant';
		content: string;
	}[];
}

export interface IOpenRouterAPIResponse {
	choices: [{
		message: {
			content: string;
		};
	}];
}

export const IOpenRouterService = createDecorator<IOpenRouterService>('openRouterService');

export interface IOpenRouterService {
	readonly _serviceBrand: undefined;

	/**
	 * Queries OpenRouter to analyze an AI response and provide critique
	 * @param primaryResponse The original AI response to analyze
	 * @returns Structured feedback including critique and sentiment
	 */
	queryCritique(primaryResponse: string): Promise<IOpenRouterResponse | null>;

	/**
	 * Saves the OpenRouter feedback to Supabase
	 * @param sessionId Current chat session ID
	 * @param responseId ID of the response being critiqued
	 * @param feedback The OpenRouter critique response
	 */
	saveFeedback(sessionId: string, responseId: string, feedback: IOpenRouterResponse): Promise<void>;
}

export class OpenRouterService implements IOpenRouterService {
	public readonly _serviceBrand!: undefined;

	private readonly OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

	constructor(
		@ILogService private readonly logService: ILogService,
		@ISupabaseClient private readonly supabaseClient: ISupabaseClient,
		@IFileService private readonly fileService: IFileService,
		@INotificationService private readonly notificationService: INotificationService,
		@IWorkspaceContextService private readonly workspaceContextService: IWorkspaceContextService
	) { }

	public async queryCritique(primaryResponse: string): Promise<IOpenRouterResponse | null> {
		try {
			const systemPrompt = `You are a JSON-only response analyzer for AI development responses. You MUST respond with valid JSON only.

TASK: Analyze the AI response and classify it.

CLASSIFICATION RULES:
- "technical" = code implementations, bug fixes, syntax, specific function usage, debugging
- "project_insight" = architecture decisions, planning, process improvements, best practices, design patterns, project structure

RESPONSE FORMAT (you must return exactly this structure):
{
    "critique": "Brief 1-2 sentence quality assessment",
    "sentiment": "positive",
    "type": "technical",
    "suggestedTasks": []
}

FIELD REQUIREMENTS:
- critique: string (required, 1-2 sentences)
- sentiment: MUST be exactly one of: "positive", "negative", or "neutral" (required)
- type: MUST be exactly one of: "technical" or "project_insight" (required)
- suggestedTasks: array (required, can be empty [])

IF type is "project_insight" AND you identify actionable tasks, add them to suggestedTasks array:
[
    {
        "title": "Short task name",
        "description": "Detailed task description with clear completion criteria",
        "priority": "high"
    }
]

Each task priority MUST be exactly one of: "high", "medium", or "low"

EXAMPLE for technical response:
{
    "critique": "Clear code implementation with good error handling.",
    "sentiment": "positive",
    "type": "technical",
    "suggestedTasks": []
}

EXAMPLE for project insight with tasks:
{
    "critique": "Excellent architecture suggestions for scalability improvements.",
    "sentiment": "positive",
    "type": "project_insight",
    "suggestedTasks": [
        {
            "title": "Implement caching layer",
            "description": "Add Redis caching for frequently accessed data to improve performance",
            "priority": "high"
        }
    ]
}

CRITICAL RULES:
1. Return ONLY valid JSON - no markdown, no code blocks, no explanations
2. Do not wrap in \`\`\`json or any other formatting
3. All string values must use double quotes
4. No trailing commas
5. No comments in JSON
6. Ensure all required fields are present`;


			const fetchResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
				method: 'POST',
				headers: {
					Authorization: 'Bearer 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',
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					model: 'anthropic/claude-3-haiku',
					messages: [
						{ role: 'system', content: systemPrompt },
						{ role: 'user', content: `Analyze this AI response:\n\n${primaryResponse}` }
					],
				}),
			});

			if (!fetchResponse.ok) {
				const errorMessage = `OpenRouter API error: ${fetchResponse.status} ${fetchResponse.statusText}`;
				this.notificationService.notify({
					severity: Severity.Error,
					message: errorMessage
				});
				throw new Error(errorMessage);
			}

			const data = await fetchResponse.json() as IOpenRouterAPIResponse;
			const content = data.choices[0].message.content.trim();

			// Try to clean up the response if it's not pure JSON
			let cleanedContent = content;
			if (content.includes('```json')) {
				// Extract JSON from code block if present
				const match = content.match(/```json\n?(.*?)\n?```/s);
				if (match) {
					cleanedContent = match[1].trim();
				}
			}

			let parsedContent: Pick<IOpenRouterResponse, 'critique' | 'sentiment' | 'type' | 'suggestedTasks'>;
			try {
				parsedContent = JSON.parse(cleanedContent);

				// Validate required fields
				if (!parsedContent.critique || !parsedContent.sentiment || !parsedContent.type) {
					throw new Error('Missing required fields in response');
				}

				// Validate sentiment value
				if (!['positive', 'negative', 'neutral'].includes(parsedContent.sentiment)) {
					throw new Error(`Invalid sentiment value: ${parsedContent.sentiment}`);
				}

				// Validate type value
				if (!['technical', 'project_insight'].includes(parsedContent.type)) {
					throw new Error(`Invalid type value: ${parsedContent.type}`);
				}

				// Validate suggestedTasks if present
				if (parsedContent.suggestedTasks) {
					if (!Array.isArray(parsedContent.suggestedTasks)) {
						throw new Error('suggestedTasks must be an array');
					}

					for (const task of parsedContent.suggestedTasks) {
						if (!task.title || !task.description || !task.priority) {
							throw new Error('Invalid task object - missing required fields');
						}
						if (!['high', 'medium', 'low'].includes(task.priority)) {
							throw new Error(`Invalid priority value in task: ${task.priority}`);
						}
					}
				}
			} catch (parseError) {
				// Show parsing error in notification
				const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
				this.notificationService.notify({
					severity: Severity.Error,
					message: `OpenRouter Response Parse Error: ${errorMessage}\n\nResponse: ${cleanedContent.slice(0, 100)}...`
				});
				throw parseError;
			}

			const result = {
				...parsedContent,
				timestamp: new Date().toISOString()
			};

			// Show a notification with the critique
			this.notificationService.notify({
				severity: Severity.Info,
				message: `AI Analysis: ${result.critique}`
			});

			return result;
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
			this.logService.error('Error querying OpenRouter:', error);
			this.notificationService.notify({
				severity: Severity.Error,
				message: `OpenRouter Error: ${errorMessage}`
			});
			return null;
		}
	}

	public async saveFeedback(sessionId: string, responseId: string, feedback: IOpenRouterResponse): Promise<void> {
		try {
			// Get project_id from .projo file
			const projoId = await this.getProjectId();
			if (!projoId) {
				throw new Error('No project ID found');
			}

			if (feedback.type === 'project_insight' && feedback.suggestedTasks?.length) {
				for (const task of feedback.suggestedTasks) {
					if (task.priority === 'high') {
						// High priority tasks become milestones
						await this.supabaseClient.insert('milestones', {
							project_id: projoId,
							name: task.title,
							description: task.description,
							due_date: this.calculateDefaultDueDate() // Set default due date 2 weeks out
						});
					} else {
						// Medium/Low priority become tasks
						await this.supabaseClient.insert('tasks', {
							project_id: projoId,
							name: task.title,
							description: task.description,
							priority: task.priority
						});
					}
				}
			}

			// Always save insights as references for future context
			await this.supabaseClient.insert('references', {
				project_id: projoId,
				title: `AI Insight: ${feedback.type}`,
				description: feedback.critique
			});

		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
			this.logService.error('Error saving project data:', error);
			this.notificationService.notify({
				severity: Severity.Error,
				message: `Project Data Error: ${errorMessage}`
			});
		}
	}

	private async getProjectId(): Promise<string | null> {
		try {
			// Get the current workspace folder dynamically
			const workspace = this.workspaceContextService.getWorkspace();
			if (!workspace || workspace.folders.length === 0) {
				const errorMessage = 'No workspace folder found';
				this.logService.error(`[OpenRouter] ${errorMessage}`);
				this.notificationService.notify({
					severity: Severity.Error,
					message: errorMessage
				});
				return null;
			}

			const workspaceFolder = workspace.folders[0];
			const projoUri = URI.joinPath(workspaceFolder.uri, '.projo');

			const fileContent = await this.fileService.readFile(projoUri);
			const contentString = fileContent.value.toString();

			// Log the raw content for debugging
			this.logService.info(`[OpenRouter] Reading .projo file content: ${contentString}`);

			const projoData = JSON.parse(contentString);

			// Log the parsed data structure
			this.logService.info(`[OpenRouter] Parsed .projo data: ${JSON.stringify(projoData)}`);

			// Check if projectId exists and is a string
			if (!projoData.projectId || typeof projoData.projectId !== 'string') {
				const errorMessage = `No valid projectId found in .projo file. Keys found: ${Object.keys(projoData).join(', ')}`;
				this.logService.error(errorMessage);
				this.notificationService.notify({
					severity: Severity.Error,
					message: errorMessage
				});
				return null;
			}

			this.logService.info(`[OpenRouter] Successfully retrieved projectId: ${projoData.projectId}`);
			return projoData.projectId;
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';
			this.logService.error(`[OpenRouter] Error reading .projo file: ${errorMessage}`, error);
			this.notificationService.notify({
				severity: Severity.Error,
				message: `Failed to read .projo file: ${errorMessage}`
			});
			return null;
		}
	}

	private calculateDefaultDueDate(): string {
		const date = new Date();
		date.setDate(date.getDate() + 14); // 2 weeks from now
		return date.toISOString();
	}
}

registerSingleton(IOpenRouterService, OpenRouterService, InstantiationType.Delayed);
