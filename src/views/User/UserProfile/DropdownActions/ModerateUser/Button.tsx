import { useQuery } from '@apollo/client'
import gql from 'graphql-tag'
import { FormattedMessage } from 'react-intl'

import IconWarn from '@/public/static/icons/24px/warn.svg'
import { Icon, Menu } from '~/components'
import { UserModerationQuery, UserState } from '~/gql/graphql'

import { OpenModerateUserDialogWithProps } from './Dialog'

// Queried on its own rather than in the root viewer query, so that the menu
// item is the only thing affected when it fails
export const USER_MODERATION = gql`
  query UserModeration($id: ID!) {
    viewer {
      id
      features {
        accountModerator
      }
    }
    user: node(input: { id: $id }) {
      ... on User {
        id
        status {
          state
        }
      }
    }
  }
`

interface ModerateUserButtonProps {
  id: string
  openDialog: (props: OpenModerateUserDialogWithProps) => void
}

const ModerateUserButton = ({ id, openDialog }: ModerateUserButtonProps) => {
  const { data } = useQuery<UserModerationQuery>(USER_MODERATION, {
    variables: { id },
  })

  const isModerator = data?.viewer?.features.accountModerator
  const state =
    data?.user?.__typename === 'User' ? data.user.status?.state : undefined
  const isBanned = state === UserState.Banned

  if (!isModerator || (state !== UserState.Active && !isBanned)) {
    return null
  }

  return (
    <Menu.Item
      text={
        <FormattedMessage defaultMessage="Freeze or ban user" id="R7L1cO" />
      }
      icon={<Icon icon={IconWarn} size={20} />}
      textColor="red"
      textActiveColor="redDark"
      onClick={() => openDialog({ isBanned })}
      ariaHasPopup="dialog"
    />
  )
}

export default ModerateUserButton
