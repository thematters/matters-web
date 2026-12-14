import gql from 'graphql-tag'
import { useState } from 'react'
import { FormattedMessage } from 'react-intl'

import { ERROR_CODES } from '~/common/enums'
import { Dialog, Form, toast, useDialogSwitch, useMutation } from '~/components'
import {
  ModerateUserAction,
  ModerateUserMutation,
  ModerateUserMutationVariables,
} from '~/gql/graphql'

export const MODERATE_USER = gql`
  mutation ModerateUser($id: ID!, $action: ModerateUserAction!, $banDays: Int) {
    moderateUser(input: { id: $id, action: $action, banDays: $banDays }) {
      id
      status {
        state
      }
    }
  }
`

const FREEZE = 'freeze'
const BAN_DAYS = [1, 7, 30, 90, 180]
// same value as the permanent ban in OSS
const PERMANENT_BAN_DAYS = 36500

export type OpenModerateUserDialogWithProps = {
  isBanned: boolean
}

export interface ModerateUserDialogProps {
  id: string
  userName: string
  children: ({
    openDialog,
  }: {
    openDialog: (props: OpenModerateUserDialogWithProps) => void
  }) => React.ReactNode
}

const ModerateUserDialog = ({
  id,
  userName,
  children,
}: ModerateUserDialogProps) => {
  const { show, openDialog, closeDialog } = useDialogSwitch(false)
  const [isBanned, setIsBanned] = useState(false)
  // either `freeze` or the number of days to ban
  const [choice, setChoice] = useState('')

  const [moderateUser, { loading }] = useMutation<
    ModerateUserMutation,
    ModerateUserMutationVariables
  >(MODERATE_USER, undefined, {
    showLoginToast: false,
    customErrors: {
      [ERROR_CODES.FORBIDDEN]: (
        <FormattedMessage
          defaultMessage="You can't freeze or ban this user"
          id="kfutBc"
        />
      ),
    },
  })

  const openDialogWithProps = ({
    isBanned,
  }: OpenModerateUserDialogWithProps) => {
    setIsBanned(isBanned)
    setChoice('')
    openDialog()
  }

  const onConfirm = async () => {
    try {
      await moderateUser({
        variables:
          choice === FREEZE
            ? { id, action: ModerateUserAction.Freeze }
            : { id, action: ModerateUserAction.Ban, banDays: Number(choice) },
      })
    } catch {
      // toasted and reported by `useMutation`
      return
    }

    toast.success({
      message:
        choice === FREEZE ? (
          <FormattedMessage defaultMessage="User is frozen" id="eP9hmc" />
        ) : (
          <FormattedMessage defaultMessage="User is banned" id="4m7KGo" />
        ),
    })
    closeDialog()
  }

  const freezeOption = {
    label: <FormattedMessage defaultMessage="Freeze account" id="Ny64VO" />,
    value: FREEZE,
  }
  const banOptions = [
    ...BAN_DAYS.map((days) => ({
      label: (
        <FormattedMessage
          defaultMessage="Ban for {days, plural, one {# day} other {# days}}"
          id="SE1c1Q"
          values={{ days }}
        />
      ),
      value: `${days}`,
    })),
    {
      label: <FormattedMessage defaultMessage="Ban permanently" id="6i3BTk" />,
      value: `${PERMANENT_BAN_DAYS}`,
    },
  ]

  const confirmProps = {
    text: <FormattedMessage defaultMessage="Confirm" id="N2IrpM" />,
    color: choice ? ('red' as const) : ('greyDarker' as const),
    onClick: onConfirm,
    loading,
    disabled: !choice || loading,
  }

  return (
    <>
      {children({ openDialog: openDialogWithProps })}

      <Dialog isOpen={show} onDismiss={closeDialog}>
        <Dialog.Header
          title={
            <FormattedMessage defaultMessage="Freeze or ban user" id="R7L1cO" />
          }
        />

        <Dialog.Content>
          <Form.RadioGroup
            name="moderate-user"
            label={
              <FormattedMessage
                defaultMessage="Choose an action for @{userName}. The user will be notified, and only the Matters team can undo it."
                id="Rq6HUh"
                values={{ userName }}
              />
            }
            // a banned user can only be escalated to frozen
            options={isBanned ? [freezeOption] : [freezeOption, ...banOptions]}
            currentValue={choice}
            onChange={(e) => setChoice(e.target.value)}
          />
        </Dialog.Content>

        <Dialog.Footer
          closeDialog={closeDialog}
          btns={<Dialog.RoundedButton {...confirmProps} />}
          smUpBtns={<Dialog.TextButton {...confirmProps} />}
        />
      </Dialog>
    </>
  )
}

export default ModerateUserDialog
