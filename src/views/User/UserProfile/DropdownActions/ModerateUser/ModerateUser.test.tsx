import { MockedProvider, MockedResponse } from '@apollo/client/testing'
import { describe, expect, it, vi } from 'vitest'

import { fireEvent, render, screen, waitFor } from '~/common/utils/test'
import { ModerateUserAction, UserState } from '~/gql/graphql'

import { ModerateUser } from './'
import { USER_MODERATION } from './Button'
import { MODERATE_USER } from './Dialog'

const ID = 'target-id'

const queryMock = (
  accountModerator: boolean,
  state: UserState
): MockedResponse => ({
  request: { query: USER_MODERATION, variables: { id: ID } },
  result: {
    data: {
      viewer: {
        __typename: 'User',
        id: 'viewer-id',
        features: { __typename: 'UserFeatures', accountModerator },
      },
      user: {
        __typename: 'User',
        id: ID,
        status: { __typename: 'UserStatus', state },
      },
    },
  },
})

const mutationMock = (
  variables: object,
  state: UserState,
  onCall: () => void
): MockedResponse => ({
  request: {
    query: MODERATE_USER,
    variables: { input: { id: ID, ...variables } },
  },
  result: () => {
    onCall()
    return {
      data: {
        moderateUser: {
          __typename: 'User',
          id: ID,
          status: { __typename: 'UserStatus', state },
        },
      },
    }
  },
})

const setup = (mocks: MockedResponse[]) =>
  render(
    <MockedProvider mocks={mocks}>
      <ModerateUser.Dialog id={ID} userName="spammer">
        {({ openDialog }) => (
          <ModerateUser.Button id={ID} openDialog={openDialog} />
        )}
      </ModerateUser.Dialog>
    </MockedProvider>
  )

const openDialog = async () =>
  fireEvent.click(
    await screen.findByRole('menuitem', { name: 'Freeze or ban user' })
  )

// `useId` is mocked to a constant in tests, so labels can't identify a radio
const getOptions = () => screen.getAllByRole<HTMLInputElement>('radio')
const choose = (value: string) =>
  fireEvent.click(getOptions().find((option) => option.value === value)!)

const confirm = () =>
  fireEvent.click(screen.getAllByRole('button', { name: 'Confirm' })[0])

describe('<ModerateUser>', () => {
  it.each([
    ['viewer is not a moderator', false, UserState.Active],
    ['target is frozen', true, UserState.Frozen],
    ['target is archived', true, UserState.Archived],
  ])('should hide the button if %s', async (_, isModerator, state) => {
    setup([queryMock(isModerator, state)])

    // let the query settle
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('should freeze without ban days', async () => {
    const onCall = vi.fn()
    setup([
      queryMock(true, UserState.Active),
      mutationMock(
        { action: ModerateUserAction.Freeze },
        UserState.Frozen,
        onCall
      ),
    ])
    await openDialog()

    // an action must be picked first
    confirm()
    expect(onCall).not.toHaveBeenCalled()

    choose('freeze')
    confirm()
    await waitFor(() => expect(onCall).toHaveBeenCalledOnce())
  })

  it('should ban for the selected days', async () => {
    const onCall = vi.fn()
    setup([
      queryMock(true, UserState.Active),
      mutationMock(
        { action: ModerateUserAction.Ban, banDays: 7 },
        UserState.Banned,
        onCall
      ),
    ])
    await openDialog()

    choose('7')
    confirm()
    await waitFor(() => expect(onCall).toHaveBeenCalledOnce())
  })

  it('should only offer freezing for a banned user', async () => {
    setup([queryMock(true, UserState.Banned)])
    await openDialog()

    expect(getOptions().map(({ value }) => value)).toEqual(['freeze'])
  })
})
