import * as nls from '../../../../nls.js';
import * as DOM from '../../../../base/browser/dom.js';

import { ViewPane } from '../../../browser/parts/views/viewPane.js';
import { IViewletViewOptions } from '../../../browser/parts/views/viewsViewlet.js';

import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { IOpenerService } from '../../../../platform/opener/common/opener.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { IKeybindingService } from '../../../../platform/keybinding/common/keybinding.js';
import { IContextMenuService } from '../../../../platform/contextview/browser/contextView.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { IViewDescriptorService } from '../../../common/views.js';
import { IHoverService } from '../../../../platform/hover/browser/hover.js';

import { IEditorGroupsService } from '../../../services/editor/common/editorGroupsService.js';
import { IContextKeyService } from '../../../../platform/contextkey/common/contextkey.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IWorkingCopyService } from '../../../services/workingCopy/common/workingCopyService.js';
import { IFilesConfigurationService } from '../../../services/filesConfiguration/common/filesConfigurationService.js';
import { ILocalizedString } from '../../../../platform/action/common/action.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';
import { URI } from '../../../../base/common/uri.js';
import { Codicon } from '../../../../base/common/codicons.js';
import { ThemeIcon } from '../../../../base/common/themables.js';
import { ICommandService } from '../../../../platform/commands/common/commands.js';
import { ProjectInitializationModal } from './projectInitializationModal.js';
import { ProjectItem, Priority, PRIORITY_OPTIONS, MILESTONE_STATUS_OPTIONS, COLOR_COMPLETED, PRIORITY_COLOR, MILESTONE_STATUS_COLOR } from './projectManagerTypes.js';
import { ProjectManagerDataStore } from './projectManagerData.js';

// --- Imports for Scrollable Content ---
import { ScrollableElement } from '../../../../base/browser/ui/scrollbar/scrollableElement.js';
import { ScrollbarVisibility } from '../../../../base/common/scrollable.js';

const $ = DOM.$;

export class ProjectsView extends ViewPane {
    public static readonly ID = 'workbench.view.flowkodeProjects';
    static readonly NAME: ILocalizedString = nls.localize2({ key: 'projects', comment: ['Open is an adjective'] }, "Project Manager");

    private scrollableContent: ScrollableElement | undefined;
    private contentContainer: HTMLElement | undefined;
    private rootContainer: HTMLElement | undefined;

    private dataStore: ProjectManagerDataStore;

    private hasProjoFile: boolean = false;
    private isWorkspaceOpen: boolean = false;
    private projoWatcherInterval: number | undefined;

    // Tracks which section is currently in delete mode
    private deleteModeState: Record<string, boolean> = {};

    constructor(
        options: IViewletViewOptions,
        @IInstantiationService instantiationService: IInstantiationService,
        @IViewDescriptorService viewDescriptorService: IViewDescriptorService,
        @IContextMenuService contextMenuService: IContextMenuService,
        @IEditorGroupsService editorGroupService: IEditorGroupsService,
        @IConfigurationService configurationService: IConfigurationService,
        @IKeybindingService keybindingService: IKeybindingService,
        @IContextKeyService contextKeyService: IContextKeyService,
        @IThemeService themeService: IThemeService,
        @ITelemetryService telemetryService: ITelemetryService,
        @IHoverService hoverService: IHoverService,
        @IWorkingCopyService workingCopyService: IWorkingCopyService,
        @IFilesConfigurationService filesConfigurationService: IFilesConfigurationService,
        @IOpenerService openerService: IOpenerService,
        @IFileService private readonly fileService: IFileService,
        @IWorkspaceContextService private readonly workspaceContextService: IWorkspaceContextService,
        @ICommandService private readonly commandService: ICommandService
    ) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
        this.dataStore = new ProjectManagerDataStore();
    }

    protected override renderBody(container: HTMLElement): void {
        super.renderBody(container);
        this.rootContainer = container;
        container.classList.add('flowkode-projects-root');
        container.style.height = '100%'; // Ensure the root container takes full height

        // Check for workspace and .projo file
        this.checkProjoFile().then(() => {
            this.renderContent(container);
        });
    }

    private async checkProjoFile(): Promise<void> {
        const workspace = this.workspaceContextService.getWorkspace();
        this.isWorkspaceOpen = workspace && workspace.folders.length > 0;

        if (!this.isWorkspaceOpen) {
            this.hasProjoFile = false;
            // Stop watching if the workspace is closed
            if (this.projoWatcherInterval !== undefined) {
                clearInterval(this.projoWatcherInterval);
                this.projoWatcherInterval = undefined;
            }
            return;
        }

        // Check for .projo file in the root of the workspace
        try {
            const workspaceFolder = workspace.folders[0];
            const projoUri = URI.joinPath(workspaceFolder.uri, '.projo');
            console.log('Checking for .projo file at:', projoUri.toString());
            const stat = await this.fileService.resolve(projoUri);
            this.hasProjoFile = !!stat;
            console.log('.projo file found:', this.hasProjoFile);

            if (this.hasProjoFile && this.projoWatcherInterval !== undefined) {
                clearInterval(this.projoWatcherInterval);
                this.projoWatcherInterval = undefined;
                this.reRenderView();
            }

        } catch (error) {
            console.log('.projo file not found, error:', error);
            this.hasProjoFile = false;
        }
    }

    private reRenderView(): void {
        if (this.rootContainer) {
            // Dispose old scrollable element if it exists
            if (this.scrollableContent) {
                this.scrollableContent.dispose();
                this.scrollableContent = undefined;
            }
            // Clear and re-render using stored container reference
            this.rootContainer.innerHTML = '';
            this.renderContent(this.rootContainer);
        }
    }

    private renderContent(container: HTMLElement): void {
        // If no workspace is open or no .projo file exists, show empty state
        if (!this.isWorkspaceOpen || !this.hasProjoFile) {
            this.renderEmptyState(container);
            return;
        }

        // Render normal project view
        this.renderProjectView(container);
    }

    private renderEmptyState(container: HTMLElement): void {
        const emptyStateContainer = DOM.append(container, $('.flowkode-projects-empty-state'));
        emptyStateContainer.style.cssText = 'display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 20px; text-align: center;';

        // Use codicon instead of emoji
        const icon = DOM.append(emptyStateContainer, $('span.empty-state-icon.codicon'));
        icon.classList.add(...ThemeIcon.asClassNameArray(Codicon.folder));
        icon.style.cssText = 'font-size: 48px; margin-bottom: 16px; color: var(--vscode-foreground, #cccccc);';

        const message = DOM.append(emptyStateContainer, $('.empty-state-message'));
        if (!this.isWorkspaceOpen) {
            message.textContent = 'No folder or project open';
            message.style.cssText = 'font-size: 14px; font-family: var(--vscode-font-family); color: var(--vscode-descriptionForeground); margin-bottom: 16px;';

            const actionButton = DOM.append(emptyStateContainer, $('button.monaco-button'));
            actionButton.textContent = 'Open Folder';
            actionButton.style.cssText = 'background-color: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 6px 14px; font-size: 13px; font-family: var(--vscode-font-family); border-radius: 2px; cursor: pointer;';
            actionButton.onclick = () => {
                // Trigger open folder command
                this.commandService.executeCommand('workbench.action.files.openFolder');
            };
        } else {
            message.textContent = 'No .projo file found in workspace';
            message.style.cssText = 'font-size: 14px; font-family: var(--vscode-font-family); color: var(--vscode-descriptionForeground); margin-bottom: 16px;';

            const actionButton = DOM.append(emptyStateContainer, $('button.monaco-button'));
            actionButton.textContent = 'Initialize Project';
            actionButton.style.cssText = 'background-color: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 6px 14px; font-size: 13px; font-family: var(--vscode-font-family); border-radius: 2px; cursor: pointer;';
            actionButton.onclick = () => {
                this.initializeProject();
            };
        }
    }

    private renderProjectView(container: HTMLElement): void {

        // 1. Setup Scrollable Element
        this.contentContainer = $('.flowkode-projects-scroll-content');
        this.contentContainer.style.position = 'relative';

        this.contentContainer.style.paddingRight = '8px';

        this.scrollableContent = this._register(new ScrollableElement(this.contentContainer, {
            horizontal: ScrollbarVisibility.Hidden,
            vertical: ScrollbarVisibility.Auto,
            useShadows: true,
            handleMouseWheel: true
        }));

        const scrollableNode = this.scrollableContent.getDomNode();
        scrollableNode.style.width = '100%';
        scrollableNode.style.height = '100%'; // Must take full height of its container
        DOM.append(container, scrollableNode);

        // Register scroll handler to move content when scrollbar is used
        this._register(this.scrollableContent.onScroll(e => {
            this.contentContainer!.style.transform = `translateY(-${e.scrollTop}px)`;
        }));

        // 2. Full Header/Title Area
        const header = DOM.append(this.contentContainer, $('.flowkode-projects-header-scrolling'));
        header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-bottom: 1px solid var(--vscode-editorGroup-border); margin-bottom: 10px;';

        const titleElement = DOM.append(header, $('h2.title', {}, 'Current Project'));
        titleElement.style.cssText = 'font-size: 15px; font-weight: 700; margin: 0; flex-grow: 1; margin-right: 10px;';

        const jamBtn = DOM.append(header, $('button.monaco-button.jam-project'));
        jamBtn.textContent = nls.localize('flowkode.projects.jam', 'Jam');
        jamBtn.style.cssText = 'background-color: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 3px 12px; font-size: 13px; font-weight: 500; border-radius: 999px;';
        jamBtn.onclick = () => this.jamProject();

        // 3. Subcomponents (Tasks, Milestones, References)
        const sectionsWrapper = DOM.append(this.contentContainer, $('.flowkode-projects-sections-wrapper'));
        sectionsWrapper.style.padding = '0 10px';

        this.renderMilestonesSection(sectionsWrapper, 'Current Tasks', 'flowkode-tasks-section', this.dataStore.projectItemsStore.tasks);
        this.renderMilestonesSection(sectionsWrapper, 'Milestones', 'flowkode-milestones-section', this.dataStore.projectItemsStore.milestones);
        this.renderMilestonesSection(sectionsWrapper, 'References', 'flowkode-references-section', this.dataStore.projectItemsStore.references);

        this.contentContainer.style.paddingBottom = '15px';

        // Update scroll dimensions after all content is rendered
        // Use setTimeout to ensure DOM is fully laid out
        setTimeout(() => {
            if (this.scrollableContent && this.contentContainer) {
                const scrollableNode = this.scrollableContent.getDomNode();
                const containerHeight = container.clientHeight || scrollableNode.clientHeight;
                const containerWidth = container.clientWidth || scrollableNode.clientWidth;

                // Call layoutBody to properly initialize scroll dimensions
                this.layoutBody(containerHeight, containerWidth);

                console.log('Scroll initialized - height:', containerHeight, 'width:', containerWidth);
            }
        }, 0);
    }

    private async initializeProject(): Promise<void> {
        // Show the chatbot modal for project initialization
        const modalContainer = document.body;
        const modal = this.instantiationService.createInstance(ProjectInitializationModal, modalContainer);

        // Register event handlers
        this._register(modal.onComplete(async (context) => {
            console.log('Project initialized with context:', context);

            // Wait for file system to update
            await new Promise(resolve => setTimeout(resolve, 300));

            // Force refresh by checking file again
            const oldHasProjoFile = this.hasProjoFile;
            await this.checkProjoFile();
            console.log('After checkProjoFile - hasProjoFile:', this.hasProjoFile, 'was:', oldHasProjoFile);

            // Force re-render if file was created
            if (!oldHasProjoFile && this.hasProjoFile) {
                console.log('Forcing view re-render after .projo creation');
                this.reRenderView();
            } else if (!this.hasProjoFile) {
                console.warn('View not updated - .projo file still not found!');
            }
        }));

        this._register(modal.onCancel(() => {
            console.log('Project initialization cancelled');
        }));

        modal.show();
    }

    // Placeholder function for 'Jam' button
    private jamProject(): void {
        console.log("Project Jam Initiated: Starting collaborative session or focused work.");
    }

    /**
     * Custom sorting logic based on item type.
     * @param items The array of project items to sort.
     * @param type The type of items being sorted.
     * @returns A new sorted array.
     */
    /**
     * Clears the list for a section, re-sorts the data, and re-renders the items.
     * This is used after any update (priority/status change) or deletion to maintain order.
     */
    private refreshSectionList(sectionTitle: string): void {
        const storeKey = sectionTitle === 'Current Tasks' ? 'tasks' :
            sectionTitle === 'Milestones' ? 'milestones' :
                'references' as 'tasks' | 'milestones' | 'references';

        const sectionType = sectionTitle === 'Current Tasks' ? 'Task' :
            (sectionTitle === 'Milestones' ? 'Milestone' : 'Reference') as 'Task' | 'Milestone' | 'Reference';

        const sectionElement = this.contentContainer?.querySelector(`.flowkode-${storeKey}-section`) as HTMLElement;
        if (!sectionElement) { return; }

        const list = sectionElement.querySelector('.section-list') as HTMLUListElement;
        DOM.clearNode(list);

        const sortedItems = this.dataStore.sortItems(this.dataStore.projectItemsStore[storeKey], sectionType);

        const currentRenderer = sectionType === 'Task' ? this.renderNewTaskItem.bind(this) : this.renderNewMilestoneItem.bind(this);

        sortedItems.forEach(item => currentRenderer(list, item));

        // Ensure scrolling is updated after content change
        this.layoutBody(this.scrollableContent?.getDomNode().clientHeight || 0, this.scrollableContent?.getDomNode().clientWidth || 0);
    }

    /**
     * Adds a new item to the store and then refreshes the section list.
     */
    private addNewItem(sectionTitle: string): void {
        let newItem: ProjectItem;
        let storeKey: 'tasks' | 'milestones' | 'references';

        if (sectionTitle === 'Current Tasks') {
            storeKey = 'tasks';
            newItem = {
                id: this.dataStore.getNextTaskId(),
                text: 'New Task - Click to Edit',
                description: 'A newly created task. Click header to expand.',
                priority: 'Medium',
                isCompleted: false,
                dueDate: 'TBD'
            };
        } else {
            storeKey = sectionTitle === 'Milestones' ? 'milestones' : 'references';
            const nextId = storeKey === 'milestones' ? this.dataStore.getNextMilestoneId() : this.dataStore.getNextReferenceId();
            newItem = {
                id: nextId,
                text: `${sectionTitle.slice(0, -1)} - Click to Edit`,
                description: 'A newly created item. Click header to expand.',
                status: storeKey === 'milestones' ? 'Planned' : 'New',
                isCompleted: false,
                dueDate: storeKey === 'milestones' ? 'TBD' : undefined
            };
        }

        this.dataStore.projectItemsStore[storeKey].unshift(newItem); // Add to data store

        this.refreshSectionList(sectionTitle); // Refresh and sort the list
    }

    /** Handles deleting an item from both DOM and store */
    private deleteItem(listItem: HTMLElement, itemId: number, type: 'Task' | 'Milestone' | 'Reference', sectionTitle: string): void {
        listItem.remove();

        const storeKey = type === 'Task' ? 'tasks' : type === 'Milestone' ? 'milestones' : 'references';
        const store = this.dataStore.projectItemsStore[storeKey];
        const index = store.findIndex((item: ProjectItem) => item.id === itemId);
        if (index > -1) {
            store.splice(index, 1);
        }

        console.log(`[${type}] Deleted item ID: ${itemId}`);
        this.layoutBody(this.scrollableContent?.getDomNode().clientHeight || 0, this.scrollableContent?.getDomNode().clientWidth || 0); // Force layout update for scrolling

        // Also ensure delete mode is toggled off if this was the last item
        const sectionClassName = listItem.parentElement?.parentElement?.classList[1];
        if (sectionClassName && store.length === 0 && this.deleteModeState[sectionClassName]) {
            const section = listItem.closest('.flowkode-project-section') as HTMLElement;
            const deleteButton = section?.querySelector('.delete-mode-button') as HTMLElement;
            if (deleteButton) this.toggleDeleteMode(sectionClassName, deleteButton);
        }
    }

    private toggleDropdown(li: HTMLElement, arrow: HTMLElement): void {
        const content = li.querySelector('.item-content') as HTMLElement;
        const isOpen = content.style.display === 'block';

        if (isOpen) {
            content.style.display = 'none';
            arrow.style.transform = 'rotate(0deg)';
        } else {
            content.style.display = 'block';
            arrow.style.transform = 'rotate(90deg)';
        }
        this.layoutBody(this.scrollableContent?.getDomNode().clientHeight || 0, this.scrollableContent?.getDomNode().clientWidth || 0);
    }

    /** Toggles the persistent visibility of delete buttons for a section */
    private toggleDeleteMode(sectionClassName: string, button: HTMLElement): void {
        const isActive = !this.deleteModeState[sectionClassName];
        this.deleteModeState[sectionClassName] = isActive;

        const section = button.closest('.flowkode-project-section') as HTMLElement;
        if (!section) return;

        const listItems = section.querySelectorAll('.section-list-item');

        // Update button style
        button.style.color = isActive ? 'var(--vscode-errorForeground)' : 'var(--vscode-foreground)';
        button.style.backgroundColor = isActive ? 'rgba(255, 0, 0, 0.1)' : 'transparent';
        button.style.border = `1px solid ${isActive ? 'var(--vscode-errorForeground)' : 'transparent'}`;

        listItems.forEach(li => {
            const listItem = li as HTMLElement;
            const swipeContent = listItem.querySelector('.swipe-content') as HTMLElement;
            const deleteZone = listItem.querySelector('.delete-zone') as HTMLElement;

            if (isActive) {
                // Force visible
                swipeContent.style.transform = 'translateX(-60px)';
                deleteZone.style.transform = 'translateX(0)';
            } else {
                // Restore normal state
                swipeContent.style.transform = 'translateX(0)';
                deleteZone.style.transform = 'translateX(60px)';
            }
        });
    }

    private enableInlineEdit(targetElement: HTMLElement, itemId: number, type: 'Task' | 'Milestone' | 'Reference', field: 'text' | 'description' | 'dueDate'): void {
        const storeKey = type === 'Task' ? 'tasks' : type === 'Milestone' ? 'milestones' : 'references';
        const item = this.dataStore.projectItemsStore[storeKey].find((i: ProjectItem) => i.id === itemId);
        if (!item) { return; }

        // --- Handle Date Edit (uses input element) ---
        if (field === 'dueDate') {
            if (targetElement.classList.contains('editing')) return;
            targetElement.classList.add('editing');

            const currentText = item.dueDate || 'TBD';
            const input = DOM.append(targetElement.parentElement!, $('input.date-input')) as HTMLInputElement;
            input.type = 'text';
            input.value = currentText === 'TBD' || currentText === 'Done' ? '' : currentText;
            input.placeholder = 'e.g., Nov 1 or TBD';

            targetElement.style.display = 'none';

            input.style.cssText = 'flex-grow: 1; font-size: 13px; line-height: 20px; padding: 2px 5px; border: 1px solid var(--vscode-focusBorder); background-color: var(--vscode-input-background); color: var(--vscode-foreground); margin: 0;';
            input.focus();

            const finishDateEdit = (isCancelled: boolean) => {
                const newDate = isCancelled ? currentText : input.value.trim() || 'TBD';

                item.dueDate = newDate;
                targetElement.textContent = newDate; // Only text for date, 'Due: ' is a static label

                input.remove();
                targetElement.style.display = 'inline-block';
                targetElement.classList.remove('editing');
            };

            input.onkeydown = (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    finishDateEdit(false);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    finishDateEdit(true);
                }
            };
            input.onblur = () => finishDateEdit(false);
            return;
        }

        // --- Handle Text and Description Edits (uses contenteditable) ---
        const textSpan = targetElement;
        if (textSpan.hasAttribute('contenteditable') && textSpan.isContentEditable) return;

        textSpan.setAttribute('contenteditable', 'true');
        textSpan.style.borderBottom = '1px solid var(--vscode-focusBorder)';
        textSpan.focus();

        const range = document.createRange();
        range.selectNodeContents(textSpan);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);

        const finishEdit = () => {
            textSpan.removeAttribute('contenteditable');
            textSpan.style.borderBottom = 'none';
            const newText = textSpan.textContent || 'Untitled Item';

            if (field === 'text') {
                item.text = newText;
            } else if (field === 'description') {
                item.description = newText;
            }

            // Re-render the section to apply sorting changes (if title affects natural sort)
            const sectionElement = textSpan.closest('.flowkode-project-section') as HTMLElement;
            if (sectionElement) {
                const title = sectionElement.querySelector('.section-title')?.textContent;
                if (title) {
                    // CRITICAL FIX: Use refreshSectionList instead of addNewItem
                    this.refreshSectionList(title);
                }
            }
        };

        textSpan.onkeydown = (e) => {
            if (e.key === 'Enter' && field !== 'description') {
                e.preventDefault();
                finishEdit();
            }
        };

        textSpan.onblur = finishEdit;
    }

    /** Handles context menu logic, including deletion */
    private handleContextMenu(e: MouseEvent, itemId: number, type: 'Task' | 'Milestone' | 'Reference', listItem: HTMLElement): void {
        e.preventDefault();
        e.stopPropagation();

        const sectionTitle = listItem.closest('.flowkode-project-section')?.querySelector('.section-title')?.textContent || '';

        if (confirm(`To delete, please confirm: Delete this ${type} (ID: ${itemId})?`)) {
            this.deleteItem(listItem, itemId, type, sectionTitle);
        }
    }


    // --- RENDER HELPERS ---

    private renderSectionHeader(section: HTMLElement, title: string): void {
        const sectionHeader = DOM.append(section, $('.section-header-row'));
        sectionHeader.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;';

        const titleEl = DOM.append(sectionHeader, $('h3.section-title', {}, title));
        titleEl.style.cssText = 'font-size: 11px; font-weight: 600; margin: 0; text-transform: uppercase; letter-spacing: 0.8px;';

        // --- Button Group
        const sectionClassName = section.classList[1];
        const buttonGroup = DOM.append(sectionHeader, $('.button-group'));
        buttonGroup.style.cssText = 'display: flex; gap: 4px;';

        // Minus Button (Toggle Delete Mode)
        const isActive = this.deleteModeState[sectionClassName] || false;

        const deleteButton = DOM.append(buttonGroup, $('button.monaco-button.delete-mode-button', { title: `Toggle delete mode for ${title}` }));
        deleteButton.textContent = '−';
        deleteButton.style.cssText = 'background: transparent; border: 1px solid transparent; color: var(--vscode-foreground); padding: 0 4px; font-size: 16px; line-height: 1; cursor: pointer; border-radius: 4px; transition: all 0.2s;';

        // Apply initial state style
        deleteButton.style.color = isActive ? 'var(--vscode-errorForeground)' : 'var(--vscode-foreground)';
        deleteButton.style.backgroundColor = isActive ? 'rgba(255, 0, 0, 0.1)' : 'transparent';
        deleteButton.style.border = `1px solid ${isActive ? 'var(--vscode-errorForeground)' : 'transparent'}`;

        deleteButton.onclick = (e) => {
            this.toggleDeleteMode(sectionClassName, deleteButton);
            e.stopPropagation();
        };

        // Plus Button (Add New)
        const addButton = DOM.append(buttonGroup, $('button.monaco-button.add-item-button', { title: `Add new ${title}` }));
        addButton.textContent = '+';
        addButton.style.cssText = 'background: transparent; border: none; color: var(--vscode-foreground); padding: 0 4px; font-size: 16px; line-height: 1; cursor: pointer;';
        addButton.onclick = (e) => {
            this.addNewItem(title);
            e.stopPropagation();
        };
    }

    private renderMilestonesSection(parent: HTMLElement, title: string, className: string, items: ProjectItem[]): void {
        const section = DOM.append(parent, $(`.flowkode-project-section.${className}`));
        section.style.cssText = 'margin-bottom: 20px; border-bottom: 1px solid var(--vscode-editorGroup-border); padding-bottom: 5px;';

        this.renderSectionHeader(section, title);

        const list = DOM.append(section, $('ul.section-list')) as HTMLUListElement;
        list.style.cssText = 'list-style: none; padding: 0; margin: 0;';

        const sectionType = title === 'Current Tasks' ? 'Task' : (title === 'Milestones' ? 'Milestone' : 'Reference') as 'Task' | 'Milestone' | 'Reference';
        const sortedItems = this.dataStore.sortItems(items, sectionType);

        // Determine the correct renderer based on the section type
        const renderer = sectionType === 'Task'
            ? this.renderNewTaskItem.bind(this)
            : this.renderNewMilestoneItem.bind(this);

        sortedItems.forEach((item: ProjectItem) => renderer(list, item));

        // Ensure delete mode is applied if it was active after initial render
        if (this.deleteModeState[className]) {
            // Find the delete button to re-apply the state via the function
            const deleteButton = section.querySelector('.delete-mode-button') as HTMLElement;
            if (deleteButton) {
                // Toggling twice to ensure visual consistency
                this.deleteModeState[className] = false;
                this.toggleDeleteMode(className, deleteButton);
            }
        }
    }

    /** Renders a Milestone or Reference item */
    private renderNewMilestoneItem(list: HTMLUListElement, item: ProjectItem): void {
        const li = DOM.append(list, $('li.section-list-item'));
        const sectionTitle = list.parentElement?.querySelector('h3')?.textContent || '';
        const type = (sectionTitle.includes('Reference') ? 'Reference' : 'Milestone') as 'Milestone' | 'Reference';
        li.setAttribute('data-id', String(item.id || this.dataStore.getNextMilestoneId()));

        li.style.cssText = 'position: relative; font-size: 13px; line-height: 24px; padding: 0; margin-bottom: 8px; border-radius: 8px; overflow: hidden;';

        if (item.isCompleted) {
            li.style.opacity = '0.6';
        }

        // --- SWIPE CONTENT WRAPPER ---
        const swipeContent = DOM.append(li, $('.swipe-content'));
        swipeContent.style.cssText = 'position: relative; transition: transform 0.3s ease; z-index: 10; background-color: var(--vscode-sideBar-background);';

        // Apply delete mode state if active
        const sectionClassName = li.parentElement?.parentElement?.classList[1] || '';
        if (this.deleteModeState[sectionClassName]) {
            swipeContent.style.transform = 'translateX(-60px)';
        }

        const headerRow = DOM.append(swipeContent, $('.item-header'));
        headerRow.style.cssText = 'display: flex; align-items: center; padding: 5px 8px; background-color: rgba(128, 128, 128, 0.05); cursor: pointer; min-height: 32px;';
        headerRow.oncontextmenu = (e) => this.handleContextMenu(e, item.id!, type, li);

        // 1. Dropdown Arrow
        const arrow = DOM.append(headerRow, $('span.dropdown-arrow', {}, '▶'));
        arrow.style.cssText = 'font-size: 8px; margin-right: 8px; transition: transform 0.2s; flex-shrink: 0;';

        // 2. Main Text/Link (Editable)
        const textSpan = DOM.append(headerRow, $('span.text', {}, item.text));
        textSpan.style.cssText = 'flex-grow: 1; min-width: 0; margin-right: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';

        if (item.isCompleted) {
            textSpan.style.color = COLOR_COMPLETED;
        }

        textSpan.onclick = (e) => {
            e.stopPropagation();
            this.enableInlineEdit(textSpan, item.id!, type, 'text');
        };

        // 3. Status Indicator DOT (Placed on the right)
        const status = item.status || 'Planned';
        const statusColor = MILESTONE_STATUS_COLOR[status] || 'transparent';
        const statusDot = DOM.append(headerRow, $('span.status-dot-right', { title: `Status: ${status}` }));
        statusDot.style.cssText = `display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: ${statusColor}; margin-left: 10px; flex-shrink: 0;`;

        // Dropdown Content
        const content = DOM.append(swipeContent, $('.item-content'));
        content.style.cssText = 'padding: 5px 10px 10px 10px; border: 1px solid var(--vscode-editorGroup-border); border-top: none; display: none; background-color: var(--vscode-editor-background); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;';

        // --- Milestone Status Chooser (ONLY VISIBLE IN DROPDOWN for Milestones) ---
        if (type === 'Milestone') {
            const statusGroup = DOM.append(content, $('.status-group'));
            statusGroup.style.cssText = 'display: flex; align-items: center; margin-bottom: 8px; font-size: 12px;';
            DOM.append(statusGroup, $('span', {}, 'Status: ')).style.marginRight = '5px';

            const statusSelect = DOM.append(statusGroup, $('select.status-chooser')) as HTMLSelectElement;
            statusSelect.style.cssText = 'font-size: 11px; padding: 4px 6px; border-radius: 3px; background-color: var(--vscode-input-background); border: 1px solid var(--vscode-input-border); color: var(--vscode-foreground); width: 100px; cursor: pointer;';

            MILESTONE_STATUS_OPTIONS.forEach(option => {
                const optionEl = DOM.append(statusSelect, $('option', { value: option }, option)) as HTMLOptionElement;
                if (option === item.status) {
                    optionEl.selected = true;
                }
            });

            statusSelect.onchange = (e) => {
                const newStatus = statusSelect.value;
                const milestone = this.dataStore.projectItemsStore.milestones.find(i => i.id === item.id);
                if (milestone) {
                    milestone.status = newStatus;
                    milestone.isCompleted = newStatus === 'Completed';
                }
                // Update visuals instantly
                li.style.opacity = newStatus === 'Completed' ? '0.6' : '1';
                textSpan.style.color = newStatus === 'Completed' ? COLOR_COMPLETED : '';
                statusDot.style.backgroundColor = MILESTONE_STATUS_COLOR[newStatus] || 'transparent';

                // CRITICAL FIX: Use refreshSectionList instead of addNewItem
                this.refreshSectionList('Milestones');
                e.stopPropagation();
            };
            statusSelect.onclick = (e) => e.stopPropagation();
        }

        // --- Editable Description (Dropdown) ---
        const descriptionEl = DOM.append(content, $('p.description-editable', {}, item.description));
        descriptionEl.style.cssText = 'margin: 5px 0 10px 0; padding: 3px; cursor: text; min-height: 18px; border-bottom: 1px solid transparent; white-space: normal; overflow: visible;';
        descriptionEl.onclick = (e) => {
            e.stopPropagation();
            this.enableInlineEdit(descriptionEl, item.id!, type, 'description');
        };

        // --- Editable Due Date (Dropdown Only - Skipped for References) ---
        if (type !== 'Reference') {
            const detailRow = DOM.append(content, $('.detail-row'));
            detailRow.style.cssText = 'display: flex; align-items: center; gap: 10px; font-size: 12px;';

            const dueDateGroup = DOM.append(detailRow, $('.due-date-group'));
            dueDateGroup.style.cssText = 'display: flex; align-items: center; color: var(--vscode-list-deemphasizedForeground);';
            DOM.append(dueDateGroup, $('span', {}, 'Due: ')).style.marginRight = '5px';

            const dueDateSpan = DOM.append(dueDateGroup, $('span.due-date-editable', {}, item.dueDate || 'TBD'));
            dueDateSpan.style.cssText = 'padding: 2px 5px; border-radius: 3px; cursor: text; font-weight: 500; color: var(--vscode-foreground); background-color: var(--vscode-input-background);';
            dueDateSpan.onclick = (e) => {
                e.stopPropagation();
                this.enableInlineEdit(dueDateSpan, item.id!, type, 'dueDate');
            };
        }

        // Dropdown Click Handler (for the whole header row)
        headerRow.onclick = (e) => {
            this.toggleDropdown(li, arrow);
            e.stopPropagation();
        };

        // --- SWIPE-TO-DELETE ZONE ---
        const deleteZone = DOM.append(li, $('.delete-zone'));
        deleteZone.style.cssText = 'position: absolute; top: 0; right: 0; width: 60px; height: 100%; display: flex; align-items: center; justify-content: center; background-color: var(--vscode-errorForeground); cursor: pointer; transform: translateX(60px); transition: transform 0.3s ease; z-index: 5;';

        // Apply delete mode state if active
        if (this.deleteModeState[sectionClassName]) {
            deleteZone.style.transform = 'translateX(0)';
        }

        deleteZone.onclick = (e) => {
            e.stopPropagation();
            this.deleteItem(li, item.id!, type, sectionTitle);
        };

        DOM.append(deleteZone, $('span', {}, '−')).style.cssText = 'font-size: 20px; color: white;';
    }

    /** Renders a single task item (used for initial load and dynamic add) */
    private renderNewTaskItem(list: HTMLUListElement, item: ProjectItem): void {
        const li = DOM.append(list, $('li.section-list-item'));
        const type = 'Task';
        li.setAttribute('data-id', String(item.id || this.dataStore.getNextTaskId()));

        const sectionTitle = list.parentElement?.querySelector('h3')?.textContent || '';
        const sectionClassName = li.parentElement?.parentElement?.classList[1] || '';

        li.style.cssText = 'position: relative; font-size: 13px; line-height: 24px; padding: 0; margin-bottom: 8px; border-radius: 8px; overflow: hidden;';

        if (item.isCompleted) {
            li.style.opacity = '0.6';
        }

        // --- SWIPE CONTENT WRAPPER ---
        const swipeContent = DOM.append(li, $('.swipe-content'));
        swipeContent.style.cssText = 'position: relative; transition: transform 0.3s ease; z-index: 10; background-color: var(--vscode-sideBar-background);';

        // Apply delete mode state if active
        if (this.deleteModeState[sectionClassName]) {
            swipeContent.style.transform = 'translateX(-60px)';
        }

        const headerRow = DOM.append(swipeContent, $('.item-header'));
        headerRow.style.cssText = 'display: flex; align-items: center; padding: 5px 8px; background-color: rgba(128, 128, 128, 0.05); cursor: pointer; min-height: 32px;';
        headerRow.oncontextmenu = (e) => this.handleContextMenu(e, item.id!, type, li); // Attach context menu handler

        // 1. Interactive Checkbox/Bubble
        const checkbox = DOM.append(headerRow, $('span.task-checkbox'));
        checkbox.style.cssText = 'display: inline-block; width: 14px; height: 14px; border-radius: 50%; border: 1px solid var(--vscode-list-deemphasizedForeground); margin-right: 10px; flex-shrink: 0;';
        checkbox.style.backgroundColor = item.isCompleted ? COLOR_COMPLETED : 'transparent';

        checkbox.onclick = (e) => {
            this.toggleTaskCompletion(li, checkbox, item.id!);
            // CRITICAL FIX: Use refreshSectionList instead of addNewItem
            this.refreshSectionList('Current Tasks');
            e.stopPropagation();
        };

        // 2. Dropdown Arrow
        const arrow = DOM.append(headerRow, $('span.dropdown-arrow', {}, '▶'));
        arrow.style.cssText = 'font-size: 8px; margin-right: 8px; transition: transform 0.2s; flex-shrink: 0;';

        // 3. Main Text/Link (Editable)
        const textSpan = DOM.append(headerRow, $('span.text', {}, item.text));
        textSpan.style.cssText = 'flex-grow: 1; min-width: 0; margin-right: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';

        if (item.isCompleted) {
            textSpan.style.color = COLOR_COMPLETED;
        }

        textSpan.onclick = (e) => {
            e.stopPropagation();
            this.enableInlineEdit(textSpan, item.id!, type, 'text');
        };

        // 4. Priority Indicator DOT (Placed on the right)
        const priority = item.priority || 'N/A';
        const priorityColor = PRIORITY_COLOR[priority] || 'transparent';
        const priorityDot = DOM.append(headerRow, $('span.priority-dot-right', { title: `Priority: ${priority}` }));
        priorityDot.style.cssText = `display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: ${priorityColor}; margin-left: 10px; flex-shrink: 0;`;

        // Dropdown Content
        const content = DOM.append(swipeContent, $('.item-content'));
        content.style.cssText = 'padding: 5px 10px 10px 10px; border: 1px solid var(--vscode-editorGroup-border); border-top: none; display: none; background-color: var(--vscode-editor-background); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;';

        // --- Priority Chooser (Dropdown) ---
        const priorityGroup = DOM.append(content, $('.priority-group'));
        priorityGroup.style.cssText = 'display: flex; align-items: center; margin-bottom: 8px; font-size: 12px;';
        DOM.append(priorityGroup, $('span', {}, 'Priority: ')).style.marginRight = '5px';

        const prioritySelect = DOM.append(priorityGroup, $('select.priority-chooser')) as HTMLSelectElement;
        prioritySelect.style.cssText = 'font-size: 11px; padding: 4px 6px; border-radius: 3px; background-color: var(--vscode-input-background); border: 1px solid var(--vscode-input-border); color: var(--vscode-foreground); width: 100px; cursor: pointer;';

        PRIORITY_OPTIONS.forEach(option => {
            const optionEl = DOM.append(prioritySelect, $('option', { value: option }, option)) as HTMLOptionElement;
            if (option === item.priority) {
                optionEl.selected = true;
            }
        });

        prioritySelect.onchange = (e) => {
            const newPriority = prioritySelect.value as Priority;
            const task = this.dataStore.projectItemsStore.tasks.find(i => i.id === item.id);
            if (task) {
                task.priority = newPriority;
            }
            // Update visuals instantly (dot in header row)
            priorityDot.style.backgroundColor = PRIORITY_COLOR[newPriority] || 'transparent';

            // CRITICAL FIX: Use refreshSectionList instead of addNewItem
            this.refreshSectionList('Current Tasks'); // Re-sort and re-render the section to update priority order
            e.stopPropagation();
        };
        prioritySelect.onclick = (e) => e.stopPropagation();

        // --- Editable Description (Dropdown) ---
        const descriptionEl = DOM.append(content, $('p.description-editable', {}, item.description));
        descriptionEl.style.cssText = 'margin: 5px 0 10px 0; padding: 3px; cursor: text; min-height: 18px; border-bottom: 1px solid transparent; white-space: normal; overflow: visible;';
        descriptionEl.onclick = (e) => {
            e.stopPropagation();
            this.enableInlineEdit(descriptionEl, item.id!, type, 'description');
        };

        // --- Editable Due Date (Dropdown Only) ---
        const detailRow = DOM.append(content, $('.detail-row'));
        detailRow.style.cssText = 'display: flex; align-items: center; gap: 10px; font-size: 12px;';

        const dueDateGroup = DOM.append(detailRow, $('.due-date-group'));
        dueDateGroup.style.cssText = 'display: flex; align-items: center; color: var(--vscode-list-deemphasizedForeground);';
        DOM.append(dueDateGroup, $('span', {}, 'Due: ')).style.marginRight = '5px';

        const dueDateSpan = DOM.append(dueDateGroup, $('span.due-date-editable', {}, item.dueDate || 'TBD'));
        dueDateSpan.style.cssText = 'padding: 2px 5px; border-radius: 3px; cursor: text; font-weight: 500; color: var(--vscode-foreground); background-color: var(--vscode-input-background);';
        dueDateSpan.onclick = (e) => {
            e.stopPropagation();
            this.enableInlineEdit(dueDateSpan, item.id!, type, 'dueDate');
        };

        // Dropdown Click Handler (for the whole header row)
        headerRow.onclick = (e) => {
            this.toggleDropdown(li, arrow);
            e.stopPropagation();
        };

        // --- SWIPE-TO-DELETE ZONE ---
        const deleteZone = DOM.append(li, $('.delete-zone'));
        deleteZone.style.cssText = 'position: absolute; top: 0; right: 0; width: 60px; height: 100%; display: flex; align-items: center; justify-content: center; background-color: var(--vscode-errorForeground); cursor: pointer; transform: translateX(60px); transition: transform 0.3s ease; z-index: 5;';

        // Apply delete mode state if active
        if (this.deleteModeState[sectionClassName]) {
            deleteZone.style.transform = 'translateX(0)';
        }

        deleteZone.onclick = (e) => {
            e.stopPropagation();
            this.deleteItem(li, item.id!, type, sectionTitle);
        };

        DOM.append(deleteZone, $('span', {}, '−')).style.cssText = 'font-size: 20px; color: white;';
    }

    /** Toggles the completion state of a task and updates the DOM */
    private toggleTaskCompletion(listItem: HTMLElement, checkbox: HTMLElement, taskId: number): void {
        const task = this.dataStore.projectItemsStore.tasks.find(i => i.id === taskId);
        if (task) {
            const isCompleted = !task.isCompleted;
            task.isCompleted = isCompleted;

            // Update visual state
            checkbox.style.backgroundColor = isCompleted ? COLOR_COMPLETED : 'transparent';
            listItem.style.opacity = isCompleted ? '0.6' : '1';

            const textSpan = listItem.querySelector('.item-header .text') as HTMLElement;
            if (textSpan) {
                textSpan.style.color = isCompleted ? COLOR_COMPLETED : '';
            }
        }
    }

    protected override layoutBody(height: number, width: number): void {
        super.layoutBody(height, width);

        if (!this.scrollableContent || !this.contentContainer) {
            return;
        }

        // Update the scrollable element's dimensions
        const scrollableNode = this.scrollableContent.getDomNode();
        scrollableNode.style.height = `${height}px`;
        scrollableNode.style.width = `${width}px`;

        // Update scroll dimensions based on actual content size
        this.scrollableContent.setScrollDimensions({
            width: width,
            height: height,
            scrollWidth: this.contentContainer.scrollWidth,
            scrollHeight: this.contentContainer.scrollHeight
        });
    }
}
