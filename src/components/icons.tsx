import type { SVGProps } from 'react';

/* The few action icons the site needs, drawn on one 24px grid. */

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Icon>
);

export const CloseIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const BackIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
);

export const ArrowRightIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

export const ChevronLeftIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M14.5 6 8.5 12l6 6" />
  </Icon>
);

export const ChevronRightIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="m9.5 6 6 6-6 6" />
  </Icon>
);

export const PinIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Icon>
);

export const ClockIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Icon>
);

export const RetryIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
    <path d="M4.5 4.5v3.7h3.7" />
  </Icon>
);

export const PlusIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon strokeWidth={2.25} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const MinusIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon strokeWidth={2.25} {...p}>
    <path d="M5 12h14" />
  </Icon>
);

export const CheckIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon strokeWidth={2.5} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);

export const ArrowUpIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M12 19V5.5M6 11l6-6 6 6" />
  </Icon>
);

export const ChevronDownIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="m6 9.5 6 6 6-6" />
  </Icon>
);

/*
 * The tab bar's icons: a soft fill under the line, filled in stronger when
 * the tab is the one open.
 */
function Duo({ active, children, ...props }: SVGProps<SVGSVGElement> & { active?: boolean }) {
  return (
    <Icon width={24} height={24} data-active={active ? '' : undefined} className="group/duo" {...props}>
      {children}
    </Icon>
  );
}
const fillCls = 'fill-current opacity-[0.14] group-data-[active]/duo:opacity-30';

export const StoreTabIcon = ({ active, ...p }: SVGProps<SVGSVGElement> & { active?: boolean }) => (
  <Duo active={active} {...p}>
    <path className={fillCls} stroke="none" d="M4.5 10.5h15V20h-15z" />
    <path d="M3.5 9.5 5 4.5h14l1.5 5" />
    <path d="M3.5 9.5a2.8 2.8 0 0 0 5.67 0 2.8 2.8 0 0 0 5.66 0 2.8 2.8 0 0 0 5.67 0" />
    <path d="M5 12v8h14v-8M10 20v-4.5h4V20" />
  </Duo>
);

export const SearchTabIcon = ({ active, ...p }: SVGProps<SVGSVGElement> & { active?: boolean }) => (
  <Duo active={active} {...p}>
    <circle className={fillCls} stroke="none" cx="11" cy="11" r="6.5" />
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Duo>
);

export const BagTabIcon = ({ active, ...p }: SVGProps<SVGSVGElement> & { active?: boolean }) => (
  <Duo active={active} {...p}>
    <path className={fillCls} stroke="none" d="M5.5 8h13l1 12.5h-15z" />
    <path d="M5.5 8h13l1 12.5h-15z" />
    <path d="M9 10V7a3 3 0 0 1 6 0v3" />
  </Duo>
);

export const ReceiptTabIcon = ({ active, ...p }: SVGProps<SVGSVGElement> & { active?: boolean }) => (
  <Duo active={active} {...p}>
    <path className={fillCls} stroke="none" d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" />
    <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" />
    <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
  </Duo>
);

export const VisitTabIcon = ({ active, ...p }: SVGProps<SVGSVGElement> & { active?: boolean }) => (
  <Duo active={active} {...p}>
    <path className={fillCls} stroke="none" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Duo>
);
