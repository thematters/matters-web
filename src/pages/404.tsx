import React from 'react'
import { useIntl } from 'react-intl'

import { BackToHomeButton, Error, Head, Layout } from '~/components'

const Custom404 = () => {
  const intl = useIntl()

  return (
    <Layout.Main>
      <Head
        title={intl.formatMessage({
          defaultMessage: 'Page Not Found',
          id: '0j9k1n',
          description: 'src/pages/404.tsx',
        })}
        noindex
      />
      <Error type="not_found">
        <BackToHomeButton />
      </Error>
    </Layout.Main>
  )
}

export default Custom404
