import { Transform } from 'class-transformer';
import { SortDirection } from '../../dto/pagination.request.dto';

const ALLOWED_SORT_FIELD = [
  'avgScores',
  'sumScore',
  'winsCount',
  'lossesCount',
  'gamesCount',
] as const;

export type SortParam = {
  field: (typeof ALLOWED_SORT_FIELD)[number];
  direction: SortDirection;
};

export const ParseSortParams = () =>
  Transform(
    ({ value }: { value: string | string[] | undefined }): SortParam[] => {
      const defaultSort: SortParam[] = [
        { field: 'avgScores', direction: SortDirection.Desc },
      ];

      if (!value) return defaultSort;

      const sortParams = Array.isArray(value) ? value : [value];
      const result: SortParam[] = [];

      for (const param of sortParams) {
        const parts: string[] = param.trim().split(/\s+/);
        const field = parts[0];
        const direction = parts[1];

        if (
          !field ||
          !ALLOWED_SORT_FIELD.includes(field as SortParam['field'])
        ) {
          continue;
        }

        result.push({
          field: field as SortParam['field'],
          direction:
            direction?.toLowerCase() === 'desc'
              ? SortDirection.Desc
              : SortDirection.Asc,
        });
      }

      return result.length ? result : defaultSort;
    },
  );
