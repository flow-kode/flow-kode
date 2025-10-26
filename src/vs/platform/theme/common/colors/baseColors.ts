/*---------------------------------------------------------------------------------------------
 * Copyright (c) FlowKode. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 * * Customized by FlowKode for a distinct visual identity.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';

// Import the effects we need
import { Color } from '../../../../base/common/color.js';
import { registerColor, transparent } from '../colorUtils.js';

// Define the FlowKode Accent Color for easy reference
// CUSTOM COLOR PALETTE:
const FLOWKODE_BACKGROUND = '#301934'; // Deep Purple Charcoal
const FLOWKODE_ACCENT_PRIMARY = '#5A4278'; // Dark, Muted Purple (For Focus/Borders)
const FLOWKODE_ACCENT_SECONDARY = '#306844'; // Deep, Muted Green (For Links/Success)
const FLOWKODE_FOREGROUND = '#C5C7C4'//'#D3D3D3'; // Off-white for high contrast text

// ------ General Colors

export const foreground = registerColor('foreground',
    { dark: FLOWKODE_FOREGROUND, light: '#616161', hcDark: '#FFFFFF', hcLight: '#292929' },
    nls.localize('foreground', "Overall foreground color. This color is only used if not overridden by a component."));

export const disabledForeground = registerColor('disabledForeground',
    { dark: transparent(FLOWKODE_FOREGROUND, 0.5), light: '#61616180', hcDark: '#A5A5A5', hcLight: '#7F7F7F' },
    nls.localize('disabledForeground', "Overall foreground for disabled elements. This color is only used if not overridden by a component."));

export const errorForeground = registerColor('errorForeground',
    // Kept red for critical visibility, but ensured it looks good against the dark background
    { dark: '#F48771', light: '#A1260D', hcDark: '#F48771', hcLight: '#B5200D' },
    nls.localize('errorForeground', "Overall foreground color for error messages. This color is only used if not overridden by a component."));

export const descriptionForeground = registerColor('descriptionForeground',
    // Using a slightly more transparent foreground for description text
    { light: '#717171', dark: transparent(foreground, 0.6), hcDark: transparent(foreground, 0.7), hcLight: transparent(foreground, 0.7) },
    nls.localize('descriptionForeground', "Foreground color for description text providing additional information, for example for a label."));

export const iconForeground = registerColor('icon.foreground',
    // Slightly muted icon color for a softer look
    { dark: '#C5C5C5', light: '#424242', hcDark: '#FFFFFF', hcLight: '#292929' },
    nls.localize('iconForeground', "The default color for icons in the workbench."));

export const focusBorder = registerColor('focusBorder',
    // Using the Dark Muted Purple for all focus borders
    { dark: FLOWKODE_ACCENT_PRIMARY, light: '#5A4278', hcDark: FLOWKODE_ACCENT_PRIMARY, hcLight: '#006BBD' },
    nls.localize('focusBorder', "Overall border color for focused elements. This color is only used if not overridden by a component."));

export const contrastBorder = registerColor('contrastBorder',
    // Using a dark version of the secondary green accent for separation/contrast borders
    { light: null, dark: FLOWKODE_ACCENT_SECONDARY, hcDark: '#6FC3DF', hcLight: '#0F4A85' },
    nls.localize('contrastBorder', "An extra border around elements to separate them from others for greater contrast."));

export const activeContrastBorder = registerColor('contrastActiveBorder',
    { light: null, dark: null, hcDark: focusBorder, hcLight: focusBorder },
    nls.localize('activeContrastBorder', "An extra border around active elements to separate them from others for greater contrast."));

export const selectionBackground = registerColor('selection.background',
    // Using a darker, more muted version of the primary accent for general selection
    { dark: transparent(FLOWKODE_ACCENT_PRIMARY, 0.5), light: null, hcDark: null, hcLight: null },
    nls.localize('selectionBackground', "The background color of text selections in the workbench (e.g. for input fields or text areas). Note that this does not apply to selections within the editor."));


// ------ text link (Links use the Secondary Green Accent Color for visibility)

export const textLinkForeground = registerColor('textLink.foreground',
    { light: '#006AB1', dark: FLOWKODE_ACCENT_SECONDARY, hcDark: FLOWKODE_ACCENT_SECONDARY, hcLight: '#0F4A85' },
    nls.localize('textLinkForeground', "Foreground color for links in text."));

export const textLinkActiveForeground = registerColor('textLink.activeForeground',
    { light: '#006AB1', dark: FLOWKODE_ACCENT_SECONDARY, hcDark: FLOWKODE_ACCENT_SECONDARY, hcLight: '#0F4A85' },
    nls.localize('textLinkActiveForeground', "Foreground color for links in text when clicked on and on mouse hover."));

export const textSeparatorForeground = registerColor('textSeparator.foreground',
    { light: '#0000002e', dark: transparent(FLOWKODE_ACCENT_PRIMARY, 0.3), hcDark: Color.black, hcLight: '#292929' }, // Dark Purple separation
    nls.localize('textSeparatorForeground', "Color for text separators."));


// ------ text preformat (Used for code/preformatted blocks in UI text)

export const textPreformatForeground = registerColor('textPreformat.foreground',
    // Using the Dark Green accent for preformatted text for visual differentiation
    { light: '#A31515', dark: FLOWKODE_ACCENT_SECONDARY, hcDark: '#000000', hcLight: '#FFFFFF' },
    nls.localize('textPreformatForeground', "Foreground color for preformatted text segments."));

export const textPreformatBackground = registerColor('textPreformat.background',
    // Subtly lighter shade of the main background
    { light: '#0000001A', dark: transparent(Color.fromHex(FLOWKODE_BACKGROUND).lighten(0.3), 0.5), hcDark: '#FFFFFF', hcLight: '#09345f' },
    nls.localize('textPreformatBackground', "Background color for preformatted text segments."));


// ------ text block quote

export const textBlockQuoteBackground = registerColor('textBlockQuote.background',
    { light: '#f2f2f2', dark: FLOWKODE_BACKGROUND + '80', hcDark: null, hcLight: '#F2F2F2' },
    nls.localize('textBlockQuoteBackground', "Background color for block quotes in text."));

export const textBlockQuoteBorder = registerColor('textBlockQuote.border',
    // Using the Dark Muted Purple for blockquote borders
    { light: '#007acc80', dark: FLOWKODE_ACCENT_PRIMARY + '80', hcDark: Color.white, hcLight: '#292929' },
    nls.localize('textBlockQuoteBorder', "Border color for block quotes in text."));


// ------ text code block

export const textCodeBlockBackground = registerColor('textCodeBlock.background',
    // Slightly transparent version of the main background color for subtle distinction
    { light: '#dcdcdc66', dark: transparent(Color.fromHex(FLOWKODE_BACKGROUND), 0.7), hcDark: Color.black, hcLight: '#F2F2F2' },
    nls.localize('textCodeBlockBackground', "Background color for code blocks in text."));
