import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SheetNameProvider } from '#hooks/useSheetName';
import { TestProviders } from '#mocks';

import { ToBudgetMenu } from './ToBudgetMenu';

// Values are keyed by the fully qualified cell name
let sheetValues: Record<string, number | null> = {};

vi.mock('#hooks/useSpreadsheet', () => {
  const spreadsheet = {
    bind: (
      sheetName: string,
      binding: string | { name: string },
      callback: (result: { name: string; value: number | null }) => void,
    ) => {
      const cell = typeof binding === 'string' ? binding : binding.name;
      const name = `${sheetName}!${cell}`;
      callback({ name, value: sheetValues[name] ?? null });
      return vi.fn();
    },
  };
  return { useSpreadsheet: () => spreadsheet };
});

function renderMenu() {
  const onCoverAll = vi.fn<() => void>();
  render(
    <TestProviders>
      <SheetNameProvider name="budget202412">
        <ToBudgetMenu
          month="2024-12"
          onTransfer={vi.fn()}
          onCover={vi.fn()}
          onHoldBuffer={vi.fn()}
          onResetHoldBuffer={vi.fn()}
          onCoverAll={onCoverAll}
        />
      </SheetNameProvider>
    </TestProviders>,
  );
  return { onCoverAll };
}

describe('ToBudgetMenu', () => {
  beforeEach(() => {
    sheetValues = {
      'budget202412!to-budget': 50000,
      'budget202412!buffered': 1000,
      'budget202412!buffered-selected': 1000,
      'budget202501!last-month-overspent': -2500,
    };
  });

  it('offers covering all overspending below resetting the buffer', async () => {
    const { onCoverAll } = renderMenu();

    const reset = screen.getByText("Reset next month's buffer");
    const coverAll = screen.getByText('Cover all overspending');
    expect(
      reset.compareDocumentPosition(coverAll) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await userEvent.click(coverAll);
    expect(onCoverAll).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['nothing is overspent', 'budget202501!last-month-overspent', 0],
    ['To Budget is empty', 'budget202412!to-budget', 0],
  ])('hides it when %s', (_, cell, amount) => {
    sheetValues[cell] = amount;
    renderMenu();
    expect(screen.queryByText('Cover all overspending')).toBeNull();
  });
});
