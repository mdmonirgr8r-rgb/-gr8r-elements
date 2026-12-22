import type { Glyph } from '@lumora/core';
/** Engine and default set are built by `npm run build:framer`. This function assembles one self-contained code component. */
export interface FramerSet { engine: string; glyphs: Glyph[]; sounds: Record<string, string>; styles: readonly (readonly [string, string])[]; motions: readonly (readonly [string, string])[]; style: string }
export const composeFramer = ({ engine, glyphs, sounds, styles, motions, style }: FramerSet) => `// @ts-nocheck
/**
 * Lumora Icon for Framer. ${glyphs.length} ${glyphs.length === 1 ? 'icon' : 'icons'}, ${styles.length} styles, ${motions.length} motions. No network requests.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 48
 * @framerIntrinsicHeight 48
 */
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const ICONS = ${JSON.stringify(Object.fromEntries(glyphs.map((g) => [g.id, { id: g.id, name: g.name, category: g.category, anim: g.anim, ...(g.base ? { base: g.base } : {}), shape: g.shape }])))}
const SOUNDS = ${JSON.stringify(sounds)}

/** Framer hands over hex, rgb() or a color token with a fallback. The renderer works in hex. */
function toHex(value) {
    if (!value) return undefined
    const hex = String(value).match(/#([0-9a-f]{6})/i)
    if (hex) return "#" + hex[1]
    const rgb = String(value).match(/rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)/i)
    return rgb ? "#" + rgb.slice(1, 4).map((n) => Math.round(+n).toString(16).padStart(2, "0")).join("") : undefined
}

export default function LumoraIcon(props) {
    const { icon, variant, color, color2, size, responsive, stroke, animation, trigger, label, sound, soundOn, volume, style } = props
    const uid = "lm" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
    const last = React.useRef(0)
    const glyph = ICONS[icon] ?? Object.values(ICONS)[0]
    const still = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const motion = still || animation === "none" ? null : LumoraEngine.MOTION_MAP.get(animation === "auto" ? glyph.anim : animation)
    const svg = React.useMemo(
        () => LumoraEngine.renderIcon(glyph, { style: variant, color: toHex(color), color2: toHex(color2), stroke: stroke || undefined, motion, trigger, uid, title: label || undefined }),
        [glyph, variant, color, color2, stroke, motion, trigger, uid, label]
    )
    // Sound is off by default and stays silent until the visitor has interacted with the page.
    const play = (when) => {
        if (!sound || still || soundOn !== when || !SOUNDS[sound] || Date.now() - last.current < 400) return
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
        last.current = Date.now()
        const audio = new Audio(SOUNDS[sound])
        audio.volume = volume / 100
        audio.play().catch(() => {})
    }
    return (
        <span
            onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
            onClick={() => play("click")}
            style={{ ...style, display: "inline-block", lineHeight: 0, width: responsive ? "100%" : size, height: responsive ? "100%" : size }}
            dangerouslySetInnerHTML={{ __html: svg.replace(/ width="[^"]*" height="[^"]*"/, ' width="100%" height="100%"') }}
        />
    )
}

LumoraIcon.defaultProps = { icon: "${glyphs[0]?.id ?? ''}", variant: "${style}", size: 48, responsive: false, stroke: 0, animation: "auto", trigger: "hover", label: "", sound: "", soundOn: "click", volume: 40 }

addPropertyControls(LumoraIcon, {
    icon: { type: ControlType.Enum, title: "Icon", options: ${JSON.stringify(glyphs.map((g) => g.id))}, optionTitles: ${JSON.stringify(glyphs.map((g) => g.name))} },
    variant: { type: ControlType.Enum, title: "Style", options: ${JSON.stringify(styles.map((s) => s[0]))}, optionTitles: ${JSON.stringify(styles.map((s) => s[1]))} },
    color: { type: ControlType.Color, title: "Color", optional: true },
    color2: { type: ControlType.Color, title: "Second", optional: true, hidden: (p) => ["line", "outline", "fill"].includes(p.variant) },
    responsive: { type: ControlType.Boolean, title: "Size", enabledTitle: "Fill", disabledTitle: "Fixed" },
    size: { type: ControlType.Number, title: "Pixels", min: 12, max: 512, step: 1, hidden: (p) => p.responsive },
    stroke: { type: ControlType.Number, title: "Stroke", min: 0, max: 4, step: 0.25, description: "0 uses the style's own weight", hidden: (p) => p.variant === "pixel" },
    animation: { type: ControlType.Enum, title: "Motion", options: ${JSON.stringify(['none', 'auto', ...motions.map((m) => m[0])])}, optionTitles: ${JSON.stringify(['None', 'Icon default', ...motions.map((m) => m[1])])} },
    trigger: { type: ControlType.Enum, title: "Plays on", options: ["hover", "click", "load", "loop"], optionTitles: ["Hover", "Press", "Load", "Loop"], hidden: (p) => p.animation === "none" },
    label: { type: ControlType.String, title: "Label", placeholder: "Decorative", description: "Read aloud by screen readers" },
    sound: { type: ControlType.Enum, title: "Sound", options: ${JSON.stringify(['', ...Object.keys(sounds)])}, optionTitles: ${JSON.stringify(['Off', ...Object.keys(sounds).map((s) => s[0].toUpperCase() + s.slice(1).replace(/-/g, ' '))])} },
    soundOn: { type: ControlType.Enum, title: "Sound on", options: ["click", "hover"], optionTitles: ["Click", "Hover"], hidden: (p) => !p.sound },
    volume: { type: ControlType.Number, title: "Volume", min: 0, max: 100, step: 5, unit: "%", hidden: (p) => !p.sound },
})

// Renderer, shared with the Lumora web app.
${engine.trim()}
`;
export const FRAMER_DEFAULT = ['arrow-right', 'arrow-up-right', 'check', 'close', 'menu', 'search', 'mail', 'phone', 'calendar', 'map-pin', 'user', 'users', 'heart', 'star', 'bell', 'lock', 'download', 'play', 'ai-sparkle', 'rocket', 'bolt', 'shield-check', 'globe', 'cart'];
