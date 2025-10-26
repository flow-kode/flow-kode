/*---------------------------------------------------------------------------------------------
 * Copyright (c) FlowKode. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 * * Customized by FlowKode for a distinct visual identity on miscellaneous UI elements.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';

// Import the effects we need
import { Color } from '../../../../base/common/color.js';
import { registerColor, transparent } from '../colorUtils.js';

// Import the colors we need
import { contrastBorder, focusBorder } from './baseColors.js';

// FlowKode Custom Colors (Assuming these are defined or imported)
const FLOWKODE_ACCENT = '#306844';


// ----- sash

export const sashHoverBorder = registerColor('sash.hoverBorder',
    FLOWKODE_ACCENT, // FlowKode accent for active sashes
    nls.localize('sashActiveBorder', "Border color of active sashes."));


// ----- badge

export const badgeBackground = registerColor('badge.background',
    { dark: FLOWKODE_ACCENT, light: '#C4C4C4', hcDark: Color.black, hcLight: '#0F4A85' }, // FlowKode accent badge background
    nls.localize('badgeBackground', "Badge background color. Badges are small information labels, e.g. for search results count."));

export const badgeForeground = registerColor('badge.foreground',
    { dark: Color.black, light: '#333', hcDark: Color.white, hcLight: Color.white }, // Force black text on bright green background
    nls.localize('badgeForeground', "Badge foreground color. Badges are small information labels, e.g. for search results count."));

export const activityWarningBadgeForeground = registerColor('activityWarningBadge.foreground',
    { dark: Color.black.lighten(0.2), light: Color.white, hcDark: null, hcLight: Color.black.lighten(0.2) },
    nls.localize('activityWarningBadge.foreground', 'Foreground color of the warning activity badge'));

export const activityWarningBadgeBackground = registerColor('activityWarningBadge.background',
    { dark: '#FFC83F', light: '#BF8803', hcDark: null, hcLight: '#CCA700' }, // Brighter warning color
    nls.localize('activityWarningBadge.background', 'Background color of the warning activity badge'));

export const activityErrorBadgeForeground = registerColor('activityErrorBadge.foreground',
    { dark: Color.black.lighten(0.2), light: Color.white, hcDark: null, hcLight: Color.black.lighten(0.2) },
    nls.localize('activityErrorBadge.foreground', 'Foreground color of the error activity badge'));

export const activityErrorBadgeBackground = registerColor('activityErrorBadge.background',
    { dark: '#F48771', light: '#E51400', hcDark: null, hcLight: '#F14C4C' }, // Brighter error color
    nls.localize('activityErrorBadge.background', 'Background color of the error activity badge'));


// ----- scrollbar (Sliders)

export const scrollbarShadow = registerColor('scrollbar.shadow',
    { dark: '#000000', light: '#DDDDDD', hcDark: null, hcLight: null },
    nls.localize('scrollbarShadow', "Scrollbar shadow to indicate that the view is scrolled."));

export const scrollbarSliderBackground = registerColor('scrollbarSlider.background',
    { dark: Color.fromHex('#797979').transparent(0.2), light: Color.fromHex('#646464').transparent(0.4), hcDark: transparent(contrastBorder, 0.6), hcLight: transparent(contrastBorder, 0.4) }, // More subtle slider
    nls.localize('scrollbarSliderBackground', "Scrollbar slider background color."));

export const scrollbarSliderHoverBackground = registerColor('scrollbarSlider.hoverBackground',
    { dark: Color.fromHex('#646464').transparent(0.5), light: Color.fromHex('#646464').transparent(0.7), hcDark: transparent(contrastBorder, 0.8), hcLight: transparent(contrastBorder, 0.8) }, // Increased opacity on hover
    nls.localize('scrollbarSliderHoverBackground', "Scrollbar slider background color when hovering."));

export const scrollbarSliderActiveBackground = registerColor('scrollbarSlider.activeBackground',
    { dark: FLOWKODE_ACCENT, light: Color.fromHex('#000000').transparent(0.6), hcDark: contrastBorder, hcLight: contrastBorder }, // FlowKode accent when clicked
    nls.localize('scrollbarSliderActiveBackground', "Scrollbar slider background color when clicked on."));


// ----- progress bar

export const progressBarBackground = registerColor('progressBar.background',
    { dark: FLOWKODE_ACCENT, light: Color.fromHex('#0E70C0'), hcDark: contrastBorder, hcLight: contrastBorder }, // FlowKode accent for progress
    nls.localize('progressBarBackground', "Background color of the progress bar that can show for long running operations."));

// ----- chart

export const chartLine = registerColor('chart.line',
    { dark: FLOWKODE_ACCENT, light: '#236B8E', hcDark: '#236B8E', hcLight: '#236B8E' }, // FlowKode accent for chart lines
    nls.localize('chartLine', "Line color for the chart."));

export const chartAxis = registerColor('chart.axis',
    { dark: Color.fromHex('#BFBFBF').transparent(0.4), light: Color.fromHex('#000000').transparent(0.6), hcDark: contrastBorder, hcLight: contrastBorder },
    nls.localize('chartAxis', "Axis color for the chart."));

export const chartGuide = registerColor('chart.guide',
    { dark: Color.fromHex('#BFBFBF').transparent(0.2), light: Color.fromHex('#000000').transparent(0.2), hcDark: contrastBorder, hcLight: contrastBorder },
    nls.localize('chartGuide', "Guide line for the chart."));
