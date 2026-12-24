/** Runs before the first paint, so a dark page never flashes white. */
export const THEME_SCRIPT = `try{var t=(JSON.parse(localStorage.getItem('gr8r.view')||'{}').theme)||'system';if(!/^\\/(marketing|qa|e|share|preview)(\\/|$)/.test(location.pathname)&&(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)))document.documentElement.classList.add('dark')}catch(e){}`;
