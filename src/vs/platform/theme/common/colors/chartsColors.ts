/*---------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';
import { registerColor, transparent } from '../colorUtils.js';

import { foreground } from './baseColors.js';
import { editorErrorForeground, editorInfoForeground, editorWarningForeground } from './editorColors.js';
import { minimapFindMatch } from './minimapColors.js';

// FlowKode Custom Color Definitions (for direct use in charts)
// Deep, Muted Green
const FLOWKODE_GREEN_ACCENT = '#306844';
// Dark, Muted Purple
const FLOWKODE_PURPLE_ACCENT = '#5A4278';


export const chartsForeground = registerColor('charts.foreground',
    foreground,
    nls.localize('chartsForeground', "The foreground color used in charts."));

export const chartsLines = registerColor('charts.lines',
    transparent(foreground, .5),
    nls.localize('chartsLines', "The color used for horizontal lines in charts."));

// These colors inherit from the editor's status colors, which already use FlowKode accents/high-contrast colors.
export const chartsRed = registerColor('charts.red',
    editorErrorForeground,
    nls.localize('chartsRed', "The red color used in chart visualizations."));

export const chartsBlue = registerColor('charts.blue',
    editorInfoForeground, // This now maps to FLOWKODE_ACCENT (#5A4278) in dark mode
    nls.localize('chartsBlue', "The blue color used in chart visualizations."));

export const chartsYellow = registerColor('charts.yellow',
    editorWarningForeground,
    nls.localize('chartsYellow', "The yellow color used in chart visualizations."));

export const chartsOrange = registerColor('charts.orange',
    minimapFindMatch,
    nls.localize('chartsOrange', "The orange color used in chart visualizations."));

export const chartsGreen = registerColor('charts.green',
    // Customized to use the Deep Muted Green accent
    { dark: FLOWKODE_GREEN_ACCENT, light: '#388A34', hcDark: FLOWKODE_GREEN_ACCENT, hcLight: '#374e06' },
    nls.localize('chartsGreen', "The green color used in chart visualizations."));

export const chartsPurple = registerColor('charts.purple',
    // Customized to use the Dark Muted Purple accent
    { dark: FLOWKODE_PURPLE_ACCENT, light: '#652D90', hcDark: FLOWKODE_PURPLE_ACCENT, hcLight: '#652D90' },
    nls.localize('chartsPurple', "The purple color used in chart visualizations."));
