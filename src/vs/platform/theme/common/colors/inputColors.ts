/*---------------------------------------------------------------------------------------------
 * Copyright (c) FlowKode. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 * * Customized by FlowKode for a distinct visual identity on forms and controls.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';

// Import the effects we need
import { Color, RGBA } from '../../../../base/common/color.js';
import { registerColor, transparent, lighten, darken, ColorTransformType } from '../colorUtils.js';

// Import the colors we need
import { foreground, contrastBorder, focusBorder, iconForeground } from './baseColors.js';
import { editorWidgetBackground } from './editorColors.js';

// FlowKode Custom Colors (Assuming these are defined or imported)
const FLOWKODE_ACCENT = '#306844';
const FLOWKODE_INPUT_BG = '#27272B';


// ----- input (Input Boxes)

export const inputBackground = registerColor('input.background',
    { dark: FLOWKODE_INPUT_BG, light: Color.white, hcDark: Color.black, hcLight: Color.white },
    nls.localize('inputBoxBackground', "Input box background."));

export const inputForeground = registerColor('input.foreground',
    foreground,
    nls.localize('inputBoxForeground', "Input box foreground."));

export const inputBorder = registerColor('input.border',
    { dark: null, light: null, hcDark: contrastBorder, hcLight: contrastBorder },
    nls.localize('inputBoxBorder', "Input box border."));

export const inputActiveOptionBorder = registerColor('inputOption.activeBorder',
    { dark: FLOWKODE_ACCENT, light: '#007ACC', hcDark: contrastBorder, hcLight: contrastBorder },
    nls.localize('inputBoxActiveOptionBorder', "Border color of activated options in input fields."));

export const inputActiveOptionHoverBackground = registerColor('inputOption.hoverBackground',
    { dark: transparent(FLOWKODE_ACCENT, 0.2), light: '#b8b8b850', hcDark: null, hcLight: null },
    nls.localize('inputOption.hoverBackground', "Background color of activated options in input fields."));

export const inputActiveOptionBackground = registerColor('inputOption.activeBackground',
    { dark: transparent(FLOWKODE_ACCENT, 0.4), light: transparent(focusBorder, 0.2), hcDark: Color.transparent, hcLight: Color.transparent },
    nls.localize('inputOption.activeBackground', "Background hover color of options in input fields."));

export const inputActiveOptionForeground = registerColor('inputOption.activeForeground',
    { dark: Color.black, light: Color.black, hcDark: foreground, hcLight: foreground }, // Black text on bright green background for contrast
    nls.localize('inputOption.activeForeground', "Foreground color of activated options in input fields."));

export const inputPlaceholderForeground = registerColor('input.placeholderForeground',
    { light: transparent(foreground, 0.5), dark: transparent(foreground, 0.5), hcDark: transparent(foreground, 0.7), hcLight: transparent(foreground, 0.7) },
    nls.localize('inputPlaceholderForeground', "Input box foreground color for placeholder text."));


// ----- input validation (Error/Warning/Info Boxes)

export const inputValidationInfoBackground = registerColor('inputValidation.infoBackground',
    { dark: '#063B49', light: '#D6ECF2', hcDark: Color.black, hcLight: Color.white },
    nls.localize('inputValidationInfoBackground', "Input validation background color for information severity."));

export const inputValidationInfoForeground = registerColor('inputValidation.infoForeground',
    { dark: null, light: null, hcDark: null, hcLight: foreground },
    nls.localize('inputValidationInfoForeground', "Input validation foreground color for information severity."));

export const inputValidationInfoBorder = registerColor('inputValidation.infoBorder',
    { dark: FLOWKODE_ACCENT, light: '#007acc', hcDark: contrastBorder, hcLight: contrastBorder }, // FlowKode accent for info border
    nls.localize('inputValidationInfoBorder', "Input validation border color for information severity."));

export const inputValidationWarningBackground = registerColor('inputValidation.warningBackground',
    { dark: '#352A05', light: '#F6F5D2', hcDark: Color.black, hcLight: Color.white },
    nls.localize('inputValidationWarningBackground', "Input validation background color for warning severity."));

export const inputValidationWarningForeground = registerColor('inputValidation.warningForeground',
    { dark: null, light: null, hcDark: null, hcLight: foreground },
    nls.localize('inputValidationWarningForeground', "Input validation foreground color for warning severity."));

export const inputValidationWarningBorder = registerColor('inputValidation.warningBorder',
    { dark: '#FFC83F', light: '#B89500', hcDark: contrastBorder, hcLight: contrastBorder }, // Brighter warning border
    nls.localize('inputValidationWarningBorder', "Input validation border color for warning severity."));

export const inputValidationErrorBackground = registerColor('inputValidation.errorBackground',
    { dark: '#5A1D1D', light: '#F2DEDE', hcDark: Color.black, hcLight: Color.white },
    nls.localize('inputValidationErrorBackground', "Input validation background color for error severity."));

export const inputValidationErrorForeground = registerColor('inputValidation.errorForeground',
    { dark: null, light: null, hcDark: null, hcLight: foreground },
    nls.localize('inputValidationErrorForeground', "Input validation foreground color for error severity."));

export const inputValidationErrorBorder = registerColor('inputValidation.errorBorder',
    { dark: '#F48771', light: '#BE1100', hcDark: contrastBorder, hcLight: contrastBorder }, // Brighter error border
    nls.localize('inputValidationErrorBorder', "Input validation border color for error severity."));


// ----- select (Dropdowns)

export const selectBackground = registerColor('dropdown.background',
    { dark: FLOWKODE_INPUT_BG, light: Color.white, hcDark: Color.black, hcLight: Color.white },
    nls.localize('dropdownBackground', "Dropdown background."));

export const selectListBackground = registerColor('dropdown.listBackground',
    { dark: editorWidgetBackground, light: null, hcDark: Color.black, hcLight: Color.white }, // Use editor widget BG for list
    nls.localize('dropdownListBackground', "Dropdown list background."));

export const selectForeground = registerColor('dropdown.foreground',
    { dark: '#F0F0F0', light: foreground, hcDark: Color.white, hcLight: foreground },
    nls.localize('dropdownForeground', "Dropdown foreground."));

export const selectBorder = registerColor('dropdown.border',
    { dark: selectBackground, light: '#CECECE', hcDark: contrastBorder, hcLight: contrastBorder },
    nls.localize('dropdownBorder', "Dropdown border."));


// ------ button (Primary Buttons)

export const buttonForeground = registerColor('button.foreground',
    Color.black, // Force black text on the bright green button
    nls.localize('buttonForeground', "Button foreground color."));

export const buttonSeparator = registerColor('button.separator',
    transparent(buttonForeground, .4),
    nls.localize('buttonSeparator', "Button separator color."));

export const buttonBackground = registerColor('button.background',
    { dark: FLOWKODE_ACCENT, light: '#007ACC', hcDark: Color.black, hcLight: '#0F4A85' }, // FlowKode accent button
    nls.localize('buttonBackground', "Button background color."));

export const buttonHoverBackground = registerColor('button.hoverBackground',
    { dark: lighten(buttonBackground, 0.1), light: darken(buttonBackground, 0.2), hcDark: buttonBackground, hcLight: buttonBackground }, // Slightly lighter green on hover
    nls.localize('buttonHoverBackground', "Button background color when hovering."));

export const buttonBorder = registerColor('button.border',
    contrastBorder,
    nls.localize('buttonBorder', "Button border color."));

export const buttonSecondaryForeground = registerColor('button.secondaryForeground',
    { dark: Color.white, light: Color.white, hcDark: Color.white, hcLight: foreground },
    nls.localize('buttonSecondaryForeground', "Secondary button foreground color."));

export const buttonSecondaryBackground = registerColor('button.secondaryBackground',
    { dark: '#3A3D41', light: '#5F6A79', hcDark: null, hcLight: Color.white },
    nls.localize('buttonSecondaryBackground', "Secondary button background color."));

export const buttonSecondaryHoverBackground = registerColor('button.secondaryHoverBackground',
    { dark: lighten(buttonSecondaryBackground, 0.2), light: darken(buttonSecondaryBackground, 0.2), hcDark: null, hcLight: null },
    nls.localize('buttonSecondaryHoverBackground', "Secondary button background color when hovering."));


// ------ radio / checkbox (Radio buttons and Checkboxes)

// Use the same logic as active input options for consistency
export const radioActiveForeground = registerColor('radio.activeForeground',
    inputActiveOptionForeground,
    nls.localize('radioActiveForeground', "Foreground color of active radio option."));

export const radioActiveBackground = registerColor('radio.activeBackground',
    inputActiveOptionBackground,
    nls.localize('radioBackground', "Background color of active radio option."));

export const radioActiveBorder = registerColor('radio.activeBorder',
    inputActiveOptionBorder,
    nls.localize('radioActiveBorder', "Border color of the active radio option."));

export const radioInactiveForeground = registerColor('radio.inactiveForeground',
    null,
    nls.localize('radioInactiveForeground', "Foreground color of inactive radio option."));

export const radioInactiveBackground = registerColor('radio.inactiveBackground',
    null,
    nls.localize('radioInactiveBackground', "Background color of inactive radio option."));

export const radioInactiveBorder = registerColor('radio.inactiveBorder',
    { light: transparent(radioActiveForeground, .2), dark: transparent(FLOWKODE_ACCENT, .4), hcDark: transparent(radioActiveForeground, .4), hcLight: transparent(radioActiveForeground, .2) }, // Use FlowKode accent transparency
    nls.localize('radioInactiveBorder', "Border color of the inactive radio option."));

export const radioInactiveHoverBackground = registerColor('radio.inactiveHoverBackground',
    inputActiveOptionHoverBackground,
    nls.localize('radioHoverBackground', "Background color of inactive active radio option when hovering."));

export const checkboxBackground = registerColor('checkbox.background',
    selectBackground,
    nls.localize('checkbox.background', "Background color of checkbox widget."));

export const checkboxSelectBackground = registerColor('checkbox.selectBackground',
    editorWidgetBackground,
    nls.localize('checkbox.select.background', "Background color of checkbox widget when the element it's in is selected."));

export const checkboxForeground = registerColor('checkbox.foreground',
    selectForeground,
    nls.localize('checkbox.foreground', "Foreground color of checkbox widget."));

export const checkboxBorder = registerColor('checkbox.border',
    selectBorder,
    nls.localize('checkbox.border', "Border color of checkbox widget."));

export const checkboxSelectBorder = registerColor('checkbox.selectBorder',
    FLOWKODE_ACCENT, // FlowKode accent for selected checkbox border
    nls.localize('checkbox.select.border', "Border color of checkbox widget when the element it's in is selected."));

export const checkboxDisabledBackground = registerColor('checkbox.disabled.background',
    { op: ColorTransformType.Mix, color: checkboxBackground, with: checkboxForeground, ratio: 0.33 },
    nls.localize('checkbox.disabled.background', "Background of a disabled checkbox."));

export const checkboxDisabledForeground = registerColor('checkbox.disabled.foreground',
    { op: ColorTransformType.Mix, color: checkboxForeground, with: checkboxBackground, ratio: 0.33 },
    nls.localize('checkbox.disabled.foreground', "Foreground of a disabled checkbox."));


// ------ keybinding label

export const keybindingLabelBackground = registerColor('keybindingLabel.background',
    { dark: transparent(FLOWKODE_ACCENT, 0.1), light: new Color(new RGBA(221, 221, 221, 0.4)), hcDark: Color.transparent, hcLight: Color.transparent }, // FlowKode subtle key background
    nls.localize('keybindingLabelBackground', "Keybinding label background color. The keybinding label is used to represent a keyboard shortcut."));

export const keybindingLabelForeground = registerColor('keybindingLabel.foreground',
    { dark: FLOWKODE_ACCENT, light: Color.fromHex('#555555'), hcDark: Color.white, hcLight: foreground }, // FlowKode accent key text
    nls.localize('keybindingLabelForeground', "Keybinding label foreground color. The keybinding label is used to represent a keyboard shortcut."));

export const keybindingLabelBorder = registerColor('keybindingLabel.border',
    { dark: transparent(FLOWKODE_ACCENT, 0.6), light: new Color(new RGBA(204, 204, 204, 0.4)), hcDark: new Color(new RGBA(111, 195, 223)), hcLight: contrastBorder },
    nls.localize('keybindingLabelBorder', "Keybinding label border color. The keybinding label is used to represent a keyboard shortcut."));

export const keybindingLabelBottomBorder = registerColor('keybindingLabel.bottomBorder',
    { dark: transparent(FLOWKODE_ACCENT, 0.8), light: new Color(new RGBA(187, 187, 187, 0.4)), hcDark: new Color(new RGBA(111, 195, 223)), hcLight: foreground },
    nls.localize('keybindingLabelBottomBorder', "Keybinding label border bottom color. The keybinding label is used to represent a keyboard shortcut."));
