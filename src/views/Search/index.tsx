import _uniq from 'lodash/uniq'
import _without from 'lodash/without'
import { useContext, useEffect, useState } from 'react'
import { useIntl } from 'react-intl'

import {
  SEARCH_HISTORY_DISPLAY_LENGTH,
  SEARCH_HISTORY_LENGTH,
  STORAGE_KEY_SEARCH_HISTORY,
} from '~/common/enums'
import { storage } from '~/common/utils'
import {
  Head,
  Layout,
  Media,
  SearchBar,
  SearchHistory,
  useRoute,
  ViewerContext,
} from '~/components'

import AggregateResults from './AggregateResults'
import styles from './styles.module.css'

const Search = () => {
  const viewer = useContext(ViewerContext)
  const intl = useIntl()
  const storageKey = STORAGE_KEY_SEARCH_HISTORY + '_' + viewer.id

  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [showSearchQuickResult, setShowSearchQuickResult] = useState(false)

  const updateSearchHistory = (value: string[]) => {
    storage.set(storageKey, value)
    setSearchHistory(value)
  }

  const addSearchHistory = (searchKey: string) => {
    const nsh = _uniq([
      searchKey,
      ...(storage.get<string[]>(storageKey) || []),
    ]).slice(0, SEARCH_HISTORY_LENGTH)
    updateSearchHistory(nsh)
  }

  const removeSearchHistory = (searchKey: string) => {
    const nsh = _without(searchHistory, searchKey)
    updateSearchHistory(nsh)
  }

  const { getQuery } = useRoute()
  const q = getQuery('q')

  const isHistory = !q
  const isAggregate = !isHistory
  const searchTitle = q
    ? intl.formatMessage(
        {
          defaultMessage: 'Search results for "{q}"',
          id: 'iHjSj7',
          description: 'src/views/Search/index.tsx',
        },
        { q }
      )
    : intl.formatMessage({
        defaultMessage: 'Search',
        id: 'xmcVZ0',
      })
  const searchDescription = q
    ? intl.formatMessage(
        {
          defaultMessage: 'Articles, users and tags matching "{q}" on Matters',
          id: '+VOH8b',
          description: 'src/views/Search/index.tsx',
        },
        { q }
      )
    : intl.formatMessage({
        defaultMessage: 'Search articles, users and tags on Matters',
        id: '8ta4QE',
        description: 'src/views/Search/index.tsx',
      })

  useEffect(() => {
    if (!isHistory) return

    const history = storage.get<string[]>(storageKey)

    if (history) {
      setSearchHistory(history)
    }
  }, [storageKey])

  useEffect(() => {
    if (!isAggregate) return

    addSearchHistory(q)
  }, [isAggregate, q, storageKey])

  return (
    <Layout.Main>
      <Head
        title={searchTitle}
        description={searchDescription}
        path="/search"
        noindex={!!q}
      />
      <Media lessThan="md">
        <Layout.Header
          right={
            <section className={styles.layoutHeaderRight}>
              <SearchBar
                hasDropdown={false}
                setShowSearchQuickResult={setShowSearchQuickResult}
              />
            </section>
          }
        />
      </Media>

      {isHistory && !showSearchQuickResult && (
        <Media lessThan="md">
          <SearchHistory
            data={searchHistory?.slice(0, SEARCH_HISTORY_DISPLAY_LENGTH)}
            removeSearchHistoryItem={removeSearchHistory}
          />
        </Media>
      )}

      {isAggregate && <AggregateResults />}
    </Layout.Main>
  )
}

export default Search
