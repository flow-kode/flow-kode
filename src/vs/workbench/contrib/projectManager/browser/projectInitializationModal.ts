import * as nls from '../../../../nls.js';
import * as DOM from '../../../../base/browser/dom.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { URI } from '../../../../base/common/uri.js';
import { VSBuffer } from '../../../../base/common/buffer.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { Emitter, Event } from '../../../../base/common/event.js';
import { Codicon } from '../../../../base/common/codicons.js';
import { ThemeIcon } from '../../../../base/common/themables.js';
import { generateUuid } from './uuid.js';
import { ISupabaseClient } from './supabaseClient.js';

const $ = DOM.$;

interface ChatMessage {
	role: 'assistant' | 'user';
	content: string;
	timestamp: Date;
}

interface ProjectContext {
	// ... existing properties
	projectName?: string;
	projectType?: string;
	description?: string;
	techStack?: string[];
	teamSize?: string;
	timeline?: string;
	// New property for the UUID
	projectId?: string;
}

export class ProjectInitializationModal extends Disposable {
	private modalElement: HTMLElement | undefined;
	private chatContainer: HTMLElement | undefined;
	private inputField: HTMLInputElement | undefined;
	private sendButton: HTMLButtonElement | undefined;
	private skipButton: HTMLButtonElement | undefined;
	private finishButton: HTMLButtonElement | undefined;

	private chatMessages: ChatMessage[] = [];
	private projectContext: ProjectContext = {};
	private currentStep: number = 0;

	private readonly _onComplete = this._register(new Emitter<ProjectContext>());
	public readonly onComplete: Event<ProjectContext> = this._onComplete.event;

	private readonly _onCancel = this._register(new Emitter<void>());
	public readonly onCancel: Event<void> = this._onCancel.event;

	private readonly conversationFlow = [
		{
			question: "Hi! I'm here to help you set up your project. Can you give me a summary of this project?",
			contextKey: 'projectName' as keyof ProjectContext,
			optional: false
		},
		{
			question: "Great! What type of project format is this? (e.g., web app, mobile app, library, data science, etc.)",
			contextKey: 'projectType' as keyof ProjectContext,
			optional: true
		},
		{
			question: "Could you briefly describe what impact this project aims to accomplish?",
			contextKey: 'description' as keyof ProjectContext,
			optional: true
		},
		{
			question: "What technologies or frameworks will you be using? (e.g., React, Python, Node.js, etc.)",
			contextKey: 'techStack' as keyof ProjectContext,
			optional: true,
			isArray: true
		},
		{
			question: "How many people will be working on this project?",
			contextKey: 'teamSize' as keyof ProjectContext,
			optional: true
		},
		{
			question: "What's your expected timeline or any important milestones?",
			contextKey: 'timeline' as keyof ProjectContext,
			optional: true
		}
	];

	constructor(
		private readonly container: HTMLElement,
		@IFileService private readonly fileService: IFileService,
		@IWorkspaceContextService private readonly workspaceContextService: IWorkspaceContextService,
		@IHostService private readonly hostService: IHostService,
		@ISupabaseClient private readonly supabaseClient: ISupabaseClient
	) {
		super();
		this.render();
		this.startConversation();
	}

	private render(): void {
		// Create modal overlay
		this.modalElement = DOM.append(this.container, $('.project-init-modal-overlay'));
		this.modalElement.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            background-color: rgba(0, 0, 0, 0.75) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            z-index: 999999 !important;
            animation: fadeIn 0.2s ease-in-out;
        `;

		// Create modal dialog
		const modalDialog = DOM.append(this.modalElement, $('.project-init-modal-dialog'));
		modalDialog.style.cssText = `
            background-color: var(--vscode-editor-background, #1e1e1e) !important;
            border: 1px solid var(--vscode-widget-border, #454545) !important;
            border-radius: 8px;
            width: 90%;
            max-width: 600px;
            max-height: 80vh;
            display: flex;
            flex-direction: column;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5) !important;
            animation: slideUp 0.3s ease-out;
            position: relative;
            z-index: 1000000;
            font-family: var(--vscode-font-family, 'Inter', sans-serif);
            overflow: hidden; /* FIX: Clips the internal content to the border-radius */
        `;

		// Header
		const header = DOM.append(modalDialog, $('.modal-header'));
		header.style.cssText = `
            padding: 20px 24px;
            border-bottom: 1px solid var(--vscode-widget-border, #454545);
            display: flex;
            align-items: center;
            justify-content: space-between;
            background-color: var(--vscode-editor-background, #1e1e1e); /* Ensure background is set */
        `;

		const headerTitle = DOM.append(header, $('h2', {}, 'Initialize New Project'));
		headerTitle.style.cssText = 'margin: 0; font-size: 16px; font-weight: 600; color: var(--vscode-foreground, #cccccc);';

		// Use codicon for close button
		const closeButton = DOM.append(header, $('button.close-button.codicon'));
		closeButton.classList.add(...ThemeIcon.asClassNameArray(Codicon.close));
		closeButton.title = 'Close';
		closeButton.style.cssText = `
            background: transparent;
            border: none;
            color: var(--vscode-foreground, #cccccc);
            font-size: 20px;
            cursor: pointer;
            padding: 4px;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 4px;
            opacity: 0.7;
        `;
		closeButton.onmouseover = () => closeButton.style.opacity = '1';
		closeButton.onmouseout = () => closeButton.style.opacity = '0.7';
		closeButton.onclick = () => this.cancel();

		// Chat container
		this.chatContainer = DOM.append(modalDialog, $('.chat-container'));
		this.chatContainer.style.cssText = `
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            background-color: var(--vscode-editor-background, #1e1e1e); /* Ensure background is set */
        `;

		// Input area
		const inputArea = DOM.append(modalDialog, $('.input-area'));
		inputArea.style.cssText = `
            padding: 16px 24px;
            border-top: 1px solid var(--vscode-widget-border, #454545);
            display: flex;
            gap: 8px;
            align-items: center;
            background-color: var(--vscode-editor-background, #1e1e1e); /* Ensure background is set */
        `;

		this.inputField = DOM.append(inputArea, $('input.chat-input')) as HTMLInputElement;
		this.inputField.placeholder = nls.localize('projectInit.inputPlaceholder', 'Type your response...');
		this.inputField.style.cssText = `
            flex: 1;
            padding: 10px 12px;
            background-color: var(--vscode-input-background, #3c3c3c);
            color: var(--vscode-input-foreground, #cccccc);
            border: 1px solid var(--vscode-input-border, #454545);
            border-radius: 4px;
            font-size: 13px;
            font-weight: 400;
            outline: none;
        `;
		this.inputField.onfocus = () => {
			this.inputField!.style.borderColor = 'var(--vscode-focusBorder, #007acc)';
		};
		this.inputField.onblur = () => {
			this.inputField!.style.borderColor = 'var(--vscode-input-border, #454545)';
		};
		this.inputField.onkeydown = (e) => {
			if (e.key === 'Enter' && !e.shiftKey) {
				e.preventDefault();
				this.sendMessage();
			}
		};

		// Skip button
		this.skipButton = DOM.append(inputArea, $('button.skip-button', {}, 'Skip')) as HTMLButtonElement;
		this.skipButton.style.cssText = `
            padding: 10px 16px;
            background-color: transparent;
            color: var(--vscode-button-secondaryForeground, #cccccc);
            border: 1px solid var(--vscode-button-border, #454545);
            border-radius: 4px;
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
        `;
		this.skipButton.onclick = () => this.skipQuestion();

		// Send button
		this.sendButton = DOM.append(inputArea, $('button.send-button', {}, 'Send')) as HTMLButtonElement;
		this.sendButton.style.cssText = `
            padding: 10px 16px;
            background-color: var(--vscode-gitDecoration-addedResourceForeground, #306844);
            color: var(--vscode-button-foreground, #ffffff);
            border: none;
            border-radius: 4px;
            font-size: 13px;
            font-family: var(--vscode-font-family);
            font-weight: 500;
            cursor: pointer;
        `;
		this.sendButton.onclick = () => this.sendMessage();

		// Finish button (hidden initially)
		this.finishButton = DOM.append(inputArea, $('button.finish-button', {}, 'Finish Setup')) as HTMLButtonElement;
		this.finishButton.style.cssText = `
            padding: 10px 16px;
            background-color: var(--vscode-gitDecoration-addedResourceForeground, #306844);
            color: var(--vscode-button-foreground, #ffffff);
            border: none;
            border-radius: 4px;
            font-size: 13px;
            font-family: var(--vscode-font-family);
            font-weight: 500;
            cursor: pointer;
            display: none;
        `;
		this.finishButton.onclick = () => this.finish();

		// Add CSS animations
		const style = DOM.append(document.head, $('style'));
		style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideUp {
                from { transform: translateY(20px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            @keyframes slideInLeft {
                from { transform: translateX(-20px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideInRight {
                from { transform: translateX(20px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
	}

	private startConversation(): void {
		// Add initial greeting
		const greeting: ChatMessage = {
			role: 'assistant',
			content: 'Welcome! Let\'s set up your project together. I\'ll ask you a few questions to better understand your needs.',
			timestamp: new Date()
		};
		this.chatMessages.push(greeting);
		this.renderMessage(greeting);

		// Small delay before first question
		setTimeout(() => {
			this.askNextQuestion();
		}, 800);
	}

	private askNextQuestion(): void {
		if (this.currentStep >= this.conversationFlow.length) {
			this.completeConversation();
			return;
		}

		const step = this.conversationFlow[this.currentStep];
		const message: ChatMessage = {
			role: 'assistant',
			content: step.question,
			timestamp: new Date()
		};
		this.chatMessages.push(message);
		this.renderMessage(message);

		// Show/hide skip button based on whether question is optional
		if (this.skipButton) {
			this.skipButton.style.display = step.optional ? 'block' : 'none';
		}
	}

	private renderMessage(message: ChatMessage): void {
		if (!this.chatContainer) {
			return;
		}

		const messageElement = DOM.append(this.chatContainer, $('.chat-message'));
		messageElement.style.cssText = `
            display: flex;
            gap: 12px;
            animation: ${message.role === 'assistant' ? 'slideInLeft' : 'slideInRight'} 0.3s ease-out;
            align-self: ${message.role === 'assistant' ? 'flex-start' : 'flex-end'};
            max-width: 80%;
        `;

		// Avatar (Updated to use Codicons instead of emojis and improved aesthetics)
		const avatar = DOM.append(messageElement, $('.message-avatar'));

		// Use Codicons based on the role
		const icon = message.role === 'assistant' ? Codicon.robot : Codicon.person;
		avatar.classList.add(...ThemeIcon.asClassNameArray(icon));

		avatar.style.cssText = `
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            order: ${message.role === 'assistant' ? '0' : '1'};
            /* Background and Foreground for a clean, themed circle avatar */
            background-color: ${message.role === 'assistant' ? 'var(--vscode-editorWidget-border, #454545)' : 'var(--vscode-list-activeSelectionBackground, #007acc)'};
            color: ${message.role === 'assistant' ? 'var(--vscode-foreground, #cccccc)' : 'var(--vscode-list-activeSelectionForeground, #ffffff)'};
            font-size: 16px; /* Size appropriate for Codicon */
        `;

		// Message content
		const messageContent = DOM.append(messageElement, $('.message-content'));
		messageContent.textContent = message.content;
		messageContent.style.cssText = `
            padding: 12px 16px;
            border-radius: 12px;
            background-color: ${message.role === 'assistant'
				? 'var(--vscode-editorWidget-background, #252526)'
				: 'var(--vscode-gitDecoration-addedResourceForeground, #306844)'};
            color: ${message.role === 'assistant'
				? 'var(--vscode-foreground, #cccccc)'
				: 'var(--vscode-button-foreground, #ffffff)'};
            font-size: 13px;
            font-weight: 400; /* Ensuring message text is normal weight */
            line-height: 1.5;
            word-wrap: break-word;
        `;

		// Scroll to bottom
		this.chatContainer!.scrollTop = this.chatContainer!.scrollHeight;
	}

	private sendMessage(): void {
		if (!this.inputField || !this.inputField.value.trim()) {
			return;
		}

		const userResponse = this.inputField.value.trim();

		// Add user message to chat
		const userMessage: ChatMessage = {
			role: 'user',
			content: userResponse,
			timestamp: new Date()
		};
		this.chatMessages.push(userMessage);
		this.renderMessage(userMessage);

		// Save the response to project context
		const step = this.conversationFlow[this.currentStep];
		if (step.isArray) {
			// Parse comma-separated values for arrays (like tech stack)
			this.projectContext[step.contextKey] = userResponse.split(',').map(item => item.trim()) as any;
		} else {
			this.projectContext[step.contextKey] = userResponse as any;
		}

		// Clear input
		this.inputField.value = '';

		// Move to next question
		this.currentStep++;
		setTimeout(() => {
			this.askNextQuestion();
		}, 500);
	}

	private skipQuestion(): void {
		// Move to next question without saving
		this.currentStep++;
		setTimeout(() => {
			this.askNextQuestion();
		}, 300);
	}

	private completeConversation(): void {
		// Show completion message
		const completionMessage: ChatMessage = {
			role: 'assistant',
			content: `Perfect! I have all the information I need. Click "Finish Setup" to create your project with:
• Project Name: ${this.projectContext.projectName || 'Not specified'}
• Type: ${this.projectContext.projectType || 'Not specified'}
• Description: ${this.projectContext.description || 'Not specified'}`,
			timestamp: new Date()
		};
		this.chatMessages.push(completionMessage);
		this.renderMessage(completionMessage);

		// Hide input controls and show finish button
		if (this.inputField) {
			this.inputField.style.display = 'none';
		}
		if (this.sendButton) {
			this.sendButton.style.display = 'none';
		}
		if (this.skipButton) {
			this.skipButton.style.display = 'none';
		}
		if (this.finishButton) {
			this.finishButton.style.display = 'block';
		}
	}

	private async finish(): Promise<void> {
		const workspace = this.workspaceContextService.getWorkspace();
		if (!workspace || workspace.folders.length === 0) {
			this.cancel();
			return;
		}

		const workspaceFolder = workspace.folders[0];

		try {
			// 1. Generate UUID client-side
			const newProjectId = generateUuid();
			this.projectContext.projectId = newProjectId; // Store it in the context

			// 2. Create project data for Supabase
			const projectData = {
				// id: newProjectId, // Using the UUID as the project ID
				name: workspaceFolder.name,
				// type: this.projectContext.projectType,
				description: this.projectContext.description,
				// created_at: new Date().toISOString(),
				// updated_at: new Date().toISOString()
			};

			// 3. Insert into Supabase
			// await this.supabaseClient.select('projects');
			await this.supabaseClient.insert('projects', projectData);

			// 4. Create/Update .projo file with gathered context and UUID
			const projoUri = URI.joinPath(workspaceFolder.uri, '.projo');

			// First check if we can write to the directory
			try {
				await this.fileService.stat(workspaceFolder.uri);
			} catch (error) {
				throw new Error(`Cannot access workspace folder: ${error.message}`);
			}

			// .projo file content
			const projoContent = {
				projectId: newProjectId,
				name: this.projectContext.projectName || workspaceFolder.name,
				version: '1.0.0',
				type: this.projectContext.projectType,
				description: this.projectContext.description,
				techStack: this.projectContext.techStack || [],
				teamSize: this.projectContext.teamSize,
				timeline: this.projectContext.timeline,
				createdAt: new Date().toISOString(),
				tasks: [],
				milestones: [],
				references: []
			};

			// Attempt to write the file with error checking
			try {
				await this.fileService.writeFile(
					projoUri,
					VSBuffer.fromString(JSON.stringify(projoContent, null, 2))
				);

				// Verify file was created successfully
				const stat = await this.fileService.resolve(projoUri);
				if (!stat || !stat.size) {
					throw new Error('Failed to verify .projo file creation');
				}

				// Fire complete event with context only if file write was successful
				this._onComplete.fire(this.projectContext);

				// Close modal and reload
				this.close();
				await this.hostService.reload();
			} catch (writeError) {
				throw new Error(`Failed to write .projo file: ${writeError.message}`);
			}

		} catch (error) {
			console.error('Failed to complete project setup:', error);

			// Determine a user-friendly error message
			let errorContent = 'Sorry, an error occurred during project setup.';
			if (error.message.includes('Cannot access workspace folder')) {
				errorContent = 'Unable to access the workspace folder. Please make sure you have the necessary permissions.';
			} else if (error.message.includes('Failed to write .projo file')) {
				errorContent = 'Unable to create the project file. Please check your workspace permissions and try again.';
			} else if (error instanceof Error) {
				errorContent = `Error during setup: ${error.message}`;
			}

			// Show error message in chat
			const errorMessage: ChatMessage = {
				role: 'assistant',
				content: errorContent,
				timestamp: new Date()
			};
			this.chatMessages.push(errorMessage);
			this.renderMessage(errorMessage);
		}
	}

	private cancel(): void {
		this._onCancel.fire();
		this.close();
	}

	private close(): void {
		if (this.modalElement) {
			this.modalElement.remove();
			this.modalElement = undefined;
		}
		this.dispose();
	}

	public show(): void {
		if (this.inputField) {
			this.inputField.focus();
		}
	}
}
