import gql from 'graphql-tag'
import dynamic from 'next/dynamic'
import { useContext } from 'react'
import { FormattedMessage, useIntl } from 'react-intl'

import IconMore from '@/public/static/icons/24px/more.svg'
import IconShare from '@/public/static/icons/24px/share.svg'
import {
  Button,
  Dropdown,
  EditProfileDialog,
  Icon,
  Menu,
  ShareDialog,
  ShareDialogProps,
  SpinnerBlock,
  ViewerContext,
  withDialog,
} from '~/components'
import { BlockUser } from '~/components/BlockUser'
import { BlockUserDialogProps } from '~/components/BlockUser/Dialog'
import {
  DropdownActionsUserPrivateFragment,
  DropdownActionsUserPublicFragment,
} from '~/gql/graphql'

import type { ArchiveUserDialogProps } from './ArchiveUser/Dialog'
import { ModerateUser } from './ModerateUser'
import type {
  ModerateUserDialogProps,
  OpenModerateUserDialogWithProps,
} from './ModerateUser/Dialog'
import type {
  OpenToggleCommunityWatchDialogWithProps,
  ToggleCommunityWatchDialogProps,
} from './ToggleCommunityWatch/Dialog'
import type {
  OpenToggleFreezeUserDialogWithProps,
  ToggleFreezeUserDialogProps,
} from './ToggleFreezeUser/Dialog'
import type {
  OpenToggleRestrictUserDialogWithProps,
  ToggleRestrictUserDialogProps,
} from './ToggleRestrictUser/Dialog'

const isAdminView = process.env.NEXT_PUBLIC_ADMIN_VIEW === 'true'

const DynamicToggleFreezeUserButton = dynamic(
  () => import('./ToggleFreezeUser/Button'),
  { loading: () => <SpinnerBlock /> }
)
const DynamicToggleFreezeUserDialog = dynamic(
  () => import('./ToggleFreezeUser/Dialog'),
  { loading: () => <SpinnerBlock /> }
)
const DynamicToggleRestrictUserButton = dynamic(
  () => import('./ToggleRestrictUser/Button'),
  { loading: () => <SpinnerBlock /> }
)
const DynamicToggleRestrictUserDialog = dynamic(
  () => import('./ToggleRestrictUser/Dialog'),
  { loading: () => <SpinnerBlock /> }
)
const DynamicArchiveUserButton = dynamic(() => import('./ArchiveUser/Button'), {
  loading: () => <SpinnerBlock />,
})
const DynamicArchiveUserDialog = dynamic(() => import('./ArchiveUser/Dialog'), {
  loading: () => <SpinnerBlock />,
})
const DynamicToggleCommunityWatchButton = dynamic(
  () => import('./ToggleCommunityWatch/Button'),
  { loading: () => <SpinnerBlock /> }
)
const DynamicToggleCommunityWatchDialog = dynamic(
  () => import('./ToggleCommunityWatch/Dialog'),
  { loading: () => <SpinnerBlock /> }
)

interface DropdownActionsProps {
  user: DropdownActionsUserPublicFragment &
    Partial<DropdownActionsUserPrivateFragment>
  isMe: boolean
  isInAside?: boolean
}

interface DialogProps {
  openBlockUserDialog: () => void
  openShareDialog: () => void
  openModerateUserDialog: (props: OpenModerateUserDialogWithProps) => void
}

interface Controls {
  hasEditProfile: boolean
  hasBlockUser: boolean
  hasModerateUser: boolean
}

interface AdminProps {
  openToggleCommunityWatchDialog: (
    props: OpenToggleCommunityWatchDialogWithProps
  ) => void
  openToggleFreezeDialog: (props: OpenToggleFreezeUserDialogWithProps) => void
  openToggleRestrictDialog: (
    props: OpenToggleRestrictUserDialogWithProps
  ) => void
  openArchiveDialog: () => void
}

type BaseDropdownActionsProps = DropdownActionsProps &
  DialogProps &
  Controls &
  AdminProps

const fragments = {
  user: {
    public: gql`
      fragment DropdownActionsUserPublic on User {
        id
        ...BlockUserPublic
        ...EditProfileDialogUserPublic
      }
      ${BlockUser.fragments.user.public}
      ${EditProfileDialog.fragments.user}
    `,
    private: gql`
      fragment DropdownActionsUserPrivate on User {
        id
        ...BlockUserPrivate
      }
      ${BlockUser.fragments.user.private}
    `,
  },
}

const BaseDropdownActions = ({
  user,
  isMe,
  isInAside = false,

  hasBlockUser,
  hasModerateUser,

  openBlockUserDialog,
  openShareDialog,
  openModerateUserDialog,

  // admin
  openToggleCommunityWatchDialog,
  openToggleFreezeDialog,
  openToggleRestrictDialog,
  openArchiveDialog,
}: BaseDropdownActionsProps) => {
  const viewer = useContext(ViewerContext)
  const intl = useIntl()

  const Content = () => (
    <Menu>
      <Menu.Item
        onClick={openShareDialog}
        ariaHasPopup="dialog"
        textColor="greyDarker"
        textActiveColor="black"
        spacing={[8, 16]}
        text={<FormattedMessage defaultMessage="Share" id="OKhRC6" />}
        icon={<Icon icon={IconShare} size={20} />}
      />

      {hasBlockUser && (
        <BlockUser.Button user={user} openDialog={openBlockUserDialog} />
      )}

      {/* renders nothing unless the viewer is an account moderator */}
      {hasModerateUser && (
        <ModerateUser.Button id={user.id} openDialog={openModerateUserDialog} />
      )}

      {/* admin */}
      {isAdminView && viewer.isAdmin && (
        <>
          <Menu.Divider />
          <DynamicToggleCommunityWatchButton
            id={user.id}
            openDialog={openToggleCommunityWatchDialog}
          />
          <DynamicToggleRestrictUserButton
            id={user.id}
            openDialog={openToggleRestrictDialog}
          />
          <DynamicToggleFreezeUserButton
            id={user.id}
            openDialog={openToggleFreezeDialog}
          />
          <DynamicArchiveUserButton openDialog={openArchiveDialog} />
        </>
      )}
    </Menu>
  )

  return (
    <Dropdown content={<Content />}>
      {({ openDropdown, ref }) => {
        return (
          <>
            {isInAside && isMe && (
              <Button
                textColor="greyDarker"
                textActiveColor="green"
                aria-label={intl.formatMessage({
                  defaultMessage: 'More Actions',
                  id: 'A7ugfn',
                })}
                onClick={openDropdown}
                ref={ref}
              >
                <Icon icon={IconMore} size={22} />
              </Button>
            )}
            {isInAside && !isMe && (
              <Button
                spacing={[8, 8]}
                textColor="greyDarker"
                textActiveColor="black"
                borderWidth="md"
                borderColor="greyDarker"
                borderActiveColor="black"
                aria-label={intl.formatMessage({
                  defaultMessage: 'More Actions',
                  id: 'A7ugfn',
                })}
                onClick={openDropdown}
                ref={ref}
              >
                <Icon icon={IconMore} size={22} />
              </Button>
            )}
            {!isInAside && (
              <Button
                spacing={[8, 8]}
                textColor="greyDarker"
                textActiveColor="black"
                borderWidth="md"
                borderColor="greyDarker"
                borderActiveColor="black"
                aria-label={intl.formatMessage({
                  defaultMessage: 'More Actions',
                  id: 'A7ugfn',
                })}
                onClick={openDropdown}
                ref={ref}
              >
                <Icon icon={IconMore} />
              </Button>
            )}
          </>
        )
      }}
    </Dropdown>
  )
}

const DropdownActions = ({ user, isMe, isInAside }: DropdownActionsProps) => {
  const viewer = useContext(ViewerContext)

  const controls = {
    hasEditProfile: isMe,
    hasBlockUser: !!viewer.id && !isMe,
    hasModerateUser: viewer.isActive && !isMe,
  }

  const WithShare = withDialog<Omit<ShareDialogProps, 'children'>>(
    BaseDropdownActions as React.ComponentType<object>,
    ShareDialog,
    { title: user.displayName ? `${user.displayName} - Matters` : '' },
    ({ openDialog }) => ({
      user,
      isMe,
      isInAside,
      ...controls,
      openShareDialog: openDialog,
    })
  )
  const WithBlockUser = withDialog<Omit<BlockUserDialogProps, 'children'>>(
    WithShare,
    BlockUser.Dialog,
    { user },
    ({ openDialog }) => ({ openBlockUserDialog: openDialog })
  )
  const WithModerateUser = withDialog<
    Omit<ModerateUserDialogProps, 'children'>
  >(
    WithBlockUser,
    ModerateUser.Dialog as React.ComponentType<
      Omit<ModerateUserDialogProps, 'children'> & {
        children: (props: { openDialog: () => void }) => React.ReactNode
      }
    >,
    { id: user.id, userName: user.userName! },
    ({ openDialog }) => ({ openModerateUserDialog: openDialog })
  )

  // exclude admin code on build
  if (!isAdminView || !viewer.isAdmin) {
    return <WithModerateUser />
  }

  /**
   * ADMIN ONLY
   */
  const WithToggleCommunityWatch = withDialog<
    Omit<ToggleCommunityWatchDialogProps, 'children'>
  >(
    WithModerateUser,
    DynamicToggleCommunityWatchDialog as React.ComponentType<
      Omit<ToggleCommunityWatchDialogProps, 'children'> & {
        children: (props: { openDialog: () => void }) => React.ReactNode
      }
    >,
    { id: user.id, userName: user.userName! },
    ({ openDialog }) => ({ openToggleCommunityWatchDialog: openDialog })
  )
  const WithToggleFreeze = withDialog<
    Omit<ToggleFreezeUserDialogProps, 'children'>
  >(
    WithToggleCommunityWatch,
    DynamicToggleFreezeUserDialog as React.ComponentType<
      Omit<ToggleFreezeUserDialogProps, 'children'> & {
        children: (props: { openDialog: () => void }) => React.ReactNode
      }
    >,
    { id: user.id, userName: user.userName! },
    ({ openDialog }) => ({ openToggleFreezeDialog: openDialog })
  )
  const WithToggleRestrict = withDialog<
    Omit<ToggleRestrictUserDialogProps, 'children'>
  >(
    WithToggleFreeze,
    DynamicToggleRestrictUserDialog as React.ComponentType<
      Omit<ToggleRestrictUserDialogProps, 'children'> & {
        children: (props: { openDialog: () => void }) => React.ReactNode
      }
    >,
    { id: user.id, userName: user.userName! },
    ({ openDialog }) => ({ openToggleRestrictDialog: openDialog })
  )
  const WithArchiveUser = withDialog<Omit<ArchiveUserDialogProps, 'children'>>(
    WithToggleRestrict,
    DynamicArchiveUserDialog,
    { id: user.id, userName: user.userName! },
    ({ openDialog }) => ({ openArchiveDialog: openDialog })
  )

  return <WithArchiveUser />
}

DropdownActions.fragments = fragments

export default DropdownActions
