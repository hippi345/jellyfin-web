import React, { FC } from 'react';
import type { CultureDto } from '@jellyfin/sdk/lib/generated-client/models/culture-dto';
import { LibraryViewSettings } from 'types/library';

import { type GroupedLanguageFilterOption } from 'apps/modern/features/libraries/utils/languageFilterOptions';

import FiltersLanguageOptions from './FiltersLanguageOptions';

interface FiltersAudioLanguagesProps {
    options: GroupedLanguageFilterOption[];
    cultures?: CultureDto[];
    libraryViewSettings: LibraryViewSettings;
    setLibraryViewSettings: React.Dispatch<React.SetStateAction<LibraryViewSettings>>;
}

const FiltersAudioLanguages: FC<FiltersAudioLanguagesProps> = (props) => (
    <FiltersLanguageOptions
        {...props}
        filterKey='AudioLanguages'
    />
);

export default FiltersAudioLanguages;