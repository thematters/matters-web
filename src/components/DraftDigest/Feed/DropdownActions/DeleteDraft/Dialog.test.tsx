import { describe, expect, it } from 'vitest'

import { fireEvent, render, screen } from '~/common/utils/test'
import { MOCK_DRAFT } from '~/stories/mocks'

import DeleteDraftDialog from './Dialog'

describe('<DeleteDraftDialog>', () => {
  it('interpolates the draft title in the confirmation message', () => {
    render(
      <DeleteDraftDialog draft={{ ...MOCK_DRAFT, title: 'UX Test Draft' }}>
        {({ openDialog }) => (
          <button type="button" onClick={openDialog}>
            Open
          </button>
        )}
      </DeleteDraftDialog>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByText(/UX Test Draft/)).toBeInTheDocument()
    expect(screen.queryByText(/\{title\}/)).not.toBeInTheDocument()
  })
})
