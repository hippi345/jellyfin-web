import type { CultureDto } from '@jellyfin/sdk/lib/generated-client/models/culture-dto';
import { describe, expect, it } from 'vitest';

import {
    getLanguageFilterValuesForApi,
    getMediaStreamLanguageCodes,
    groupLanguageFilterOptions,
    isLanguageFilterSelected,
    toggleLanguageFilterSelection
} from './languageFilterOptions';

const englishCulture: CultureDto = {
    DisplayName: 'English',
    Name: 'en',
    TwoLetterISOLanguageName: 'en',
    ThreeLetterISOLanguageName: 'eng',
    ThreeLetterISOLanguageNames: ['eng']
};

const germanCulture: CultureDto = {
    DisplayName: 'German',
    Name: 'de',
    TwoLetterISOLanguageName: 'de',
    ThreeLetterISOLanguageName: 'deu',
    ThreeLetterISOLanguageNames: ['deu', 'ger']
};

const testCultures = [englishCulture, germanCulture];

describe('groupLanguageFilterOptions', () => {
    it('merges equivalent ISO 639-1 and 639-2 codes into one entry', () => {
        const grouped = groupLanguageFilterOptions([
            { Name: 'English (en)', Value: 'en' },
            { Name: 'English (eng)', Value: 'eng' }
        ], testCultures);

        expect(grouped).toHaveLength(1);
        expect(grouped[0].Name).toBe('English');
        expect(grouped[0].Values).toEqual(['en', 'eng']);
    });

    it('keeps distinct languages separate', () => {
        const grouped = groupLanguageFilterOptions([
            { Name: 'English (en)', Value: 'en' },
            { Name: 'German (de)', Value: 'de' },
            { Name: 'German (ger)', Value: 'ger' }
        ], testCultures);

        expect(grouped).toHaveLength(2);
        expect(grouped.map((option) => option.Name)).toEqual(['English', 'German']);
        expect(grouped[1].Values).toEqual(['de', 'ger']);
    });

    it('groups by display name when cultures are unavailable', () => {
        const grouped = groupLanguageFilterOptions([
            { Name: 'English (en)', Value: 'en' },
            { Name: 'English (eng)', Value: 'eng' },
            { Name: 'German (de)', Value: 'de' }
        ]);

        expect(grouped).toHaveLength(2);
        expect(grouped[0].Values).toEqual(['en', 'eng']);
    });
});

describe('language filter selection helpers', () => {
    it('expands synonymous codes for API requests', () => {
        expect(getMediaStreamLanguageCodes('en', testCultures)).toEqual(
            expect.arrayContaining(['en', 'eng'])
        );
        expect(getLanguageFilterValuesForApi(['en'], testCultures)).toEqual(
            expect.arrayContaining(['en', 'eng'])
        );
    });

    it('selects and clears all synonymous codes together', () => {
        const selected = toggleLanguageFilterSelection(['en'], [], true, testCultures);
        expect(selected).toEqual(expect.arrayContaining(['en', 'eng']));
        expect(isLanguageFilterSelected(['eng'], selected)).toBe(true);

        const cleared = toggleLanguageFilterSelection(['en'], selected, false, testCultures);
        expect(cleared).toEqual([]);
        expect(isLanguageFilterSelected(['en'], cleared)).toBe(false);
    });
});