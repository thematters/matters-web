import { useIntl } from 'react-intl'

import IconReset from '@/public/static/icons/24px/reset.svg'
import { Button, ButtonProps, Icon } from '~/components'

type ShuffleButtonProps = ButtonProps

export const ShuffleButton: React.FC<ShuffleButtonProps> = ({ ...props }) => {
  const intl = useIntl()

  return (
    <Button
      size={[null, '1.25rem']}
      spacing={[0, 8]}
      textColor="greyDarker"
      textActiveColor="black"
      aria-label={intl.formatMessage({
        defaultMessage: 'Shuffle',
        id: 'b9nFZ7',
        description: 'src/components/Buttons/Shuffle.tsx',
      })}
      {...props}
    >
      <Icon icon={IconReset} size={20} />
    </Button>
  )
}
