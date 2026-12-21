import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Cart, type CartLine } from './Cart.js'
import { CartLink } from './CartLink.js'
import { OrderSummary } from './OrderSummary.js'
import { ProductGrid, type ProductGridItem } from './ProductCard.js'
import { ProductHeader, type ProductPhoto } from './ProductHeader.js'
import type { ProductOption, ProductVariant } from './product-options.js'
import { Rating } from './Rating.js'
import { RatingInput } from './RatingInput.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { SiteHeader, type NavItem } from './SiteHeader.js'

const meta = {
  title: 'Site/Shop',
  component: ProductGrid,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof ProductGrid>
export default meta
type Story = StoryObj<typeof meta>

// stand-in pictures: a shop passes its own product photographs
const scene = (id: string, alt = '') => ({ src: `demo/scene-${id}.svg`, alt, width: 1200, height: 1500 })
const glazes = {
  sage: { color: '#8a9a5b', label: 'Sage' },
  chalk: { color: '#ece6da', label: 'Chalk' },
  ink: { color: '#2f3a4a', label: 'Ink' },
  rust: { color: '#a5512f', label: 'Rust' },
  sand: { color: '#cbb48f', label: 'Sand' },
}

const products: ProductGridItem[] = [
  {
    id: 'mug',
    href: '#mug',
    name: 'Stoneware mug, 300 ml',
    photo: scene('dawn'),
    price: '€24.00',
    was: '€30.00',
    badges: ['Sale'],
    rating: { value: 4.8, count: 212, source: 'our customers' },
    swatches: [glazes.sage, glazes.chalk, glazes.ink, glazes.rust, glazes.sand],
  },
  {
    id: 'jug',
    href: '#jug',
    name: 'Milk jug',
    photo: scene('meadow'),
    price: '€32.00',
    rating: { value: 4.6, count: 58, source: 'our customers' },
    swatches: [glazes.chalk, glazes.ink],
  },
  {
    id: 'bowl',
    href: '#bowl',
    name: 'Breakfast bowl, wide',
    photo: scene('dusk'),
    price: '€28.00',
    badges: ['New'],
    swatches: [glazes.sage, glazes.sand, glazes.chalk],
  },
  { id: 'plate', href: '#plate', name: 'Dinner plate, 27 cm', photo: scene('snow'), price: '€34.00' },
  {
    id: 'vase',
    href: '#vase',
    name: 'Bud vase',
    photo: scene('night'),
    price: '€18.00',
    badges: ['Sold out'],
    swatches: [glazes.ink],
  },
  {
    id: 'set',
    href: '#set',
    name: 'Four cups for espresso, a set',
    photo: scene('dawn'),
    price: 'from €56.00',
    rating: { value: 5, count: 9, source: 'our customers' },
  },
  {
    id: 'teapot',
    href: '#teapot',
    name: 'Teapot with a cane handle',
    photo: scene('meadow'),
    price: '€72.00',
  },
  {
    id: 'board',
    href: '#board',
    name: 'Butter dish with an oak lid',
    photo: scene('dusk'),
    price: '€38.00',
    was: '€44.00',
    badges: ['Sale', 'Last few'],
  },
]

/**
 * ProductGrid: two across on phones, three from 768px, four from 1280px. Each card is one link named
 * by the product; a reduced price reads "Was €30.00, now €24.00"; the rating shows its count and source.
 * Prices are the shop's own strings.
 */
export const Products: Story = {
  args: { products },
  render: (args) => (
    <Section screens={2}>
      <SectionHead
        id="tableware"
        title="Tableware thrown in Tartu"
        intro="Glazed by hand in five colours; dishwasher safe."
      />
      <ProductGrid {...args} />
    </Section>
  ),
}

/** ProductGrid with no products: its `empty` shows instead. */
export const NoProducts: Story = {
  args: { products: [], empty: 'Nothing in this colour yet. New pieces come out of the kiln every Friday.' },
  render: (args) => (
    <Section>
      <SectionHead id="rust" title="Rust glaze" />
      <ProductGrid {...args} />
    </Section>
  ),
}

/**
 * OrderSummary: the shop's own rows and total, a discount code posted as `code` in its own form, and
 * the way to checkout. It adds nothing up.
 */
export const Summary: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <SectionHead id="summary" title="Your order" />
      <div className="grid gap-8 md:grid-cols-2">
        <OrderSummary
          rows={[
            { label: 'Subtotal', value: '€72.00' },
            { label: 'Shipping to Tartu', value: 'Free' },
            { label: 'Discount (SPRING)', value: '−€5.00', tone: 'discount' },
          ]}
          total={{ label: 'Total', value: '€67.00' }}
          note="VAT included. Ships in two working days."
          code={{ action: '#code', message: 'Code SPRING applied: €5 off.' }}
          checkout={{ label: 'Go to checkout', href: '#checkout' }}
        />
        <OrderSummary
          heading="Paid, thank you"
          rows={[
            { label: 'Stoneware mug × 2', value: '€48.00' },
            { label: 'Milk jug', value: '€32.00' },
            { label: 'Parcel machine, Tartu', value: '€3.90' },
          ]}
          total={{ label: 'Total', value: '€83.90' }}
          note="A receipt is on its way to your email."
          code={{ action: '#code', message: 'That code ended on 31 December.', tone: 'danger' }}
        />
      </div>
    </Section>
  ),
}

const nav: NavItem[] = [
  { label: 'Shop', href: '#shop' },
  { label: 'Classes', href: '#classes' },
  { label: 'Visit', href: '#visit' },
]

/**
 * SiteHeader's `end` with a CartLink: after the action in the bar, and under 1024px beside the menu
 * button, never inside the menu. The link is named "Cart, 3 items".
 */
export const HeaderWithCart: Story = {
  args: { products: products.slice(0, 4) },
  render: (args) => (
    <>
      <SiteHeader
        brand={{ name: 'Savi Studio' }}
        items={nav}
        action={{ label: 'Book a class', href: '#classes' }}
        end={<CartLink href="#cart" count={3} />}
      />
      <main id="main" className="pt-(--nav,72px)">
        <Section>
          <SectionHead id="new" title="New from the kiln" />
          <ProductGrid {...args} />
        </Section>
      </main>
    </>
  ),
}

/** Rating: always with the count and the source; small in a card, linked to the reviews. */
export const Ratings: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <SectionHead id="ratings" title="What people say about the mugs" />
      <div className="flex flex-col gap-4">
        <Rating value={4.8} count={212} source="our customers" href="#reviews" />
        <Rating value={4.3} count={1} source="Google" />
        <Rating value={3.5} count={46} source="Google" size="sm" />
        <div className="flex flex-wrap gap-6">
          <CartLink href="#cart" count={0} />
          <CartLink href="#cart" count={1} />
          <CartLink href="#cart" count={140} />
        </div>
      </div>
    </Section>
  ),
}

/** RatingInput: five stars that are radios, posted as `rating`; required here. */
export const ReviewForm: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <SectionHead id="review" title="How was your mug?" />
      <form action="#review" className="flex flex-col gap-6">
        <RatingInput isRequired description="Stars only; words are welcome too." />
        <RatingInput label="The glaze" defaultValue={4} name="glaze" />
      </form>
    </Section>
  ),
}

const glazeOption: ProductOption = {
  name: 'glaze',
  label: 'Glaze',
  kind: 'swatch',
  values: [
    { id: 'sage', ...glazes.sage },
    { id: 'chalk', ...glazes.chalk },
    { id: 'ink', ...glazes.ink },
  ],
}
const sizeOption: ProductOption = {
  name: 'size',
  label: 'Size',
  values: [
    { id: '300', label: '300 ml' },
    { id: '450', label: '450 ml' },
  ],
}
// ink comes only in 450 ml; chalk 300 ml is sold out
const mugVariants: ProductVariant[] = [
  { id: 'mug-sage-300', options: { glaze: 'sage', size: '300' }, left: 3 },
  { id: 'mug-sage-450', options: { glaze: 'sage', size: '450' }, price: '€28.00' },
  { id: 'mug-chalk-300', options: { glaze: 'chalk', size: '300' }, soldOut: true },
  { id: 'mug-chalk-450', options: { glaze: 'chalk', size: '450' }, price: '€28.00' },
  { id: 'mug-ink-450', options: { glaze: 'ink', size: '450' }, price: '€28.00' },
]
const shot = (id: string, scene_: string, alt: string, value?: string): ProductPhoto => ({
  id,
  ...scene(scene_, alt),
  full: `demo/scene-${scene_}.svg`,
  value,
})
const mugPhotos: ProductPhoto[] = [
  shot('sage-1', 'meadow', 'The mug in sage glaze, from the side', 'sage'),
  shot('sage-2', 'dawn', 'The sage mug on a breakfast table', 'sage'),
  shot('chalk-1', 'snow', 'The mug in chalk glaze, from the side', 'chalk'),
  shot('ink-1', 'night', 'The mug in ink glaze, from the side', 'ink'),
  shot('base', 'dusk', 'The unglazed foot with the studio stamp'),
]

/**
 * ProductHeader: the photos follow the glaze; ink is "Not available" in 300 ml and moves the size
 * when chosen; chalk 300 ml is "Sold out". The form posts to the app's action.
 */
export const ProductPage: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <ProductHeader
        id="mug"
        name="Stoneware mug"
        price="€24.00"
        was="€30.00"
        rating={{ value: 4.8, count: 212, source: 'our customers', href: '#reviews' }}
        photos={mugPhotos}
        options={[glazeOption, sizeOption]}
        variants={mugVariants}
        action="#cart"
        note="Free delivery in Estonia over €50. Made to order in Tartu, ships in a week."
      >
        <p>
          Thrown on the wheel in our Tartu studio and glazed by hand, so no two are quite alike. Safe in the
          dishwasher and the microwave.
        </p>
      </ProductHeader>
    </Section>
  ),
}

/** ProductHeader with no options, after a post: the app's message with a link to the cart. */
export const ProductAdded: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <ProductHeader
        id="plate"
        name="Dinner plate, 27 cm"
        price="€34.00"
        photos={[shot('plate', 'snow', 'A dinner plate in chalk glaze, from above')]}
        ratio="square"
        action="#cart"
        message={
          <>
            Added to your cart.{' '}
            <a href="#cart" className="underline">
              View cart
            </a>
          </>
        }
      />
    </Section>
  ),
}

// the app works out prices and totals; the package only shows its strings
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
type Item = {
  id: string
  name: string
  options: string[]
  unit: number
  quantity: number
  scene: string
  left?: number
}
const basket: Item[] = [
  {
    id: 'l1',
    name: 'Stoneware mug',
    options: ['Glaze: Sage', 'Size: 300 ml'],
    unit: 24,
    quantity: 2,
    scene: 'meadow',
    left: 3,
  },
  { id: 'l2', name: 'Milk jug', options: ['Glaze: Chalk'], unit: 32, quantity: 1, scene: 'snow' },
  { id: 'l3', name: 'Breakfast bowl, wide', options: ['Glaze: Sand'], unit: 28, quantity: 4, scene: 'dusk' },
]
const toLines = (items: Item[]): CartLine[] =>
  items.map((item) => ({
    id: item.id,
    name: item.name,
    href: `#${item.id}`,
    photo: scene(item.scene),
    options: item.options,
    price: euro.format(item.unit),
    total: euro.format(item.unit * item.quantity),
    quantity: item.quantity,
    maxQuantity: item.left,
  }))
const summaryOf = (items: Item[]) => {
  const sum = items.reduce((total, item) => total + item.unit * item.quantity, 0)
  return (
    <OrderSummary
      rows={[
        { label: 'Subtotal', value: euro.format(sum) },
        { label: 'Delivery', value: sum >= 50 ? 'Free' : euro.format(5.9) },
      ]}
      total={{ label: 'Total', value: euro.format(sum >= 50 ? sum : sum + 5.9) }}
      note="Taxes included."
      checkout={{ label: 'Go to checkout', href: '#checkout' }}
      code={{ action: '#code' }}
    />
  )
}

/** Cart posting to a URL: "Update cart" sends the quantities; each Remove sends its line. */
export const CartPage: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <SectionHead id="cart" title="Your cart" />
      <Cart lines={toLines(basket)} action="#cart" summary={summaryOf(basket)} shopHref="#shop" />
    </Section>
  ),
}

function LiveCart() {
  const [items, setItems] = useState(basket)
  const [message, setMessage] = useState('')
  async function update(data: FormData) {
    await new Promise((resolve) => setTimeout(resolve, 400))
    const removed = data.get('remove')
    const quantities = data.getAll('quantity').map(Number)
    const ids = data.getAll('line').map(String)
    const next = items
      .map((item) => ({ ...item, quantity: quantities[ids.indexOf(item.id)] ?? item.quantity }))
      .filter((item) => item.id !== removed)
    setItems(next)
    const gone = items.find((item) => item.id === removed)
    setMessage(gone ? `${gone.name} removed` : 'Cart updated')
  }
  return (
    <Cart
      lines={toLines(items)}
      action={update}
      message={message}
      summary={summaryOf(items)}
      shopHref="#shop"
    />
  )
}

/**
 * Cart with a React action: a quantity posts by itself 600 ms after the last change, and after
 * Remove focus moves to the next line. Here the "app" is a stand-in that answers in 400 ms.
 */
export const CartWithAction: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <SectionHead id="cart" title="Your cart" />
      <LiveCart />
    </Section>
  ),
}

/** The empty cart: a heading and a way back to the shop. */
export const EmptyCart: Story = {
  args: { products: [] },
  render: () => (
    <Section>
      <Cart lines={[]} action="#cart" shopHref="#shop" />
    </Section>
  ),
}
