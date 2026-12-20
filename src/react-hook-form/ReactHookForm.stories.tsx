import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { DateField } from '../dates/DateField.js'
import { Button } from '../foundations/Button.js'
import { Checkbox } from '../forms/Checkbox.js'
import { ComboBoxItem } from '../forms/ComboBox.js'
import { Radio } from '../forms/Radio.js'
import { SelectItem } from '../forms/Select.js'
import {
  FormCheckbox,
  FormCheckboxGroup,
  FormColorField,
  FormComboBox,
  FormField,
  FormFileUpload,
  FormNumberField,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTagInput,
  FormTextArea,
  FormTextField,
} from './index.js'

const meta = { title: 'Forms/React Hook Form', component: FormTextField } satisfies Meta<typeof FormTextField>
export default meta
type Story = StoryObj<typeof meta>

type Order = {
  name: string
  email: string
  cups: number | null
  glaze: string | null
  town: string | null
  extras: string[]
  delivery: string
  date: string | null
  tags: string[]
  colour: string
  sketch: File[]
  note: string
  gift: boolean
  terms: boolean
}

const towns = [
  { id: 'tartu', name: 'Tartu' },
  { id: 'tallinn', name: 'Tallinn' },
  { id: 'parnu', name: 'Pärnu' },
  { id: 'viljandi', name: 'Viljandi' },
]

function OrderForm() {
  const [sent, setSent] = useState<string | null>(null)
  const { control, handleSubmit } = useForm<Order>({
    defaultValues: {
      name: '',
      email: '',
      cups: null,
      glaze: null,
      town: null,
      extras: [],
      delivery: 'post',
      date: null,
      tags: [],
      colour: '',
      sketch: [],
      note: '',
      gift: false,
      terms: false,
    },
  })
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        setSent(JSON.stringify({ ...values, sketch: values.sketch.map((f) => f.name) }, null, 2)),
      )}
      className="grid max-w-md gap-5"
    >
      <FormTextField control={control} name="name" label="Name" rules={{ required: 'Enter your name' }} />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        type="email"
        rules={{
          required: 'Enter your email',
          pattern: {
            value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
            message: 'Enter an email like liis@studio.example',
          },
        }}
      />
      <FormNumberField
        control={control}
        name="cups"
        label="Cups"
        rules={{ required: 'Enter how many cups', min: { value: 1, message: 'At least one cup' } }}
      />
      <FormSelect control={control} name="glaze" label="Glaze" rules={{ required: 'Choose a glaze' }}>
        <SelectItem id="moss">Moss</SelectItem>
        <SelectItem id="ash">Ash</SelectItem>
        <SelectItem id="iron">Iron red</SelectItem>
      </FormSelect>
      <FormComboBox
        control={control}
        name="town"
        label="Town"
        items={towns}
        rules={{ required: 'Choose a town' }}
      >
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </FormComboBox>
      <FormCheckboxGroup control={control} name="extras" label="Extras">
        <Checkbox value="lid">Lid</Checkbox>
        <Checkbox value="saucer">Saucer</Checkbox>
      </FormCheckboxGroup>
      <FormRadioGroup control={control} name="delivery" label="Delivery">
        <Radio value="post">Post</Radio>
        <Radio value="pickup">Pick up in Tartu</Radio>
      </FormRadioGroup>
      <FormField
        control={control}
        name="date"
        rules={{ required: 'Choose a date' }}
        render={(props) => <DateField {...props} label="Ready by" />}
      />
      <FormTagInput
        control={control}
        name="tags"
        label="Tags"
        description="Enter or a comma adds one"
        rules={{ validate: (tags) => tags.length <= 5 || 'Five tags at most' }}
      />
      <FormColorField
        control={control}
        name="colour"
        label="Rim colour"
        swatches={['#1f6feb', '#2f855a', '#b7791f']}
      />
      <FormFileUpload control={control} name="sketch" label="Sketch" accept={['image/*', '.pdf']} />
      <FormTextArea control={control} name="note" label="Note" />
      <FormSwitch control={control} name="gift">
        Gift wrap
      </FormSwitch>
      <FormCheckbox control={control} name="terms" rules={{ required: 'Accept the terms to order' }}>
        I accept the terms
      </FormCheckbox>
      <div>
        <Button type="submit">Place the order</Button>
      </div>
      {sent ? (
        <pre aria-label="Sent values" className="overflow-x-auto rounded-box bg-surface-2 p-4 text-small">
          {sent}
        </pre>
      ) : null}
    </form>
  )
}

export const OrderFormStory: Story = {
  name: 'An order form',
  args: { control: undefined as never, name: '' as never },
  render: () => <OrderForm />,
}
