import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import React, { FC, useCallback } from 'react';
import type { CultureDto } from '@jellyfin/sdk/lib/generated-client/models/culture-dto';
import { LibraryViewSettings } from 'types/library';

import {
    type GroupedLanguageFilterOption,
    isLanguageFilterSelected,
    toggleLanguageFilterSelection
} from 'apps/modern/features/libraries/utils/languageFilterOptions';

interface FiltersLanguageOptionsProps {
    options: GroupedLanguageFilterOption[];
    cultures?: CultureDto[];
    filterKey: 'AudioLanguages' | 'SubtitleLanguages';
    libraryViewSettings: LibraryViewSettings;
    setLibraryViewSettings: React.Dispatch<React.SetStateAction<LibraryViewSettings>>;
}

const FiltersLanguageOptions: FC<FiltersLanguageOptionsProps> = ({
    options,
    cultures,
    filterKey,
    libraryViewSettings,
    setLibraryViewSettings
}) => {
    const selectedLanguages = libraryViewSettings?.Filters?.[filterKey];

    const onFiltersChange = useCallback(
        (values: string[], enabled: boolean) => {
            const existingValues = libraryViewSettings?.Filters?.[filterKey] ?? [];
            const updatedValues = toggleLanguageFilterSelection(
                values,
                existingValues,
                enabled,
                cultures
            );

            setLibraryViewSettings((prevState) => ({
                ...prevState,
                StartIndex: 0,
                Filters: {
                    ...prevState.Filters,
                    [filterKey]: updatedValues.length ? updatedValues : undefined
                }
            }));
        },
        [cultures, filterKey, libraryViewSettings?.Filters, setLibraryViewSettings]
    );

    return (
        <FormGroup>
            {options.map((filter) => (
                <FormControlLabel
                    key={filter.Values.join('|')}
                    control={
                        <Checkbox
                            checked={isLanguageFilterSelected(filter.Values, selectedLanguages)}
                            onChange={(event) => onFiltersChange(filter.Values, event.target.checked)}
                        />
                    }
                    label={filter.Name}
                />
            ))}
        </FormGroup>
    );
};

export default FiltersLanguageOptions;