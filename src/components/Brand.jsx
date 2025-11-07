export const BRAND = {
  name: 'Rule One Productions',
  emerald: '#23423d', pink: '#eec5b9', rulegreen: '#baddcb', nailgrey: '#7c7c7c', bg: '#f7f7f7',
}
export function Logo(){
  return (
    <div className="flex items-center gap-2">
      <img src="/logo-brandmark.svg" alt="Rule One" className="w-7 h-7 rounded-full" />
      <span className="font-title font-semibold" style={{ color: BRAND.emerald }}>
        Rule One — Time
      </span>
    </div>
  )
}
