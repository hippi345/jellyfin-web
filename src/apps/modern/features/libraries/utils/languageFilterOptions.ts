import type { CultureDto } from '@jellyfin/sdk/lib/generated-client/models/culture-dto';
import type { NameValuePair } from '@jellyfin/sdk/lib/generated-client/models/name-value-pair';

export interface GroupedLanguageFilterOption {
    Name: string;
    Values: string[];
}

const UNDETERMINED_LANGUAGE = 'und';

function compareLanguageCodes(a: string, b: string): number {
    return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

function cultureMatchesCode(culture: CultureDto, code: string): boolean {
    if (culture.TwoLetterISOLanguageName &&
        culture.TwoLetterISOLanguageName.localeCompare(code, undefined, { sensitivity: 'base' }) === 0) {
        return true;
    }

    if (culture.ThreeLetterISOLanguageName &&
        culture.ThreeLetterISOLanguageName.localeCompare(code, undefined, { sensitivity: 'base' }) === 0) {
        return true;
    }

    return culture.ThreeLetterISOLanguageNames?.some(
        (name) => name.localeCompare(code, undefined, { sensitivity: 'base' }) === 0
    ) ?? false;
}

function findCultureForCode(code: string, cultures: CultureDto[]): CultureDto | undefined {
    return cultures.find((culture) => cultureMatchesCode(culture, code));
}

export function getLanguageGroupKey(code: string, cultures: CultureDto[]): string {
    if (code.localeCompare(UNDETERMINED_LANGUAGE, undefined, { sensitivity: 'base' }) === 0) {
        return UNDETERMINED_LANGUAGE;
    }

    const culture = findCultureForCode(code, cultures);
    if (culture?.TwoLetterISOLanguageName) {
        return culture.TwoLetterISOLanguageName.toLowerCase();
    }

    return code.toLowerCase();
}

function getDisplayNameFromFilterOption(option: NameValuePair): string {
    const name = option.Name ?? option.Value ?? '';
    const match = /^(.+?)\s*\([^)]+\)$/.exec(name);

    return match ? match[1].trim() : name;
}

function getDisplayNameForCode(code: string, cultures: CultureDto[]): string | undefined {
    return findCultureForCode(code, cultures)?.DisplayName;
}

/** Mirrors {@link GetMediaStreamLanguageCodes} on the Jellyfin server. */
export function getMediaStreamLanguageCodes(language: string, cultures: CultureDto[]): string[] {
    if (language.localeCompare(UNDETERMINED_LANGUAGE, undefined, { sensitivity: 'base' }) === 0) {
        return [UNDETERMINED_LANGUAGE];
    }

    const culture = findCultureForCode(language, cultures);
    if (!culture) {
        return [language];
    }

    const codes = new Set<string>([language]);
    const tag = culture.TwoLetterISOLanguageName;

    if (tag) {
        const separator = tag.indexOf('-');
        if (separator > 0) {
            codes.add(tag);
        }

        culture.ThreeLetterISOLanguageNames?.forEach((code) => codes.add(code));

        if (separator > 0) {
            const baseCulture = findCultureForCode(tag.slice(0, separator), cultures);
            baseCulture?.ThreeLetterISOLanguageNames?.forEach((code) => codes.add(code));
        }
    }

    return Array.from(codes);
}

export function groupLanguageFilterOptions(
    options: NameValuePair[],
    cultures: CultureDto[] = []
): GroupedLanguageFilterOption[] {
    const groups = new Map<string, { name: string; values: Set<string> }>();

    for (const option of options) {
        if (option.Value == null) {
            continue;
        }

        const value = option.Value;
        const groupKey = cultures.length > 0 ?
            getLanguageGroupKey(value, cultures) :
            getDisplayNameFromFilterOption(option).toLowerCase();
        const displayName = (cultures.length > 0 ?
            getDisplayNameForCode(value, cultures) :
            undefined) ?? getDisplayNameFromFilterOption(option);

        const group = groups.get(groupKey);
        if (group) {
            group.values.add(value);
            if (!group.name && displayName) {
                group.name = displayName;
            }
        } else {
            groups.set(groupKey, { name: displayName, values: new Set([value]) });
        }
    }

    return Array.from(groups.values())
        .map((group) => ({
            Name: group.name,
            Values: Array.from(group.values).sort(compareLanguageCodes)
        }))
        .sort((a, b) => a.Name.localeCompare(b.Name));
}

export function isLanguageFilterSelected(
    values: string[],
    selectedLanguages?: string[]
): boolean {
    if (!selectedLanguages?.length) {
        return false;
    }

    return values.some((value) => selectedLanguages.includes(value));
}

export function getLanguageFilterValuesForApi(
    values: string[],
    cultures: CultureDto[] = []
): string[] {
    const expanded = new Set<string>();

    for (const value of values) {
        for (const code of getMediaStreamLanguageCodes(value, cultures)) {
            expanded.add(code);
        }
    }

    return Array.from(expanded).sort(compareLanguageCodes);
}

export function toggleLanguageFilterSelection(
    values: string[],
    selectedLanguages: string[],
    enabled: boolean,
    cultures: CultureDto[] = []
): string[] {
    const apiValues = getLanguageFilterValuesForApi(values, cultures);

    if (enabled) {
        const updated = new Set(selectedLanguages);
        apiValues.forEach((value) => updated.add(value));
        return Array.from(updated).sort(compareLanguageCodes);
    }

    return selectedLanguages
        .filter((value) => !apiValues.some(
            (apiValue) => apiValue.localeCompare(value, undefined, { sensitivity: 'base' }) === 0
        ))
        .sort(compareLanguageCodes);
}