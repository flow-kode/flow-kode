/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { IWorkbenchContribution } from '../../../common/contributions.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { WorkbenchPhase, registerWorkbenchContribution2 } from '../../../common/contributions.js';
import { IChatService } from '../common/chatService.js';
import { IOpenRouterService } from './openRouter.js';

export class ChatOpenRouterContribution extends Disposable implements IWorkbenchContribution {
	static readonly ID = 'workbench.contrib.chatOpenRouter';

	constructor(
		@IInstantiationService instantiationService: IInstantiationService,
		@IChatService chatService: IChatService
	) {
		super();

		// Ensure OpenRouter service is instantiated
		instantiationService.invokeFunction(accessor => accessor.get(IOpenRouterService));
	}
}

// Register the contribution to be created during the AfterRestored phase
registerWorkbenchContribution2(ChatOpenRouterContribution.ID, ChatOpenRouterContribution, WorkbenchPhase.AfterRestored);
