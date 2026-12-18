export default function Divider({ className = '' }) {
  return (
    <div className={`mx-auto w-11/12 sm:w-[520px] lg:w-[600px] ${className}`} role='separator'>
      <svg viewBox='0 0 600 20' className='w-full h-auto' fill='white' aria-hidden='true'>
        {/* Tapered lines */}
        <polygon points='0,10 258,8.5 258,11.5' />
        <circle cx='258' cy='10' r='1.5' />
        <polygon points='600,10 342,8.5 342,11.5' />
        <circle cx='342' cy='10' r='1.5' />
        {/* Dots, growing toward the centre */}
        <circle cx='264' cy='10' r='2' />
        <circle cx='273' cy='10' r='3' />
        <circle cx='284' cy='10' r='4' />
        <circle cx='300' cy='10' r='6' />
        <circle cx='316' cy='10' r='4' />
        <circle cx='327' cy='10' r='3' />
        <circle cx='336' cy='10' r='2' />
      </svg>
    </div>
  )
}
