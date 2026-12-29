import { useEffect, useState } from 'react';

import { nextMonth, sheetForMonth } from '@actual-app/core/shared/months';

import { envelopeBudget } from '#spreadsheet/bindings';

import { useSpreadsheet } from './useSpreadsheet';

/**
 * Whether an envelope budget month has overspending that To Budget can cover.
 * Next month's sheet already adds it up, with the currency lines of every
 * category and without the balances that roll over.
 */
export function useHasOverspending(month: string): boolean {
  const spreadsheet = useSpreadsheet();
  const [hasOverspending, setHasOverspending] = useState(false);

  useEffect(() => {
    setHasOverspending(false);
    return spreadsheet.bind(
      sheetForMonth(nextMonth(month)),
      envelopeBudget.lastMonthOverspent,
      result => {
        setHasOverspending(
          typeof result.value === 'number' && result.value < 0,
        );
      },
    );
  }, [month, spreadsheet]);

  return hasOverspending;
}
