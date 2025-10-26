/*---------------------------------------------------------------------------------------------
 * Copyright (c) FlowKode. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 * * Customized by FlowKode for a distinct visual identity in the Quick Input widget.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';

// Import the effects we need
import { Color, RGBA } from '../../../../base/common/color.js';
import { registerColor, oneOf } from '../colorUtils.js';

// Import the colors we need
import { editorWidgetBackground, editorWidgetForeground } from './editorColors.js';
import { listActiveSelectionBackground, listActiveSelectionForeground, listActiveSelectionIconForeground } from './listColors.js';

// FlowKode Custom Colors (Assuming these are defined or imported)
const FLOWKODE_ACCENT = '#306844';


export const quickInputBackground = registerColor('quickInput.background',
    editorWidgetBackground, // Inherited: Dark/charcoal background
    nls.localize('pickerBackground', "Quick picker background color. The quick picker widget is the container for pickers like the command palette."));

export const quickInputForeground = registerColor('quickInput.foreground',
    editorWidgetForeground, // Inherited: Light text
    nls.localize('pickerForeground', "Quick picker foreground color. The quick picker widget is the container for pickers like the command palette."));

export const quickInputTitleBackground = registerColor('quickInputTitle.background',
    { dark: new Color(new RGBA(255, 255, 255, 0.05)), light: new Color(new RGBA(0, 0, 0, 0.06)), hcDark: '#000000', hcLight: Color.white }, // More subtle dark title background
    nls.localize('pickerTitleBackground', "Quick picker title background color. The quick picker widget is the container for pickers like the command palette."));

export const pickerGroupForeground = registerColor('pickerGroup.foreground',
    { dark: FLOWKODE_ACCENT, light: '#0066BF', hcDark: Color.white, hcLight: '#0F4A85' }, // FlowKode accent for group labels
    nls.localize('pickerGroupForeground', "Quick picker color for grouping labels."));

export const pickerGroupBorder = registerColor('pickerGroup.border',
    { dark: FLOWKODE_ACCENT, light: '#CCCEDB', hcDark: Color.white, hcLight: '#0F4A85' }, // FlowKode accent for group borders
    nls.localize('pickerGroupBorder', "Quick picker color for grouping borders."));

export const _deprecatedQuickInputListFocusBackground = registerColor('quickInput.list.focusBackground',
    null, '', undefined,
    nls.localize('quickInput.list.focusBackground deprecation', "Please use quickInputList.focusBackground instead"));

export const quickInputListFocusForeground = registerColor('quickInputList.focusForeground',
    listActiveSelectionForeground, // Inherited: White text
    nls.localize('quickInput.listFocusForeground', "Quick picker foreground color for the focused item."));

export const quickInputListFocusIconForeground = registerColor('quickInputList.focusIconForeground',
    listActiveSelectionIconForeground, // Inherited: Light icon
    nls.localize('quickInput.listFocusIconForeground', "Quick picker icon foreground color for the focused item."));

export const quickInputListFocusBackground = registerColor('quickInputList.focusBackground',
    { dark: oneOf(_deprecatedQuickInputListFocusBackground, listActiveSelectionBackground), light: oneOf(_deprecatedQuickInputListFocusBackground, listActiveSelectionBackground), hcDark: null, hcLight: null }, // Inherited: FlowKode list selection BG (#2A3A4A)
    nls.localize('quickInput.listFocusBackground', "Quick picker background color for the focused item."));
