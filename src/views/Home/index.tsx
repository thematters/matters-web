import { useContext } from 'react'
import { useIntl } from 'react-intl'

import IMAGE_INTRO from '@/public/static/images/intro.jpg'
import {
  Announcements,
  Head,
  LanguageContext,
  Layout,
  Spacer,
  useChannels,
  useRoute,
  ViewerContext,
} from '~/components'

import Feed from './Feed'
import Sidebar from './Sidebar'

const Home = ({
  showRecommendation = true,
}: {
  showRecommendation?: boolean
} = {}) => {
  const { isInPath, getQuery } = useRoute()
  const viewer = useContext(ViewerContext)
  const isAuthed = viewer.isAuthed
  const isInNewest = isInPath('NEWEST')
  const isInChannel = isInPath('CHANNEL')
  const isInFeatured = isInPath('FEATURED') || (!isAuthed && isInPath('HOME'))
  const isInHottest = isInPath('HOTTEST')
  const { lang } = useContext(LanguageContext)
  const intl = useIntl()
  const shortHash = getQuery('shortHash')
  const { channels } = useChannels()
  const channel = channels?.find((channel) => channel.shortHash === shortHash)
  const channelTitle =
    isInChannel &&
    (channel?.__typename === 'CurationChannel' ||
      channel?.__typename === 'TopicChannel')
      ? lang === 'zh_hans'
        ? channel.nameZhHans
        : lang === 'zh_hant'
          ? channel.nameZhHant
          : channel.nameEn
      : undefined
  const homeTitle = intl.formatMessage({
    defaultMessage: 'Decentralized writing community',
    id: '5PISh2',
    description: 'src/views/Home/index.tsx',
  })
  return (
    <Layout.Main
      aside={
        <>
          {(isInNewest || isInFeatured || isInHottest) && (
            <Spacer size="sp44" />
          )}
          {isInChannel && <Spacer size="sp16" />}
          <Announcements />
          {showRecommendation && <Sidebar.Authors />}
          {showRecommendation && <Sidebar.Tags />}
          <Sidebar.Billboard />
          <Spacer size="sp32" />
        </>
      }
    >
      <Head image={IMAGE_INTRO.src} title={channelTitle || homeTitle} />

      <Feed showRecommendation={showRecommendation} />
    </Layout.Main>
  )
}

export default Home
