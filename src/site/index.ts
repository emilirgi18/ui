// @emilirgi/ui/site: page sections for marketing and portfolio sites. Needs '@emilirgi/ui/site.css'.
export { Section, SectionGroup, SectionFill, type SectionProps } from './Section.js'
export { SectionHead, type SectionHeadProps } from './SectionHead.js'
export { RuledList, RuledRow, type RuledRowProps } from './RuledList.js'
export { TimelineList, type TimelineEntry } from './TimelineList.js'
export {
  SiteHeader,
  type NavItem,
  type NavItemMenu,
  type NavMenuCard,
  type SiteHeaderProps,
} from './SiteHeader.js'
export { AnnouncementBar, type AnnouncementBarProps } from './AnnouncementBar.js'
export { PhotoHero, type PhotoHeroProps } from './PhotoHero.js'
export { SplitHero, type SplitHeroProps } from './SplitHero.js'
export { CentredHero, type CentredHeroProps } from './CentredHero.js'
export { MediaCard, type MediaCardProps } from './MediaCard.js'
export { Closing, type ClosingProps, type FooterColumn, type FooterLink } from './Closing.js'
export { ActionBand, type ActionBandProps } from './ActionBand.js'
export { SiteFooter, type SiteFooterProps, type FooterVisit } from './SiteFooter.js'
export { ActionBar, type ActionBarProps } from './ActionBar.js'
export { FeatureGrid, type FeatureGridProps, type FeatureItem } from './FeatureGrid.js'
export { FeatureRows, type FeatureRow, type FeatureRowsProps } from './FeatureRows.js'
export { FigureBand, type FigureBandProps, type FigureItem } from './FigureBand.js'
export { LogoRow, type LogoRowProps, type LogoRowItem } from './LogoRow.js'
export { Steps, type StepsProps, type StepItem } from './Steps.js'
export { Pricing, type PricingProps, type PricingPlan, type PricingBilling } from './Pricing.js'
export {
  ComparisonTable,
  type ComparisonTableProps,
  type ComparisonGroup,
  type ComparisonRow,
} from './ComparisonTable.js'
export { Quote, type QuoteProps } from './Quote.js'
export { QuoteRow, type QuoteRowItem, type QuoteRowProps } from './QuoteRow.js'
export { PageTop, type PageTopCrumb, type PageTopProps } from './PageTop.js'
export { PeopleRow, type PeopleRowProps, type Person } from './PeopleRow.js'
export { PhotoPair, type PhotoPairProps } from './PhotoPair.js'
export { PhotoBand, type PhotoBandProps } from './PhotoBand.js'
export { AppFrame, type AppFrameProps } from './AppFrame.js'
export { Hours, type HoursProps, type HoursLabels } from './Hours.js'
export { type Week, type DayKey, type DayHours, type TimeRange, type SpecialDay } from './opening-hours.js'
export { FAQ, type FAQProps, type FAQItem } from './FAQ.js'
export { SignupForm, type SignupFormProps } from './SignupForm.js'
export { Honeypot, type HoneypotProps } from '../forms/Honeypot.js'
export { VideoFrame, type VideoFrameProps } from './VideoFrame.js'
export { ContactDetails, type ContactDetailsProps, type ContactWay } from './ContactDetails.js'
export { ContactForm, type ContactFormProps } from './ContactForm.js'
export { NotFound, type NotFoundProps } from './NotFound.js'
export { Gallery, type GalleryProps, type GalleryPhoto, type GalleryLabels } from './Gallery.js'
export { PostList, type PostListProps, type Post } from './PostList.js'
export { ArticleHeader, type ArticleHeaderProps, type ArticleAuthor } from './ArticleHeader.js'
export { Prose, type ProseProps } from './Prose.js'
export { OnThisPage, type OnThisPageProps, type OnThisPageItem } from './OnThisPage.js'
export { CookieBar, type CookieBarProps } from './CookieBar.js'
export { ProjectGrid, type ProjectGridProps, type Project } from './ProjectGrid.js'
export { TagFilter, type TagFilterProps, type FilterTag } from './TagFilter.js'
export { CaseHeader, type CaseHeaderProps, type CaseFact } from './CaseHeader.js'
export { EventList, type EventListProps, type EventItem } from './EventList.js'
// ADR-019: Booking and EventCalendar are built on these site parts; the date fields are in the main entry
export { EventCalendar, type EventCalendarProps, type EventCalendarLabels } from './EventCalendar.js'
export { Booking, type BookingProps, type BookingDay, type BookingLabels } from './Booking.js'
export { Schedule, type ScheduleProps, type ScheduleSession, type ScheduleTrack } from './Schedule.js'
export { ZoneNote, type ZoneNoteProps } from './ZoneNote.js'
export { AddToCalendar, type AddToCalendarProps, type AddToCalendarLabels } from './AddToCalendar.js'
export { EventHeader, type EventHeaderProps, type EventHeaderCalendar } from './EventHeader.js'
export {
  toIcs,
  googleCalendarUrl,
  outlookComUrl,
  icsDataUrl,
  icsFileName,
  type CalendarEvent,
} from './ics.js'
export { OpenRoles, type OpenRolesProps, type OpenRolesTeam, type OpenRole } from './OpenRoles.js'
// wave 9 (ADR-020): shop and places; prices are the app's strings, every form posts to the app's action
export { Price, type PriceProps, type PriceLabels } from './prices.js'
export { Rating, type RatingProps, type RatingLabels } from './Rating.js'
export {
  ProductCard,
  ProductGrid,
  type ProductCardProps,
  type ProductCardLabels,
  type ProductGridProps,
  type ProductGridItem,
  type ProductSwatch,
} from './ProductCard.js'
export {
  OrderSummary,
  type OrderSummaryProps,
  type OrderSummaryRow,
  type OrderSummaryCode,
} from './OrderSummary.js'
export { CartLink, type CartLinkProps, type CartLinkLabels } from './CartLink.js'
export {
  PriceList,
  type PriceListProps,
  type PriceListSection,
  type PriceListItem,
  type PriceListMark,
} from './PriceList.js'
export { RatingInput, type RatingInputProps, type RatingInputLabels } from './RatingInput.js'
export { ScrollRow, type ScrollRowProps } from './ScrollRow.js'
export { BeforeAfter, type BeforeAfterProps, type BeforeAfterLabels } from './BeforeAfter.js'
export { Locations, type LocationsProps, type LocationPlace, type LocationsLabels } from './Locations.js'
export {
  ProductHeader,
  type ProductHeaderProps,
  type ProductHeaderLabels,
  type ProductPhoto,
} from './ProductHeader.js'
export type { ProductOption, ProductOptionValue, ProductVariant, ProductChoice } from './product-options.js'
export { Cart, type CartProps, type CartLine, type CartLabels } from './Cart.js'
// wave 10 (ADR-021): docs, help, updates, settings and sharing
export { Callout, type CalloutProps, type CalloutTone } from './Callout.js'
export { PostPager, type PostPagerProps, type PostPagerLink } from './PostPager.js'
export {
  DocsLayout,
  type DocsLayoutProps,
  type DocsLayoutLabels,
  type DocsNavGroup,
  type DocsNavItem,
  type DocsNavPage,
} from './DocsLayout.js'
export { CodeBlock, type CodeBlockProps, type CodeBlockLabels } from './CodeBlock.js'
export {
  SiteSearch,
  SearchTrigger,
  type SiteSearchProps,
  type SearchTriggerProps,
  type SearchFn,
  type SearchLabels,
} from './SiteSearch.js'
export {
  SearchResults,
  type SearchResultsProps,
  type SearchResultsLabels,
  type SearchHit,
} from './SearchResults.js'
export { ThemeSwitch, type ThemeSwitchProps, type ThemeSwitchLabels } from './ThemeSwitch.js'
export { applyTheme, type Theme } from './theme.js'
export { LanguageSwitch, type LanguageSwitchProps, type Language } from './LanguageSwitch.js'
export {
  CookieSettings,
  type CookieSettingsProps,
  type CookieSettingsLabels,
  type CookieCategory,
} from './CookieSettings.js'
export { Share, type ShareProps, type ShareLabels } from './Share.js'
export { Helpful, type HelpfulProps, type HelpfulLabels } from './Helpful.js'
export {
  Changelog,
  type ChangelogProps,
  type ChangelogEntry,
  type ChangelogChange,
  type ChangelogLabels,
  type ChangeKind,
} from './Changelog.js'
export {
  StatusBoard,
  type StatusBoardProps,
  type StatusBoardLabels,
  type StatusSystem,
  type StatusGroup,
  type StatusIncident,
  type IncidentUpdate,
  type SystemStatus,
  type IncidentStatus,
} from './StatusBoard.js'
export {
  HelpHome,
  type HelpHomeProps,
  type HelpHomeLabels,
  type HelpTopic,
  type HelpLink,
} from './HelpHome.js'
export { shareLinks, type ShareLink, type ShareLinksInput, type ShareNetwork } from './share-links.js'
export {
  jsonLd,
  articleData,
  breadcrumbData,
  faqData,
  organizationData,
  localBusinessData,
  openingHoursData,
  productData,
  eventData,
  type StructuredData,
  type DataPerson,
  type DataAddress,
  type DataAvailability,
  type ArticleDataInput,
  type OrganizationDataInput,
  type LocalBusinessDataInput,
  type ProductDataInput,
  type EventDataInput,
} from './structured-data.js'
