import React, { FC } from 'react';
import type { CultureDto } from '@jellyfin/sdk/lib/generated-client/models/culture-dto';
import { LibraryViewSettings } from 'types/library';

import { type GroupedLanguageFilterOption } from 'apps/modern/features/libraries/utils/languageFilterOptions';

import FiltersLanguageOptions from './FiltersLanguageOptions';

interface FiltersSubtitleLanguagesProps {
    options: GroupedLanguageFilterOption[];
    cultures?: CultureDto[];
    libraryViewSettings: LibraryViewSettings;
    setLibraryViewSettings: React.Dispatch<React.SetStateAction<LibraryViewSettings>>;
}

const FiltersSubtitleLanguages: FC<FiltersSubtitleLanguagesProps> = (props) => (
    <FiltersLanguageOptions
        {...props}
        filterKey='SubtitleLanguages'
    />
);

export default FiltersSubtitleLanguages;